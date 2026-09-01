/* Headless simulation harness. Plays the game with no DOM and asserts the
   curriculum is completable, the economy converges, and nothing soft-locks. */
import { ACTS, CODEX, PLATES, ALL_PLATES } from '../pack/content.js';
import {
  newState, mulberry32, hash32, codexOfAct, highestUnlocked, bossReady, actMastery,
  composeRun, startRun, submit, endRun, canExtract, currentPlate, campaignComplete,
  sellStash, UPGRADES, upgradeCost, upgradeMats, haveMats, missingMats, buyUpgrade, upgradeTier,
  levelFromXp, ITEMS, THREAT, KITS, kitCount, craftKit, commissions, fillCommission, MAX_KITS,
  REP_MAX, buyMaterial, buyValue
} from '../pack/engine.js';

/* The bunker turn. Priority order matters and is the whole point of the change:
   raw salvage is reserved for the workbench first, commissions and fabrication only
   get the surplus, and scrap is the expensive fallback for a missing component. */
const addTo = (acc, o) => { for (const [id, q] of Object.entries(o || {})) acc[id] = (acc[id] || 0) + q; };

function installWhatWeCan(st) {
  let progress = true;
  while (progress) {
    progress = false;
    const opts = UPGRADES
      .map(u => ({ u, c: upgradeCost(st, u.id), m: upgradeMats(st, u.id) }))
      .filter(o => o.c !== null)
      .sort((a, b) => a.c - b.c);
    for (const o of opts) {
      if (o.c <= st.scrap && haveMats(st, o.m)) { buyUpgrade(st, o.u.id); progress = true; break; }
    }
    if (progress) continue;
    // buy the missing component outright when scrap is clearly spare
    for (const o of opts) {
      const miss = missingMats(st, o.m);
      if (!miss.length) continue;
      const bill = miss.reduce((a, m) => a + buyValue(st, m.id, m.need - m.have), 0);
      if (st.scrap >= o.c + bill * 1.3) {
        for (const m of miss) buyMaterial(st, m.id, m.need - m.have);
        if (buyUpgrade(st, o.u.id).ok) { progress = true; break; }
      }
    }
  }
}

function bunker(st) {
  installWhatWeCan(st);
  const reserve = {};
  for (const u of UPGRADES) addTo(reserve, upgradeMats(st, u.id));
  const spare = id => (st.stash[id] || 0) - (reserve[id] || 0);

  for (const j of commissions(st)) {
    if (!j.done && spare(j.id) >= j.qty) fillCommission(st, j.key);
  }
  while (kitCount(st) < MAX_KITS) {
    const k = KITS.find(x => st.scrap >= x.scrap * 3 &&
      Object.entries(x.mats).every(([id, q]) => spare(id) >= q));
    if (!k || !craftKit(st, k.id).ok) break;
    st.stats.crafted++;
  }
  installWhatWeCan(st);
  const keep = {};
  for (const u of UPGRADES) addTo(keep, upgradeMats(st, u.id));
  for (const k of KITS) addTo(keep, k.mats);
  for (const j of commissions(st)) if (!j.done) keep[j.id] = Math.max(keep[j.id] || 0, j.qty);
  for (const id of Object.keys(st.stash)) {
    const extra = (st.stash[id] || 0) - (keep[id] || 0);
    if (extra > 0) sellStash(st, id, extra);
  }
}
function slotKits(st) {
  return Object.keys(st.kits).filter(k => st.kits[k] > 0).slice(0, MAX_KITS);
}

const MAX_RUNS = 400;

function answerFor(plate, ok, r) {
  switch (plate.kind) {
    case 'mcq': case 'trace': case 'bug': {
      const n = (plate.opts || plate.lines).length;
      if (ok) return plate.ans;
      let i = Math.floor(r() * n); if (i === plate.ans) i = (i + 1) % n; return i;
    }
    case 'order': { const s = plate.sol.slice(); if (!ok) { [s[0], s[1]] = [s[1], s[0]]; } return s; }
    case 'match': { const s = plate.sol.slice(); if (!ok) { [s[0], s[1]] = [s[1], s[0]]; } return s; }
    case 'dial': { const s = plate.dials.map(d => d.target); if (!ok) s[0] = s[0] + plate.dials[0].step * 2; return s; }
    case 'calc': return ok ? plate.ans : plate.ans + Math.max(1, plate.ans * 0.12) + plate.tol + 1;
  }
  return null;
}

