/* Build-time validation gate. Non-zero exit blocks the build. */
import { ACTS, CODEX, PLATES, BOSSES, ALL_PLATES, OBJECTIVES, GLOSSARY, TERMS, TERM_BY_KEY, TERM_KEYS } from '../pack/content.js';
import {
  ITEMS, UPGRADES, XP_LVL, optionOrder, RUN_LENGTHS, LOOT_BY_ACT, KITS, KIT_BY_ID, MAX_KITS,
  newState, craftKit, startRun, commissions, barterQuote, sellRate, buyRate, sellValue, buyValue,
  upgradeTier, REP_MAX, CODEX_BY_ID as _CBI
} from '../pack/engine.js';

const fails = [], warns = [];
const fail = (code, msg) => fails.push(`[${code}] ${msg}`);
const warn = (code, msg) => warns.push(`[${code}] ${msg}`);
const SIM_KINDS = ['vector', 'interp', 'tick', 'ballistics', 'xp', 'state', 'heat', 'price', 'budget'];

/* ---------- 1. identity ---------- */
{
  const seen = new Set();
  for (const p of ALL_PLATES) {
    if (seen.has(p.id)) fail('ID.dup', `plate id repeated: ${p.id}`);
    seen.add(p.id);
    if (!/^[pb]\d_\d+$/.test(p.id)) fail('ID.form', `bad plate id shape: ${p.id}`);
  }
  const cs = new Set();
  for (const c of CODEX) {
    if (cs.has(c.id)) fail('ID.dup', `codex id repeated: ${c.id}`);
    cs.add(c.id);
  }
}

/* ---------- 2. wiring ---------- */
{
  const codexById = Object.fromEntries(CODEX.map(c => [c.id, c]));
  for (const p of ALL_PLATES) {
    const declared = parseInt(p.id.slice(1, p.id.indexOf('_')), 10);
    if (p.act !== declared) fail('WIRE.act', `${p.id} act ${p.act} disagrees with its id`);
    const c = codexById[p.needs];
    if (!c) { fail('WIRE.needs', `${p.id} needs missing codex ${p.needs}`); continue; }
    if (c.act !== p.act) fail('WIRE.needsAct', `${p.id} (act ${p.act}) needs codex from act ${c.act}`);
    if (c.obj !== p.obj) fail('WIRE.needsObj', `${p.id} teaches ${p.obj} but its codex ${p.needs} covers ${c.obj}`);
    if (!OBJECTIVES[p.obj]) fail('WIRE.obj', `${p.id} references unknown objective ${p.obj}`);
  }
  for (const c of CODEX) {
    if (!OBJECTIVES[c.obj]) fail('WIRE.cobj', `codex ${c.id} references unknown objective ${c.obj}`);
    const act = ACTS.find(a => a.num === c.act);
    if (!act) fail('WIRE.cact', `codex ${c.id} has no act`);
    else if (!act.objectives.some(o => o.id === c.obj)) fail('WIRE.cact2', `codex ${c.id} objective is not in act ${c.act}`);
  }
}

/* ---------- 3. coverage ---------- */
{
  for (const a of ACTS) {
    const ps = PLATES.filter(p => p.act === a.num);
    if (ps.length < 10) fail('COV.plates', `act ${a.num} has ${ps.length} plates, needs 10+`);
    const boss = BOSSES.find(b => b.act === a.num);
    if (!boss) fail('COV.boss', `act ${a.num} has no boss contract`);
    else if (boss.stages.length !== 4) fail('COV.stages', `boss ${boss.id} has ${boss.stages.length} stages, needs 4`);
    for (const o of a.objectives) {
      const n = ALL_PLATES.filter(p => p.obj === o.id).length;
      if (n < 2) fail('COV.obj', `objective ${o.id} has only ${n} plate(s)`);
      if (!CODEX.some(c => c.obj === o.id)) fail('COV.codex', `objective ${o.id} has no codex entry`);
    }
    const kinds = new Set(ps.map(p => p.kind));
    if (kinds.size < 4) fail('COV.kinds', `act ${a.num} uses only ${kinds.size} plate kinds`);
  }
  const allKinds = new Set(ALL_PLATES.map(p => p.kind));
  for (const k of ['mcq', 'trace', 'order', 'match', 'dial', 'bug', 'calc'])
    if (!allKinds.has(k)) fail('COV.kind', `plate kind never used: ${k}`);
}

