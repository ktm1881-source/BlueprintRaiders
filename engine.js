/* BLUEPRINT RAIDERS — engine.js
   Pure logic. No DOM, no timers, no storage. Imported by ui/app and by tools/sim.mjs. */

import { ACTS, CODEX, PLATES, BOSSES, ALL_PLATES, OBJECTIVES } from './content.js';

/* ---------- deterministic rng ---------- */
export function hash32(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffled(arr, seedStr) {
  const r = mulberry32(hash32(seedStr));
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/* option order for an mcq/trace plate, stable per player seed */
export function optionOrder(plate, seed) {
  const idx = plate.opts.map((_, i) => i);
  return shuffled(idx, seed + '|' + plate.id);
}

/* ---------- skill curve (OSRS experience table) ---------- */
export const XP_LVL = (() => {
  const t = [0, 0]; let acc = 0;
  for (let n = 1; n <= 125; n++) { acc += Math.floor(n + 300 * Math.pow(2, n / 7)); t[n + 1] = Math.floor(acc / 4); }
  return t;
})();
export const MAX_LEVEL = 99;
export function levelFromXp(xp) {
  let lo = 1;
  for (let l = 1; l <= MAX_LEVEL; l++) { if (xp >= XP_LVL[l]) lo = l; else break; }
  return lo;
}
export function xpForLevel(l) { return XP_LVL[Math.max(1, Math.min(MAX_LEVEL, l))] || 0; }
export function levelProgress(xp) {
  const l = levelFromXp(xp);
  if (l >= MAX_LEVEL) return { level: l, into: 0, span: 1, pct: 1 };
  const a = xpForLevel(l), b = xpForLevel(l + 1);
  return { level: l, into: xp - a, span: b - a, pct: (xp - a) / (b - a) };
}

/* ---------- skills ---------- */
export const SKILLS = [
  { id: 'gun', name: 'Gunsmithing', blurb: 'Ballistics, tick-timed fire cycles, damage routing.' },
  { id: 'scav', name: 'Scavenging', blurb: 'Traversal, loot tables, slot math, encumbrance.' },
  { id: 'tech', name: 'Tech-Crafting', blurb: 'Interfaces, UI, persistence, world streaming.' }
];

/* ---------- items ---------- */
export const ITEMS = {
  scrap_alloy: { name: 'Scrap Alloy', w: 1.2, v: 14, stack: 20, tier: 1 },
  copper_coil: { name: 'Copper Coil', w: 0.8, v: 22, stack: 20, tier: 1 },
  optic_lens: { name: 'Optic Lens', w: 0.5, v: 41, stack: 10, tier: 2 },
  kinetic_cell: { name: 'Kinetic Cell', w: 1.6, v: 55, stack: 10, tier: 2 },
  nanoweave: { name: 'Nanofiber Weave', w: 0.4, v: 74, stack: 10, tier: 3 },
  trace_buffer: { name: 'Trace Buffer', w: 0.9, v: 96, stack: 8, tier: 3 },
  arc_core: { name: 'ARC Core', w: 2.4, v: 140, stack: 5, tier: 4 },
  fuel_rod: { name: 'Fuel Rod', w: 3.1, v: 178, stack: 5, tier: 4 },
  data_shard: { name: 'Data Shard', w: 0.2, v: 240, stack: 5, tier: 5 },
  gold_master: { name: 'Gold Master Key', w: 0.6, v: 900, stack: 1, tier: 6 }
};
export const LOOT_BY_ACT = {
  1: ['scrap_alloy', 'scrap_alloy', 'copper_coil'],
  2: ['scrap_alloy', 'copper_coil', 'optic_lens'],
  3: ['copper_coil', 'optic_lens', 'kinetic_cell'],
  4: ['optic_lens', 'kinetic_cell', 'nanoweave'],
  5: ['kinetic_cell', 'nanoweave', 'trace_buffer', 'arc_core'],
  6: ['nanoweave', 'trace_buffer', 'arc_core', 'fuel_rod'],
  7: ['trace_buffer', 'arc_core', 'fuel_rod', 'data_shard']
};

/* ---------- vendor upgrades ----------
   cost[t] and mats[t] are what it takes to go from tier t to tier t+1.
   Tier 1 of everything is scrap only, so nothing can dead-end a new profile. */
export const UPGRADES = [
  {
    id: 'pack', name: 'Pack Frame', max: 5, cost: t => 300 + t * 620,
    desc: t => `Raid pack ${8 + t * 4} \u2192 ${12 + t * 4} slots, ceiling +6 kg`,
    mats: [{}, { scrap_alloy: 6 }, { copper_coil: 6, scrap_alloy: 8 }, { optic_lens: 5, nanoweave: 2 }, { kinetic_cell: 6, arc_core: 2 }]
  },
  {
    id: 'damper', name: 'Signal Damper', max: 3, cost: t => 480 + t * 700,
    desc: t => `Threat gain \u2212${(t + 1) * 12}%`,
    mats: [{}, { copper_coil: 5, scrap_alloy: 4 }, { trace_buffer: 3, nanoweave: 3 }]
  },
  {
    id: 'manual', name: 'Field Manual', max: 3, cost: t => 260 + t * 400,
    desc: t => `${t + 1} codex pull${t ? 's' : ''} per deployment`,
    mats: [{}, { scrap_alloy: 5 }, { optic_lens: 4, copper_coil: 4 }]
  },
  {
    id: 'beacon', name: 'Recovery Beacon', max: 3, cost: t => 540 + t * 820,
    desc: t => `Keep ${t + 1} pack slot${t ? 's' : ''} if downed`,
    mats: [{}, { optic_lens: 3, copper_coil: 4 }, { arc_core: 2, nanoweave: 4 }]
  },
  {
    id: 'overclock', name: 'Frame Overclock', max: 3, cost: t => 700 + t * 900,
    desc: t => `+${(t + 1) * 10}% skill XP`,
    mats: [{}, { kinetic_cell: 4 }, { arc_core: 3, fuel_rod: 1 }]
  },
  {
    id: 'license', name: 'Trade License', max: 3, cost: t => 380 + t * 560,
    desc: t => `Sell rate +${(t + 1) * 6} points, to the 0.95 ceiling`,
    mats: [{}, { copper_coil: 6 }, { trace_buffer: 2, kinetic_cell: 5 }]
  }
];
export function upgradeTier(state, id) { return state.up[id] || 0; }
export function upgradeCost(state, id) {
  const u = UPGRADES.find(x => x.id === id); const t = upgradeTier(state, id);
  return t >= u.max ? null : u.cost(t);
}
export function upgradeMats(state, id) {
  const u = UPGRADES.find(x => x.id === id); const t = upgradeTier(state, id);
  return t >= u.max ? null : (u.mats[t] || {});
}
export function haveMats(state, need) {
  return Object.entries(need || {}).every(([k, q]) => (state.stash[k] || 0) >= q);
}
export function missingMats(state, need) {
  return Object.entries(need || {}).filter(([k, q]) => (state.stash[k] || 0) < q)
    .map(([k, q]) => ({ id: k, need: q, have: state.stash[k] || 0 }));
}
export function spendMats(state, need) {
  for (const [k, q] of Object.entries(need || {})) {
    state.stash[k] = (state.stash[k] || 0) - q;
    if (state.stash[k] <= 0) delete state.stash[k];
  }
}
export function matsText(need) {
  return Object.entries(need || {}).map(([k, q]) => q + '\u00d7 ' + ITEMS[k].name).join(' + ');
}
export function buyUpgrade(state, id) {
  const c = upgradeCost(state, id);
  if (c === null) return { ok: false, why: 'Already at maximum tier.' };
  if (state.scrap < c) return { ok: false, why: `Short ${c - state.scrap} scrap.` };
  const need = upgradeMats(state, id);
  const miss = missingMats(state, need);
  if (miss.length) return { ok: false, why: 'Short ' + miss.map(m => (m.need - m.have) + '\u00d7 ' + ITEMS[m.id].name).join(', ') + '.' };
  state.scrap -= c; spendMats(state, need);
  state.up[id] = upgradeTier(state, id) + 1;
  return { ok: true, tier: state.up[id] };
}

/* ---------- field kits: one deployment each, built from raw salvage ---------- */
export const KITS = [
  { id: 'damper', name: 'Damper Charge', effect: 'Threat gain \u221240% for one deployment', scrap: 140, mats: { copper_coil: 2, scrap_alloy: 3 } },
  { id: 'slip', name: 'Codex Slip', effect: '+2 codex pulls for one deployment', scrap: 90, mats: { scrap_alloy: 5 } },
  { id: 'magnet', name: 'Loot Magnet', effect: '+35% loot rolls for one deployment', scrap: 220, mats: { copper_coil: 3, optic_lens: 1 } },
  { id: 'catalyst', name: 'XP Catalyst', effect: '+50% skill experience for one deployment', scrap: 280, mats: { optic_lens: 2, kinetic_cell: 1 } },
  { id: 'insurance', name: 'Insurance Tag', effect: 'Keep the whole pack even if the zone overruns you', scrap: 360, mats: { nanoweave: 1, trace_buffer: 1 } }
];
export const KIT_BY_ID = Object.fromEntries(KITS.map(k => [k.id, k]));
export const MAX_KITS = 2;
export const kitCount = s => Object.values(s.kits || {}).reduce((a, b) => a + b, 0);
export function craftKit(state, id) {
  const k = KIT_BY_ID[id];
  if (!k) return { ok: false, why: 'No such kit.' };
  if (state.scrap < k.scrap) return { ok: false, why: `Short ${k.scrap - state.scrap} scrap.` };
  const miss = missingMats(state, k.mats);
  if (miss.length) return { ok: false, why: 'Short ' + miss.map(m => (m.need - m.have) + '\u00d7 ' + ITEMS[m.id].name).join(', ') + '.' };
  state.scrap -= k.scrap; spendMats(state, k.mats);
  state.kits[id] = (state.kits[id] || 0) + 1;
  return { ok: true, held: state.kits[id] };
}

/* ---------- derived player numbers ---------- */
export const packSlots = s => 8 + upgradeTier(s, 'pack') * 4;
export const packCapacity = s => 20 + upgradeTier(s, 'pack') * 6;
export const hintsPerRun = s => upgradeTier(s, 'manual');
export const beaconSlots = s => upgradeTier(s, 'beacon');
export const xpMult = s => 1 + upgradeTier(s, 'overclock') * 0.10;
/* The act 6 formula, running for real. Clamped at both ends so the buy line can
   never dip under the sell line \u2014 that clamp is what stops a trade loop printing scrap. */
export const REP_MAX = 100;
export const sellRate = s => Math.min(0.95, 0.65 + (s.rep || 0) * 0.005 + upgradeTier(s, 'license') * 0.06);
export const buyRate = s => Math.max(1.05, 1.35 - (s.rep || 0) * 0.005);
export const spreadPct = s => (buyRate(s) - sellRate(s)) / buyRate(s);
export const sellValue = (s, id, qty) => Math.round(ITEMS[id].v * qty * sellRate(s));
export const buyValue = (s, id, qty) => Math.ceil(ITEMS[id].v * qty * buyRate(s));
export function addRep(state, n) { state.rep = Math.max(0, Math.min(REP_MAX, (state.rep || 0) + n)); }
export const REP_PER_TRADE = 1200;
export const threatMult = s => Math.max(0.4, 1 - upgradeTier(s, 'damper') * 0.12);

/* ---------- state ---------- */
export const SAVE_VERSION = 4;
export function newState(seed) {
  const st = {
    v: SAVE_VERSION,
    seed: seed || ('SHED09-' + Math.floor(Math.random() * 1e9).toString(36).toUpperCase()),
    born: Date.now(),
    runCount: 0,
    scrap: 120,
    rep: 0,
    repXp: 0,
    skills: { gun: 0, scav: 0, tech: 0 },
    stash: {},
    kits: {},
    filled: {},
    up: {},
    read: {},          // codexId -> true
    sr: {},            // plateId -> {n, ease, due, seen, hit, miss}
    cleared: {},       // bossId -> true
    verdicts: [],      // last 12 verdict sheets
    stats: { plates: 0, hits: 0, extracts: 0, downs: 0, contacts: 0, lootValue: 0, crafted: 0, kitsUsed: 0, jobs: 0, barters: 0 },
    settings: { motion: 1, big: 0, confirm: 1 }
  };
  return st;
}

/* ---------- content indexes ---------- */
export const PLATE_BY_ID = Object.fromEntries(ALL_PLATES.map(p => [p.id, p]));
export const OBJ_NAME = OBJECTIVES;
export const CODEX_BY_ID = Object.fromEntries(CODEX.map(c => [c.id, c]));
export const ACT_BY_NUM = Object.fromEntries(ACTS.map(a => [a.num, a]));
export const BOSS_BY_ID = Object.fromEntries(BOSSES.map(b => [b.id, b]));
export const platesOfAct = n => PLATES.filter(p => p.act === n);
export const codexOfAct = n => CODEX.filter(c => c.act === n);

/* ---------- mastery + gating ---------- */
export function plateMastered(state, id) {
  const r = state.sr[id];
  return !!(r && r.n >= 2 && r.hit >= 2);
}
export function actMastery(state, n) {
  const ps = platesOfAct(n);
  if (!ps.length) return 0;
  return ps.filter(p => plateMastered(state, p.id)).length / ps.length;
}
export function actCodexPct(state, n) {
  const cs = codexOfAct(n);
  return cs.length ? cs.filter(c => state.read[c.id]).length / cs.length : 1;
}
export const MASTERY_GATE = 0.75;
export function actUnlocked(state, n) {
  if (n === 1) return true;
  const prev = n - 1;
  return !!state.cleared['b' + prev] && actMastery(state, prev) >= MASTERY_GATE;
}
export function highestUnlocked(state) {
  let h = 1;
  for (const a of ACTS) if (actUnlocked(state, a.num)) h = a.num;
  return h;
}
export function actSeen(state, n) {
  const ps = platesOfAct(n);
  if (!ps.length) return 1;
  return ps.filter(p => state.sr[p.id] && state.sr[p.id].seen > 0).length / ps.length;
}
export function bossReady(state, n) {
  return actCodexPct(state, n) >= 1 && actSeen(state, n) >= 1 &&
         actMastery(state, n) >= MASTERY_GATE && !state.cleared['b' + n];
}
export function campaignComplete(state) { return !!state.cleared['b7']; }

/* ---------- spaced repetition ---------- */
function rec(state, id) {
  return state.sr[id] || (state.sr[id] = { n: 0, ease: 2.4, due: 0, seen: 0, hit: 0, miss: 0 });
}
export function srUpdate(state, id, correct, hinted) {
  const r = rec(state, id); r.seen++;
  if (correct) {
    r.hit++; r.n++;
    r.ease = Math.min(3.0, r.ease + (hinted ? 0.0 : 0.06));
    const gap = r.n === 1 ? 1 : r.n === 2 ? 3 : Math.round((r.n - 1) * r.ease);
    r.due = state.runCount + Math.max(1, Math.min(24, gap));
  } else {
    r.miss++; r.n = 0;
    r.ease = Math.max(1.3, r.ease - 0.22);
    r.due = state.runCount + 1;
  }
  return r;
}
export function dueCount(state) {
  return PLATES.filter(p => state.sr[p.id] && state.sr[p.id].due <= state.runCount && state.read[p.needs]).length;
}

/* ---------- run composition ---------- */
export const RUN_LENGTHS = [
  { id: 'short', name: 'Short sweep', plates: 5, loot: 0.85, threat: 0.9 },
  { id: 'std', name: 'Standard raid', plates: 8, loot: 1.0, threat: 1.0 },
  { id: 'long', name: 'Deep push', plates: 12, loot: 1.25, threat: 1.15 }
];
export function servable(state, p) { return !!state.read[p.needs]; }

export function composeRun(state, actNum, lenId) {
  const len = RUN_LENGTHS.find(l => l.id === lenId) || RUN_LENGTHS[1];
  const r = mulberry32(hash32(state.seed + '|run' + state.runCount + '|' + actNum + '|' + len.id));
  const pool = platesOfAct(actNum).filter(p => servable(state, p));
  const due = pool.filter(p => state.sr[p.id] && state.sr[p.id].due <= state.runCount)
    .sort((a, b) => (state.sr[a.id].due - state.sr[b.id].due) || (a.tier - b.tier));
  const fresh = pool.filter(p => !state.sr[p.id]).sort((a, b) => a.tier - b.tier);
  const rest = pool.filter(p => state.sr[p.id] && state.sr[p.id].due > state.runCount)
    .sort((a, b) => state.sr[a.id].due - state.sr[b.id].due);
  const back = [];
  for (const a of ACTS) {
    if (a.num >= actNum) continue;
    for (const p of platesOfAct(a.num)) {
      if (servable(state, p) && state.sr[p.id] && state.sr[p.id].due <= state.runCount) back.push(p);
    }
  }
  const maxFresh = Math.max(2, Math.ceil(len.plates * 0.6));
  const out = [];
  const push = p => { if (p && !out.includes(p)) out.push(p); };
  // interleave: due first, then fresh, then carryover, then anything servable
  let fi = 0, di = 0, bi = 0, ri = 0, freshUsed = 0;
  while (out.length < len.plates) {
    const wantFresh = freshUsed < maxFresh && fi < fresh.length && (di >= due.length || (out.length % 3 === 1));
    if (wantFresh) { push(fresh[fi++]); freshUsed++; }
    else if (di < due.length) push(due[di++]);
    else if (bi < back.length) push(back[bi++]);
    else if (fi < fresh.length) { push(fresh[fi++]); freshUsed++; }
    else if (ri < rest.length) push(rest[ri++]);
    else break;
  }
  if (!out.length) return [];
  // shuffle tail lightly so runs don't feel scripted, keep first plate deterministic
  for (let i = out.length - 1; i > 1; i--) { const j = 1 + Math.floor(r() * i); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/* ---------- grading ---------- */
export function gradePlate(plate, resp) {
  switch (plate.kind) {
    case 'mcq': case 'trace': case 'bug':
      return { correct: resp === plate.ans, parts: 1, got: resp === plate.ans ? 1 : 0 };
    case 'order': {
      const sol = plate.sol, got = resp || [];
      let n = 0; for (let i = 0; i < sol.length; i++) if (got[i] === sol[i]) n++;
      return { correct: n === sol.length && got.length === sol.length, parts: sol.length, got: n };
    }
    case 'match': {
      const sol = plate.sol, got = resp || [];
      let n = 0; for (let i = 0; i < sol.length; i++) if (got[i] === sol[i]) n++;
      return { correct: n === sol.length, parts: sol.length, got: n };
    }
    case 'dial': {
      const d = plate.dials, got = resp || [];
      let n = 0; for (let i = 0; i < d.length; i++) if (Math.abs((got[i] ?? 1e9) - d[i].target) <= d[i].tol + 1e-9) n++;
      return { correct: n === d.length, parts: d.length, got: n };
    }
    case 'calc': {
      const ok = resp !== null && resp !== undefined && Math.abs(resp - plate.ans) <= plate.tol + 1e-9;
      return { correct: ok, parts: 1, got: ok ? 1 : 0 };
    }
    default: return { correct: false, parts: 1, got: 0 };
  }
}

/* ---------- rewards ---------- */
export function xpFor(state, plate, first) {
  const base = 26 + plate.weight * 34 + plate.act * 22;
  return Math.round(base * (first ? 1 : 0.3) * xpMult(state));
}
export function rollLoot(rndFn, actNum, weight, lootScale) {
  const table = LOOT_BY_ACT[actNum] || LOOT_BY_ACT[1];
  const ls = Math.min(1.2, lootScale);
  const n = (rndFn() < 0.28 + 0.10 * weight ? 2 : 1);
  const out = [];
  for (let i = 0; i < n; i++) {
    if (rndFn() > 0.62 * ls + 0.2) continue;
    const id = table[Math.floor(rndFn() * table.length)];
    out.push({ id, qty: 1 + (rndFn() < 0.25 ? 1 : 0) });
  }
  return out;
}

/* ---------- pack (slot inventory + encumbrance) ---------- */
export function packWeight(pack) { return pack.reduce((a, s) => a + ITEMS[s.id].w * s.qty, 0); }
export function packAdd(state, pack, id, qty) {
  const cap = ITEMS[id].stack, slots = packSlots(state), maxW = packCapacity(state);
  let left = qty, added = 0;
  for (const s of pack) {
    if (left <= 0) break;
    if (s.id !== id || s.qty >= cap) continue;
    while (s.qty < cap && left > 0 && packWeight(pack) + ITEMS[id].w <= maxW) { s.qty++; left--; added++; }
  }
  while (left > 0 && pack.length < slots && packWeight(pack) + ITEMS[id].w <= maxW) {
    pack.push({ id, qty: 1 }); left--; added++;
  }
  return { added, dropped: left };
}
export function bankPack(state, pack) {
  let value = 0;
  for (const s of pack) { state.stash[s.id] = (state.stash[s.id] || 0) + s.qty; value += ITEMS[s.id].v * s.qty; }
  state.stats.lootValue += value;
  return value;
}
export function sellStash(state, id, qty) {
  const have = state.stash[id] || 0; const q = Math.min(have, qty);
  if (q <= 0) return 0;
  const gain = sellValue(state, id, q);
  state.stash[id] = have - q; if (!state.stash[id]) delete state.stash[id];
  state.scrap += gain;
  state.repXp = (state.repXp || 0) + gain;
  while (state.repXp >= REP_PER_TRADE && (state.rep || 0) < REP_MAX) { state.repXp -= REP_PER_TRADE; addRep(state, 1); }
  return gain;
}
export function buyMaterial(state, id, qty) {
  const cost = buyValue(state, id, qty);
  if (state.scrap < cost) return { ok: false, why: `Short ${cost - state.scrap} scrap.` };
  state.scrap -= cost;
  state.stash[id] = (state.stash[id] || 0) + qty;
  return { ok: true, cost };
}

/* Barter desk. Trade raw salvage straight across without minting scrap first.
   The vendor still takes the spread, and reputation is what shrinks it. */
export function barterQuote(state, fromId, qty, toId) {
  const credit = ITEMS[fromId].v * qty * sellRate(state);
  const unit = ITEMS[toId].v * buyRate(state);
  const got = Math.floor(credit / unit);
  return { credit: Math.round(credit), unit: Math.round(unit), got, change: Math.round(credit - got * unit) };
}
export function barter(state, fromId, qty, toId) {
  if (fromId === toId) return { ok: false, why: 'Trade it for something else.' };
  if ((state.stash[fromId] || 0) < qty) return { ok: false, why: 'Not enough in the stash.' };
  const q = barterQuote(state, fromId, qty, toId);
  if (q.got < 1) return { ok: false, why: `That is worth ${q.credit} scrap and one costs ${q.unit}. Trade more.` };
  state.stash[fromId] -= qty; if (!state.stash[fromId]) delete state.stash[fromId];
  state.stash[toId] = (state.stash[toId] || 0) + q.got;
  state.scrap += q.change;
  state.stats.barters++;
  return { ok: true, got: q.got, change: q.change };
}

/* Standing commissions. Three at a time, rotating every four deployments. */
export const COMMISSION_EVERY = 4;
export const commissionBlock = state => Math.floor(state.runCount / COMMISSION_EVERY);
export function commissions(state) {
  const block = commissionBlock(state);
  const hi = highestUnlocked(state);
  const r = mulberry32(hash32(state.seed + '|job' + block));
  const pool = [];
  for (let a = 1; a <= hi; a++) for (const id of LOOT_BY_ACT[a]) if (!pool.includes(id)) pool.push(id);
  const out = [];
  for (let i = 0; i < 3; i++) {
    const id = pool[Math.floor(r() * pool.length)];
    const qty = 3 + Math.floor(r() * 7);
    out.push({
      key: block + ':' + i, id, qty,
      scrap: Math.round(ITEMS[id].v * qty * 1.55),
      rep: 3 + Math.floor(r() * 3),
      done: !!state.filled[block + ':' + i]
    });
  }
  return out;
}
export function fillCommission(state, key) {
  const job = commissions(state).find(j => j.key === key);
  if (!job) return { ok: false, why: 'That commission has rotated out.' };
  if (job.done) return { ok: false, why: 'Already delivered.' };
  if ((state.stash[job.id] || 0) < job.qty) {
    return { ok: false, why: `Short ${job.qty - (state.stash[job.id] || 0)}\u00d7 ${ITEMS[job.id].name}.` };
  }
  spendMats(state, { [job.id]: job.qty });
  state.scrap += job.scrap;
  addRep(state, job.rep);
  state.filled[job.key] = true;
  state.stats.jobs++;
  return { ok: true, scrap: job.scrap, rep: job.rep };
}

/* ---------- threat ---------- */
export const THREAT = { patrol: 45, sentinel: 78, overrun: 100 };
export function threatDelta(state, ok, lenScale, overloaded) {
  const base = ok ? 5 : 17;
  return Math.round(base * lenScale * threatMult(state) * (overloaded ? 1.25 : 1));
}

/* ---------- run controller (pure state machine) ---------- */
export function startRun(state, actNum, lenId, boss, kits) {
  const len = RUN_LENGTHS.find(l => l.id === lenId) || RUN_LENGTHS[1];
  const queue = boss ? BOSS_BY_ID[boss].stages.map(s => (typeof s === 'string' ? PLATE_BY_ID[s] : s)) : composeRun(state, actNum, lenId);
  const run = {
    act: actNum, len: len.id, boss: boss || null, i: 0, queue,
    threat: boss ? 30 : 0, pack: [], xp: { gun: 0, scav: 0, tech: 0 },
    log: [], hints: boss ? 0 : hintsPerRun(state), hintsUsed: 0,
    contacts: 0, misses: 0, over: false, result: null,
    kits: [], mThreat: 1, mXp: 1, mLoot: 1, insured: false,
    rnd: mulberry32(hash32(state.seed + '|loot' + state.runCount + '|' + actNum))
  };
  for (const id of (kits || []).slice(0, MAX_KITS)) {
    if (!KIT_BY_ID[id] || !(state.kits[id] > 0)) continue;
    state.kits[id]--; if (!state.kits[id]) delete state.kits[id];
    state.stats.kitsUsed++;
    run.kits.push(id);
    if (id === 'damper') run.mThreat *= 0.6;
    if (id === 'slip') run.hints += 2;
    if (id === 'magnet') run.mLoot *= 1.35;
    if (id === 'catalyst') run.mXp *= 1.5;
    if (id === 'insurance') run.insured = true;
  }
  return run;
}
export function currentPlate(run) { return run.queue[run.i] || null; }
export function isContact(run) { return !run.boss && run.threat >= THREAT.patrol; }

export function submit(state, run, resp, hinted) {
  const p = currentPlate(run); if (!p || run.over) return null;
  const g = gradePlate(p, resp);
  const contact = isContact(run);
  const first = !state.sr[p.id] || state.sr[p.id].hit === 0;
  const act = ACT_BY_NUM[p.act];
  const lenScale = (RUN_LENGTHS.find(l => l.id === run.len) || RUN_LENGTHS[1]).threat;
  const lootScale = (RUN_LENGTHS.find(l => l.id === run.len) || RUN_LENGTHS[1]).loot;
  const gained = [];
  let xpGain = 0;

  srUpdate(state, p.id, g.correct, hinted);
  state.stats.plates++;
  if (g.correct) {
    state.stats.hits++;
    xpGain = xpFor(state, p, first) * (contact ? 1.35 : 1) * (run.boss ? 1.6 : 1) * run.mXp;
    xpGain = Math.round(xpGain);
    run.xp[act.skill] += xpGain;
    run.xp[act.skill2] += Math.round(xpGain * 0.34);
    if (!run.boss) {
      const over = packWeight(run.pack) >= packCapacity(state) * 0.98;
      for (const drop of rollLoot(run.rnd, p.act, p.weight, lootScale * run.mLoot)) {
        if (over) break;
        const r = packAdd(state, run.pack, drop.id, drop.qty);
        if (r.added) gained.push({ id: drop.id, qty: r.added });
      }
    }
  } else {
    run.misses++;
  }
  const overloaded = packWeight(run.pack) > packCapacity(state) * 0.85;
  run.threat = Math.max(0, run.threat + threatDelta(state, g.correct, lenScale, overloaded) * (contact ? 1.4 : 1) * run.mThreat);
  if (contact) { run.contacts++; state.stats.contacts++; }
  if (hinted) run.hintsUsed++;
  run.log.push({ id: p.id, obj: p.obj, kind: p.kind, w: p.weight, ok: g.correct, part: g.got / g.parts, hinted: !!hinted, contact, xp: xpGain, loot: gained });
  run.i++;

  if (run.boss) {
    if (run.misses > 1) return endRun(state, run, 'boss-fail');
    if (run.i >= run.queue.length) return endRun(state, run, 'boss-clear');
  } else {
    if (run.threat >= THREAT.overrun) return endRun(state, run, 'overrun');
    if (run.i >= run.queue.length) return endRun(state, run, 'extract');
  }
  return { over: false, correct: g.correct, part: g.got / g.parts, xp: xpGain, loot: gained, threat: run.threat };
}

export function canExtract(run) { return !run.boss && run.i >= 2 && !run.over; }

export function endRun(state, run, how) {
  run.over = true; run.result = how;
  const banked = (how === 'extract' || how === 'early') ? bankPack(state, run.pack) : partialLoss(state, run, how);
  if (how === 'extract' || how === 'early') state.stats.extracts++;
  if (how === 'overrun' || how === 'boss-fail') state.stats.downs++;
  for (const k of Object.keys(run.xp)) state.skills[k] += run.xp[k];
  if (how === 'boss-clear') { state.cleared[run.boss] = true; state.stats.extracts++; addRep(state, 4); }
  state.runCount++;
  const v = verdict(state, run, banked);
  state.verdicts.unshift(v); state.verdicts = state.verdicts.slice(0, 12);
  return { over: true, result: how, verdict: v };
}
function partialLoss(state, run, how) {
  if (run.insured) { run.lost = []; run.saved = true; return bankPack(state, run.pack); }
  const keep = beaconSlots(state);
  const saved = run.pack.slice(0, keep);
  const lost = run.pack.slice(keep);
  let v = 0; for (const s of saved) { state.stash[s.id] = (state.stash[s.id] || 0) + s.qty; v += ITEMS[s.id].v * s.qty; }
  state.stats.lootValue += v;
  run.lost = lost; return v;
}

/* ---------- weighted structural verdict ---------- */
export function verdict(state, run, banked) {
  const byObj = {};
  let wSum = 0, wGot = 0;
  for (const e of run.log) {
    const o = byObj[e.obj] || (byObj[e.obj] = { w: 0, got: 0, n: 0, hit: 0 });
    const w = e.w * (e.contact ? 1.15 : 1);
    const credit = e.part * (e.hinted ? 0.65 : 1);
    o.w += w; o.got += w * credit; o.n++; o.hit += e.ok ? 1 : 0;
    wSum += w; wGot += w * credit;
  }
  const score = wSum ? wGot / wSum : 0;
  const threatPenalty = Math.min(0.12, Math.max(0, (run.threat - 60) / 400));
  const final = Math.max(0, score - threatPenalty);
  const grade = final >= 0.95 ? 'S' : final >= 0.85 ? 'A' : final >= 0.72 ? 'B' : final >= 0.58 ? 'C' : final >= 0.4 ? 'D' : 'F';
  const weakest = Object.entries(byObj).sort((a, b) => (a[1].got / a[1].w) - (b[1].got / b[1].w))[0];
  return {
    t: Date.now(), act: run.act, boss: run.boss, len: run.len, result: run.result,
    plates: run.log.length, hits: run.log.filter(e => e.ok).length,
    contacts: run.contacts, hints: run.hintsUsed, threat: Math.round(run.threat),
    xp: { ...run.xp }, banked: Math.round(banked), lost: (run.lost || []).length,
    kits: (run.kits || []).slice(), insured: !!run.saved, rep: state.rep || 0,
    score: final, grade,
    obj: Object.fromEntries(Object.entries(byObj).map(([k, o]) => [k, { pct: o.got / o.w, n: o.n, hit: o.hit }])),
    weak: weakest ? weakest[0] : null
  };
}

/* ---------- recommendation ---------- */
export function nextStep(state) {
  const h = highestUnlocked(state);
  const unread = codexOfAct(h).find(c => !state.read[c.id]);
  if (unread) return { kind: 'codex', id: unread.id, why: 'Instruction before deployment. Read this entry to unlock its tickets.' };
  if (bossReady(state, h)) return { kind: 'boss', id: 'b' + h, why: 'Act mastery reached. The extraction contract is live.' };
  const seen = actSeen(state, h);
  if (seen < 1) return { kind: 'run', id: h, why: `${Math.round((1 - seen) * platesOfAct(h).length)} ticket(s) in this act have never been attempted. Deploy.` };
  const m = actMastery(state, h);
  if (m < MASTERY_GATE) return { kind: 'run', id: h, why: `Act ${h} mastery ${Math.round(m * 100)}% \u2014 deploy to close the gap to ${Math.round(MASTERY_GATE * 100)}%.` };
  if (campaignComplete(state)) return { kind: 'done', id: null, why: 'Gold master extracted. Free deployment is open in every sector.' };
  return { kind: 'run', id: h, why: 'Deploy and keep the review queue clear.' };
}

/* ---------- save serialization ---------- */
export function serialize(state) { return JSON.stringify(state); }
export function deserialize(txt) {
  const o = JSON.parse(txt);
  if (!o || typeof o !== 'object' || !o.skills) throw new Error('Not a Blueprint Raiders save.');
  const base = newState(o.seed);
  const st = Object.assign(base, o, { v: SAVE_VERSION });
  st.skills = Object.assign({ gun: 0, scav: 0, tech: 0 }, o.skills);
  st.settings = Object.assign(base.settings, o.settings || {});
  st.stats = Object.assign(base.stats, o.stats || {});
  st.kits = Object.assign({}, o.kits || {});
  st.filled = Object.assign({}, o.filled || {});
  st.rep = Math.max(0, Math.min(REP_MAX, o.rep || 0));
  st.repXp = o.repXp || 0;
  for (const k of Object.keys(st.kits)) if (!KIT_BY_ID[k]) delete st.kits[k];
  for (const k of Object.keys(st.stash)) if (!ITEMS[k]) delete st.stash[k];
  for (const k of Object.keys(st.sr)) if (!PLATE_BY_ID[k]) delete st.sr[k];
  for (const k of Object.keys(st.read)) if (!CODEX_BY_ID[k]) delete st.read[k];
  return st;
}