function play(seed, accuracy, style) {
  const r = mulberry32(hash32(seed + accuracy + style));
  const st = newState(seed);
  const trace = { runs: 0, plates: 0, hits: 0, downs: 0, bossFails: 0, contacts: 0, emptyRuns: 0, maxThreat: 0 };

  while (!campaignComplete(st) && trace.runs < MAX_RUNS) {
    const act = highestUnlocked(st);
    // 1. instruction first: read whatever is unread in the current act
    for (const c of codexOfAct(act)) st.read[c.id] = true;

    // 2. boss when the act is mastered, otherwise deploy
    const doBoss = bossReady(st, act);
    const lenId = style === 'push' ? 'long' : (style === 'safe' ? 'short' : 'std');
    if (!doBoss && composeRun(st, act, lenId).length === 0) { trace.emptyRuns++; break; }
    const run = startRun(st, act, lenId, doBoss ? 'b' + act : null, doBoss ? [] : slotKits(st));

    let res = null;
    while (!run.over) {
      const p = currentPlate(run);
      if (!p) { res = endRun(st, run, 'early'); break; }
      const rep = st.sr[p.id] ? st.sr[p.id].hit : 0;
      const skill = Math.min(0.985, accuracy + 0.13 * Math.min(rep, 2) - (p.weight - 1) * 0.04 - (run.boss ? 0.05 : 0));
      const ok = r() < skill;
      res = submit(st, run, answerFor(p, ok, r), false);
      trace.plates++; if (ok) trace.hits++;
      trace.maxThreat = Math.max(trace.maxThreat, run.threat);
      if (!run.over && style !== 'push' && canExtract(run) && run.threat >= THREAT.patrol) { res = endRun(st, run, 'early'); }
    }
    trace.runs++;
    trace.contacts += run.contacts;
    if (res && res.result === 'overrun') trace.downs++;
    if (res && res.result === 'boss-fail') trace.bossFails++;

    // 3. bunker turn
    bunker(st);
  }
  return { st, trace };
}

/* ---------- run the matrix ---------- */
const fails = [];
const fail = m => fails.push(m);
const rows = [];
const seeds = ['A1', 'B2', 'C3', 'D4', 'E5', 'F6', 'G7', 'H8'];
const profiles = [
  { acc: 0.55, style: 'safe', label: 'struggling / cautious' },
  { acc: 0.70, style: 'std', label: 'learning / standard' },
  { acc: 0.85, style: 'std', label: 'competent / standard' },
  { acc: 0.85, style: 'push', label: 'competent / greedy' },
  { acc: 0.95, style: 'push', label: 'expert / greedy' }
];

for (const prof of profiles) {
  const runs = [], plates = [], lvls = [], scrap = [], downs = [], seenTwice = [], upg = [];
  const reps = [], jobs = [], kits = [];
  let completed = 0;
  for (const s of seeds) {
    const { st, trace } = play(s, prof.acc, prof.style);
    if (campaignComplete(st)) completed++;
    if (trace.emptyRuns) fail(`${prof.label} seed ${s}: soft-lock, no servable plates`);
    if (st.scrap < 0) fail(`${prof.label} seed ${s}: negative scrap`);
    for (const [k, v] of Object.entries(st.stash)) if (v < 0) fail(`${prof.label}: negative stash ${k}`);
    for (const p of ALL_PLATES) if (st.sr[p.id] && st.sr[p.id].seen < 0) fail('negative sr');
    runs.push(trace.runs); plates.push(trace.plates); downs.push(trace.downs);
    lvls.push(Math.min(...Object.values(st.skills).map(levelFromXp)));
    scrap.push(st.scrap);
    seenTwice.push(PLATES.filter(p => st.sr[p.id] && st.sr[p.id].seen >= 2).length / PLATES.length);
    upg.push(UPGRADES.filter(u => upgradeTier(st, u.id) >= u.max).length);
    reps.push(st.rep || 0); jobs.push(st.stats.jobs || 0); kits.push(st.stats.kitsUsed || 0);
    if ((st.rep || 0) > REP_MAX) fail(`${prof.label}: reputation ran past its clamp`);
    for (const [k, q] of Object.entries(st.kits)) if (q < 0) fail(`${prof.label}: negative kit count ${k}`);
  }
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  rows.push({
    profile: prof.label, completed: `${completed}/${seeds.length}`, runs: med(runs), plates: med(plates),
    downs: med(downs), lowestSkill: med(lvls), repeat2x: (med(seenTwice) * 100).toFixed(0) + '%',
    maxedUpgrades: `${med(upg)}/${UPGRADES.length}`, rep: med(reps), jobs: med(jobs), kitsUsed: med(kits),
    scrapLeft: med(scrap), est: Math.round(med(plates) * 32 / 60) + ' min'
  });
  if (completed < seeds.length) fail(`${prof.label}: only ${completed}/${seeds.length} seeds finished inside ${MAX_RUNS} deployments`);
  if (med(runs) > 140) fail(`${prof.label}: median ${med(runs)} deployments to finish is too long`);
  if (med(runs) < 12) fail(`${prof.label}: median ${med(runs)} deployments to finish is too short`);
  if (med(plates) > 560) fail(`${prof.label}: median ${med(plates)} tickets is grind, not teaching`);
  if (med(plates) < 120) fail(`${prof.label}: median ${med(plates)} tickets is too few to learn 98 plates`);
  if (med(seenTwice) < 0.9) fail(`${prof.label}: only ${(med(seenTwice) * 100) | 0}% of plates were served twice`);
  if (med(lvls) < 20) fail(`${prof.label}: lowest skill finishes at level ${med(lvls)}, curve is too flat`);
  if (med(upg) < 2) fail(`${prof.label}: only ${med(upg)}/${UPGRADES.length} upgrades maxed \u2014 material costs are dead-ending the workbench`);
  if (med(jobs) < 3) fail(`${prof.label}: median ${med(jobs)} commissions delivered \u2014 the board is unreachable`);
  if (med(kits) < 2) fail(`${prof.label}: median ${med(kits)} kits used \u2014 fabrication is priced out`);
  if (med(reps) < 10) fail(`${prof.label}: reputation finished at ${med(reps)}, so vendor pricing never moves`);
}