/* ---------- 4. codex quality ---------- */
{
  for (const c of CODEX) {
    const prose = c.read.filter(b => b.t === 'p').map(b => b.v).join(' ');
    if (prose.length < 320) fail('CDX.thin', `${c.id} has only ${prose.length} chars of prose`);
    const has = t => c.read.some(b => b.t === t);
    if (!(has('n') || has('g') || has('tb'))) fail('CDX.visual', `${c.id} has no node card, diagram or table`);
    if (!has('k')) fail('CDX.key', `${c.id} has no key takeaway`);
    for (const b of c.read) {
      if (b.t === 'sim' && !SIM_KINDS.includes(b.kind)) fail('CDX.sim', `${c.id} uses unknown sandbox "${b.kind}"`);
      if (b.t === 'n' && (!b.pins || !b.pins.length)) fail('CDX.pins', `${c.id} node ${b.name} has no pins`);
      if (b.t === 'tb' && b.rows.some(r => r.length !== b.cols.length)) fail('CDX.table', `${c.id} table row width mismatch`);
      if (b.t === 'g' && b.rows.some(r => r.length !== 3)) fail('CDX.graph', `${c.id} graph row must be [kind,name,detail]`);
    }
    const body = (c.title + ' ' + JSON.stringify(c.read)).toLowerCase();
    for (const d of c.defines) if (!body.includes(d.toLowerCase().split(' ')[0])) fail('CDX.defines', `${c.id} claims to define "${d}" but never mentions it`);
  }
}