/* ---------- determinism ---------- */
{
  const a = play('DET', 0.8, 'std'), b = play('DET', 0.8, 'std');
  if (a.trace.runs !== b.trace.runs || a.trace.plates !== b.trace.plates)
    fail('same seed and policy produced different playthroughs');
  const st = newState('DET2');
  for (const c of CODEX) st.read[c.id] = true;
  const q1 = composeRun(st, 1, 'std').map(p => p.id).join(), q2 = composeRun(st, 1, 'std').map(p => p.id).join();
  if (q1 !== q2) fail('composeRun is not deterministic for identical state');
}

/* ---------- gating: nothing servable before it is taught ---------- */
{
  const st = newState('GATE');
  if (composeRun(st, 1, 'std').length !== 0) fail('plates were served before any codex entry was read');
  st.read['c1_space'] = true;
  const q = composeRun(st, 1, 'std');
  if (!q.length) fail('reading a codex entry did not unlock its plates');
  if (q.some(p => p.needs !== 'c1_space')) fail('an unread lesson leaked plates into a deployment');
  if (q.length > 8) fail('run longer than requested');
}

/* ---------- act gating ---------- */
{
  const st = newState('LOCK');
  for (const c of CODEX) st.read[c.id] = true;
  for (let a = 2; a <= 7; a++) if (highestUnlocked(st) >= a) fail(`act ${a} was reachable without clearing act ${a - 1}`);
  const st2 = newState('LOCK2');
  for (const c of CODEX) st2.read[c.id] = true;
  for (const p of PLATES.filter(p => p.act === 1)) st2.sr[p.id] = { n: 3, ease: 2.4, due: 99, seen: 3, hit: 3, miss: 0 };
  if (actMastery(st2, 1) < 1) fail('mastery did not reach 100% with every act 1 plate learned');
  if (highestUnlocked(st2) !== 1) fail('act 2 unlocked without the boss contract cleared');
  st2.cleared['b1'] = true;
  if (highestUnlocked(st2) !== 2) fail('act 2 did not unlock after mastery plus boss clear');
}

/* ---------- report ---------- */
console.log('SIMULATION HARNESS  (' + seeds.length + ' seeds \u00d7 ' + profiles.length + ' profiles)');
console.table(rows);
const est = rows[2];
console.log(`  reference session: ${est.plates} plates \u2248 ${Math.round(est.plates * 32 / 60)} min of engagement at 32 s per ticket`);
console.log(`  content: ${PLATES.length} deployment plates + ${ALL_PLATES.length - PLATES.length} contract stages across ${ACTS.length} acts, ${CODEX.length} codex entries`);
if (fails.length) {
  console.log(`\n  ${fails.length} FAILURE(S):`);
  for (const f of fails) console.log('   x ' + f);
  process.exit(1);
}
console.log('  all simulation assertions passed\n');