/* ---------- 5. plate shape ---------- */
const optLen = o => o.replace(/\s+/g, ' ').length;
{
  let longestCorrect = 0, mcqCount = 0; var LONGEST = [];
  for (const p of ALL_PLATES) {
    if (!p.why || p.why.length < 60) fail('PL.why', `${p.id} explanation too short`);
    if (!p.stem || p.stem.length < 20) fail('PL.stem', `${p.id} stem too short`);
    if (p.stem.length > 300) fail('PL.stemLong', `${p.id} stem is ${p.stem.length} chars (max 300)`);
    if (![1, 2, 3].includes(p.weight)) fail('PL.weight', `${p.id} weight must be 1-3`);
    if (/\s{2,}/.test(p.stem)) fail('PL.space', `${p.id} stem has double spaces`);

    if (p.kind === 'mcq' || p.kind === 'trace') {
      mcqCount++;
      if (p.opts.length !== 4) fail('MCQ.count', `${p.id} has ${p.opts.length} options, needs 4`);
      if (new Set(p.opts).size !== p.opts.length) fail('MCQ.dupe', `${p.id} has duplicate options`);
      if (p.ans < 0 || p.ans >= p.opts.length) fail('MCQ.ans', `${p.id} answer index out of range`);
      for (const o of p.opts) {
        if (/^(all|none) of the/i.test(o)) fail('MCQ.allof', `${p.id} uses an all/none-of-the-above option`);
        if (optLen(o) > 110) fail('MCQ.long', `${p.id} option over 110 chars`);
      }
      const lens = p.opts.map(optLen);
      const mean = lens.reduce((a, b) => a + b) / 4;
      if (mean > 14) {
        const ratio = Math.max(...lens) / Math.min(...lens);
        if (ratio > 1.55) fail('MCQ.parity', `${p.id} option length ratio ${ratio.toFixed(2)} (max 1.55) \u2014 ${lens.join('/')}`);
      }
      if (lens[p.ans] === Math.max(...lens) && mean > 14) { longestCorrect++; LONGEST.push(p.id); }
      if (p.kind === 'trace' && (!p.graph || p.graph.length < 2)) fail('TRC.graph', `${p.id} trace needs a graph listing`);
    }
    if (p.kind === 'order') {
      if (p.steps.length < 3) fail('ORD.count', `${p.id} needs 3+ steps`);
      if (new Set(p.steps).size !== p.steps.length) fail('ORD.dupe', `${p.id} has duplicate steps`);
      const sorted = p.sol.slice().sort((a, b) => a - b).join(',');
      if (sorted !== p.steps.map((_, i) => i).join(',')) fail('ORD.perm', `${p.id} solution is not a permutation of its steps`);
    }
    if (p.kind === 'match') {
      if (p.left.length !== p.right.length) fail('MAT.size', `${p.id} left/right size mismatch`);
      if (p.left.length < 3) fail('MAT.count', `${p.id} needs 3+ pairs`);
      if (new Set(p.left).size !== p.left.length || new Set(p.right).size !== p.right.length) fail('MAT.dupe', `${p.id} has duplicate entries`);
      const sorted = p.sol.slice().sort((a, b) => a - b).join(',');
      if (sorted !== p.left.map((_, i) => i).join(',')) fail('MAT.perm', `${p.id} solution is not a bijection`);
      const rl = p.right.map(optLen);
      if (Math.max(...rl) / Math.min(...rl) > 1.7) fail('MAT.parity', `${p.id} right-hand lengths uneven (${rl.join('/')})`);
    }
    if (p.kind === 'dial') {
      if (p.dials.length < 2) fail('DIA.count', `${p.id} needs 2+ dials`);
      for (const d of p.dials) {
        if (d.target < d.min || d.target > d.max) fail('DIA.range', `${p.id} dial "${d.label}" target outside range`);
        const steps = (d.target - d.min) / d.step;
        if (Math.abs(steps - Math.round(steps)) > 1e-6) fail('DIA.step', `${p.id} dial "${d.label}" target unreachable by step ${d.step}`);
        const span = (d.max - d.min) / d.step;
        if (Math.abs(span - Math.round(span)) > 1e-6) fail('DIA.span', `${p.id} dial "${d.label}" range not divisible by step`);
        if (span > 200) fail('DIA.taps', `${p.id} dial "${d.label}" needs ${Math.round(span)} taps to cross \u2014 too coarse for touch`);
        if (d.tol < 0) fail('DIA.tol', `${p.id} negative tolerance`);
        if (typeof d.unit !== 'string') fail('DIA.unit', `${p.id} dial "${d.label}" missing unit string`);
      }
    }
    if (p.kind === 'calc') {
      if (!isFinite(p.ans)) fail('CAL.ans', `${p.id} non-finite answer`);
      if (!(p.tol >= 0)) fail('CAL.tol', `${p.id} bad tolerance`);
      if (!p.work || !p.work.includes('=')) fail('CAL.work', `${p.id} needs worked arithmetic containing '='`);
      if (p.ans < 0) fail('CAL.neg', `${p.id} negative answers cannot be entered on the keypad`);
      if (Math.abs(p.ans) >= 1e6) fail('CAL.big', `${p.id} answer too large for the keypad`);
    }
    if (p.kind === 'bug') {
      if (p.lines.length < 3) fail('BUG.count', `${p.id} needs 3+ lines`);
      if (p.ans < 0 || p.ans >= p.lines.length) fail('BUG.ans', `${p.id} answer index out of range`);
      const bl = p.lines.map(optLen);
      if (Math.max(...bl) / Math.min(...bl) > 2.2) fail('BUG.parity', `${p.id} line lengths uneven (${bl.join('/')})`);
    }
  }
  if (mcqCount && longestCorrect / mcqCount > 0.4)
    fail('MCQ.longest', `correct answer is the longest option in ${longestCorrect}/${mcqCount} choice plates (max 40%): ${LONGEST.join(' ')}`);
}

/* ---------- 6. answer position distribution after seeded shuffle ---------- */
{
  const choice = ALL_PLATES.filter(p => p.kind === 'mcq' || p.kind === 'trace');
  const counts = [0, 0, 0, 0];
  const seeds = Array.from({ length: 60 }, (_, i) => 'SEED-' + i);
  for (const s of seeds) for (const p of choice) counts[optionOrder(p, s).indexOf(p.ans)]++;
  const total = counts.reduce((a, b) => a + b);
  counts.forEach((c, i) => {
    const pct = c / total;
    if (pct < 0.19 || pct > 0.31) fail('SHF.dist', `answer lands in position ${i + 1} ${(pct * 100).toFixed(1)}% of the time (want 19-31%)`);
  });
  const a = optionOrder(choice[0], 'X'), b = optionOrder(choice[0], 'X');
  if (a.join() !== b.join()) fail('SHF.det', 'option shuffle is not deterministic for a fixed seed');
}

/* ---------- 7. pedagogy: instruction before challenge ---------- */
{
  const codexById = Object.fromEntries(CODEX.map(c => [c.id, c]));
  const termAct = {};
  for (const [term, cid] of Object.entries(GLOSSARY)) {
    if (!/[A-Z]/.test(term) || term.length < 4) continue;  // gate engine proper nouns, not ordinary English
    termAct[term] = codexById[cid].act;
  }
  for (const p of ALL_PLATES) {
    const text = [p.stem, ...(p.opts || []), ...(p.steps || []), ...(p.left || []), ...(p.right || []), ...(p.lines || []), ...(p.graph || [])]
      .join(' ').toLowerCase();
    for (const [term, act] of Object.entries(termAct)) {
      const re = new RegExp('\\b' + term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
      if (act > p.act && re.test(text)) fail('PED.forward', `${p.id} (act ${p.act}) uses "${term}", which is not taught until act ${act}`);
    }
  }
  for (const a of ACTS) {
    const objs = new Set(CODEX.filter(c => c.act === a.num).map(c => c.obj));
    for (const o of a.objectives) if (!objs.has(o.id)) fail('PED.gap', `act ${a.num} objective "${o.name}" has no lesson`);
  }
}

/* ---------- 7b. glossary terms ---------- */
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TERM_RE = new RegExp('\\b(' + TERM_KEYS.map(esc).join('|') + ')\\b', 'gi');
{
  const codexById = Object.fromEntries(CODEX.map(c => [c.id, c]));
  const names = new Set();
  for (const t of TERMS) {
    if (names.has(t.t)) fail('TRM.dup', `term defined twice: ${t.t}`);
    names.add(t.t);
    if (!codexById[t.c]) { fail('TRM.codex', `term "${t.t}" points at missing codex ${t.c}`); continue; }
    if (t.d.length < 80) fail('TRM.thin', `definition for "${t.t}" is ${t.d.length} chars \u2014 too thin to teach anything`);
    if (t.d.length > 460) fail('TRM.long', `definition for "${t.t}" is ${t.d.length} chars \u2014 that is an entry, not a popup`);
    for (const k of [t.t, ...t.aka]) {
      if (k.length < 2) fail('TRM.key', `surface form "${k}" on "${t.t}" is too short to match safely`);
      const re = new RegExp('\\b' + esc(k) + '\\b', 'i');
      if (!re.test(k)) fail('TRM.bound', `surface form "${k}" cannot be matched on word boundaries`);
    }
  }
  // every term must be reachable: it has to appear somewhere a player will read it
  const corpus = (JSON.stringify(CODEX) + ' ' + JSON.stringify(ALL_PLATES)).toLowerCase();
  for (const t of TERMS) {
    const forms = [t.t, ...t.aka];
    if (!forms.some(k => new RegExp('\\b' + esc(k.toLowerCase()) + '\\b').test(corpus)))
      fail('TRM.orphan', `term "${t.t}" is defined but never used in any entry or ticket`);
  }
  // forward references, engine proper nouns only, same rule as the codex gate
  for (const t of TERMS) {
    const act = codexById[t.c].act;
    if (!/[A-Z]/.test(t.t) || t.t.length < 4) continue;
    for (const p of ALL_PLATES) {
      if (p.act >= act) continue;
      const text = [p.stem, ...(p.opts || []), ...(p.steps || []), ...(p.left || []), ...(p.right || []), ...(p.lines || []), ...(p.graph || [])].join(' ');
      if (new RegExp('\\b' + esc(t.t) + '\\b', 'i').test(text))
        fail('TRM.forward', `${p.id} (act ${p.act}) uses "${t.t}", defined in act ${act}`);
    }
  }
  // annotation coverage: jargon the player can tap must actually reach them
  const hits = txt => { TERM_RE.lastIndex = 0; const s = new Set(); let m; while ((m = TERM_RE.exec(txt))) s.add(TERM_BY_KEY[m[0].toLowerCase()].t); return s.size; };
  const bare = ALL_PLATES.filter(p => hits(p.stem + ' ' + p.why) === 0);
  if (bare.length > ALL_PLATES.length * 0.1)
    fail('TRM.cover', `${bare.length}/${ALL_PLATES.length} tickets contain no tappable term: ${bare.slice(0, 5).map(p => p.id).join(' ')}`);
  for (const c of CODEX) {
    const prose = c.read.filter(b => b.t === 'p').map(b => b.v).join(' ');
    if (hits(prose) === 0) fail('TRM.cdx', `codex ${c.id} prose has no tappable term`);
  }
  console.log(`  terms=${TERMS.length} surfaceForms=${TERM_KEYS.length} ticketsWithoutTerms=${bare.length}`);
}

/* ---------- 8. engine + economy sanity ---------- */
{
  for (const [id, it] of Object.entries(ITEMS)) {
    if (!(it.v > 0 && it.w > 0 && it.stack > 0)) fail('ECO.item', `item ${id} has non-positive numbers`);
  }
  const droppable = new Set(Object.values(LOOT_BY_ACT).flat());
  for (const u of UPGRADES) {
    let last = -1;
    for (let t = 0; t < u.max; t++) {
      const c = u.cost(t);
      if (!(c > last)) fail('ECO.cost', `upgrade ${u.id} tier ${t} is not more expensive than the last`);
      last = c;
      if (typeof u.desc(t) !== 'string') fail('ECO.desc', `upgrade ${u.id} tier ${t} has no description`);
    }
    if (!Array.isArray(u.mats) || u.mats.length !== u.max)
      fail('ECO.mats', `upgrade ${u.id} needs one material entry per tier`);
    if (Object.keys(u.mats[0] || {}).length)
      fail('ECO.gate', `upgrade ${u.id} gates its FIRST tier behind materials \u2014 that can dead-end a new profile`);
    u.mats.forEach((m, t) => {
      for (const [id, q] of Object.entries(m || {})) {
        if (!ITEMS[id]) fail('ECO.matId', `upgrade ${u.id} tier ${t} wants unknown material ${id}`);
        else if (!droppable.has(id)) fail('ECO.matDrop', `upgrade ${u.id} wants ${id}, which never drops in any sector`);
        if (!(q > 0 && Number.isInteger(q))) fail('ECO.matQty', `upgrade ${u.id} tier ${t} wants a bad quantity of ${id}`);
      }
    });
  }

  /* kits: valid recipes, and each one demonstrably changes a deployment */
  const kitIds = new Set();
  for (const k of KITS) {
    if (kitIds.has(k.id)) fail('KIT.dup', `kit id repeated: ${k.id}`);
    kitIds.add(k.id);
    if (!(k.scrap > 0)) fail('KIT.cost', `kit ${k.id} has no scrap cost`);
    if (!k.effect || k.effect.length < 20) fail('KIT.desc', `kit ${k.id} does not say what it does`);
    if (!Object.keys(k.mats || {}).length) fail('KIT.mats', `kit ${k.id} costs no raw materials, so it is just a scrap sink`);
    for (const [id, q] of Object.entries(k.mats || {})) {
      if (!ITEMS[id]) fail('KIT.matId', `kit ${k.id} wants unknown material ${id}`);
      else if (!droppable.has(id)) fail('KIT.matDrop', `kit ${k.id} wants ${id}, which never drops in any sector`);
      if (!(q > 0)) fail('KIT.matQty', `kit ${k.id} wants a bad quantity of ${id}`);
    }
    // behavioural check: craft it, deploy with it, and confirm the run actually changed
    const st = newState('KITGATE');
    for (const c of CODEX) st.read[c.id] = true;
    st.scrap = 99999;
    for (const [id, q] of Object.entries(k.mats)) st.stash[id] = q + 5;
    const made = craftKit(st, k.id);
    if (!made.ok) { fail('KIT.craft', `kit ${k.id} cannot be crafted with everything in hand: ${made.why}`); continue; }
    const base = startRun(newState('KITGATE2'), 1, 'std', null, []);
    const withKit = startRun(st, 1, 'std', null, [k.id]);
    const changed = withKit.mThreat !== base.mThreat || withKit.mXp !== base.mXp ||
                    withKit.mLoot !== base.mLoot || withKit.insured !== base.insured ||
                    withKit.hints !== base.hints;
    if (!changed) fail('KIT.noop', `kit ${k.id} is consumed by a deployment but changes nothing about it`);
    if (st.kits[k.id]) fail('KIT.spend', `kit ${k.id} was not consumed when it was slotted`);
  }
  if (KITS.length < MAX_KITS + 1) fail('KIT.count', 'fewer kits than slots makes the choice meaningless');

  /* the clamp the codex promises: no reputation or licence can make buying cheaper than selling */
  let worst = null;
  for (let rep = 0; rep <= REP_MAX; rep += 5) {
    for (let lic = 0; lic <= 3; lic++) {
      const st = { rep, up: { license: lic } };
      const sr = sellRate(st), br = buyRate(st);
      if (sr >= br) fail('ECO.printer', `at rep ${rep} with licence ${lic} the vendor pays ${sr.toFixed(3)} and charges ${br.toFixed(3)} \u2014 that is a scrap printer`);
      if (!worst || br - sr < worst.gap) worst = { rep, lic, gap: br - sr };
    }
  }

  /* barter must never mint value, in either direction */
  const st0 = newState('BARTER');
  for (const rep of [0, 40, 100]) {
    st0.rep = rep;
    for (const from of Object.keys(ITEMS)) {
      for (const to of Object.keys(ITEMS)) {
        if (from === to) continue;
        const q = barterQuote(st0, from, 12, to);
        const out = q.got * ITEMS[to].v * buyRate(st0) + q.change;
        if (out > q.credit + 1) fail('ECO.barter', `bartering ${from} to ${to} at rep ${rep} returns more than it takes`);
        if (q.got * ITEMS[to].v > ITEMS[from].v * 12) fail('ECO.barterBook', `bartering ${from} to ${to} at rep ${rep} gains book value`);
      }
    }
  }

  /* commissions must ask only for salvage the player can already reach, and beat selling */
  for (let act = 1; act <= 7; act++) {
    const st = newState('JOBS' + act);
    for (let a = 1; a < act; a++) st.cleared['b' + a] = true;
    for (const c of CODEX) st.read[c.id] = true;
    for (const pl of PLATES.filter(p => p.act < act)) st.sr[pl.id] = { n: 3, ease: 2.4, due: 99, seen: 3, hit: 3, miss: 0 };
    const reachable = new Set();
    for (let a = 1; a <= act; a++) for (const id of LOOT_BY_ACT[a]) reachable.add(id);
    for (const j of commissions(st)) {
      if (!reachable.add) break;
      if (!reachable.has(j.id)) fail('JOB.reach', `act ${act} commission wants ${j.id}, which does not drop in any unlocked sector`);
      if (!(j.qty >= 3 && j.qty <= 12)) fail('JOB.qty', `commission quantity ${j.qty} is outside the sane band`);
      if (j.scrap <= sellValue(st, j.id, j.qty)) fail('JOB.pay', `delivering ${j.qty}\u00d7 ${j.id} pays less than selling it`);
      if (!(j.rep >= 1)) fail('JOB.rep', 'a commission that moves no reputation is just a sale');
    }
  }
  console.log(`  kits=${KITS.length} slots=${MAX_KITS} tightestSpread=${(worst.gap * 100).toFixed(1)}pts materials=${Object.keys(ITEMS).length}`);
  for (let l = 2; l <= 99; l++) if (!(XP_LVL[l] > XP_LVL[l - 1])) fail('ECO.xp', `xp table not monotonic at level ${l}`);
  if (XP_LVL[99] !== 13034431) fail('ECO.xp99', `level 99 threshold is ${XP_LVL[99]}, expected 13034431`);
  if (RUN_LENGTHS.some(r => r.plates < 3)) fail('ECO.len', 'a deployment length is shorter than 3 plates');
}

/* ---------- report ---------- */
const stats = {
  acts: ACTS.length, codex: CODEX.length, plates: PLATES.length, bossPlates: ALL_PLATES.length - PLATES.length,
  objectives: Object.keys(OBJECTIVES).length, glossary: Object.keys(GLOSSARY).length,
  words: JSON.stringify([CODEX, ALL_PLATES]).split(/\s+/).length
};
console.log('CONTENT GATE');
console.log('  ' + Object.entries(stats).map(([k, v]) => `${k}=${v}`).join('  '));
for (const w of warns) console.log('  warn ' + w);
if (fails.length) {
  console.log(`\n  ${fails.length} FAILURE(S):`);
  for (const f of fails) console.log('   x ' + f);
  process.exit(1);
}
console.log('  all gates passed\n');
