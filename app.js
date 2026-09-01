/* BLUEPRINT RAIDERS — app.js : screens, routing, persistence. */
import { ACTS, CODEX, PLATES, BOSSES, TERMS } from './content.js';
import {
  newState, serialize, deserialize, SKILLS, ITEMS, UPGRADES, upgradeTier, upgradeCost, buyUpgrade,
  upgradeMats, matsText, haveMats, missingMats, KITS, KIT_BY_ID, MAX_KITS, kitCount, craftKit,
  commissions, fillCommission, COMMISSION_EVERY, commissionBlock, barterQuote, barter, buyMaterial,
  sellRate, buyRate, spreadPct, sellValue, buyValue, REP_MAX,
  packSlots, packCapacity, hintsPerRun, levelProgress, CODEX_BY_ID,
  ACT_BY_NUM, BOSS_BY_ID, OBJ_NAME, codexOfAct, platesOfAct, actMastery, actCodexPct, actSeen,
  actUnlocked, highestUnlocked, bossReady, campaignComplete, MASTERY_GATE, RUN_LENGTHS,
  startRun, currentPlate, isContact, submit, canExtract, endRun, packWeight, sellStash,
  nextStep, dueCount, THREAT, SAVE_VERSION
} from './engine.js';
import { el, btn, clear, kv, meter, panel, toast, codexBody, renderPlate, para, setTermNav, termSheet } from './ui.js';

const KEY = 'br_save_v4';
const OLD_KEYS = ['br_save_v3'];
let installPrompt = null, updateReady = false;
let state = null, run = null, nav = { s: 'boot', tab: 'deploy' }, plateApi = null, timer = null, pending = null;

/* ---------- persistence ---------- */
function save() { try { localStorage.setItem(KEY, serialize(state)); } catch (e) { /* private mode */ } }
function load() {
  try {
    let t = localStorage.getItem(KEY);
    if (!t) for (const k of OLD_KEYS) { t = localStorage.getItem(k); if (t) break; }   // migrate, do not wipe
    return t ? deserialize(t) : null;
  } catch (e) { return null; }
}
function applySettings() {
  document.documentElement.dataset.motion = state && state.settings.motion ? '1' : '0';
  document.documentElement.dataset.big = state && state.settings.big ? '1' : '0';
}

/* ---------- shell ---------- */
const app = document.getElementById('app');
function shell(headerEl, viewEl, dockEl) {
  clear(app);
  if (headerEl) app.append(headerEl);
  const sc = el('div', 'scroll');
  sc.append(viewEl);
  app.append(sc);
  if (dockEl) app.append(dockEl);
  sc.scrollTop = 0;
}
function header(title, sub, back) {
  const h = el('header');
  if (back) h.append(btn('iconbtn', '\u2190', back));
  const t = el('div');
  t.append(el('h1', '', title));
  if (sub) t.append(el('div', 'sub', sub));
  h.append(t, el('div', 'spacer'));
  if (nav.s !== 'run') h.append(btn('iconbtn', '\u2699', () => go('settings')));
  return h;
}
function go(s, extra) {
  nav = Object.assign({}, nav, { s }, extra || {});
  if (s === 'shelter' || s === 'boot') nav.verdict = null;
  render();
}

function dock(tabs) {
  const d = el('nav', 'dock');
  for (const [id, glyph, label] of tabs) {
    const b = btn('tab', null, () => { nav.tab = id; nav.s = 'shelter'; render(); });
    b.setAttribute('aria-selected', String(nav.tab === id && nav.s === 'shelter'));
    b.append(el('span', 'g', glyph), el('span', '', label));
    if (id === 'deploy' && dueCount(state)) {
      const bd = el('span', 'badge', String(dueCount(state)));
      b.append(bd);
    }
    d.append(b);
  }
  return d;
}
const SHELTER_TABS = [['deploy', '\u25B2', 'DEPLOY'], ['codex', '\u2338', 'CODEX'], ['stash', '\u25A6', 'STASH'], ['trader', '\u00A4', 'TRADER']];

/* ---------- boot ---------- */
function screenBoot() {
  const v = el('div');
  const p = panel('lit');
  p.append(el('h1', '', 'BLUEPRINT RAIDERS'));
  p.append(el('div', 'sub lbl', 'SYSTEMS ARCHITECT \u2014 SHED-09'));
  p.append(el('p', '', 'A derelict bunker, a broken raider frame, and seven sectors of the wasteland to strip. Everything you repair here is a real Unreal Engine 5 Blueprint system, taught from zero.'));
  p.append(el('p', '', 'Read the codex entry, deploy into the sector, answer the tickets it unlocks, and extract before the zone overruns you. Loot is lost when you go down. Experience never is.'));
  const has = !!(localStorage.getItem(KEY) || OLD_KEYS.some(k => localStorage.getItem(k)));
  v.append(p);
  if (has) {
    v.append(btn('btn primary', 'CONTINUE PROFILE', () => { state = load() || newState(); applySettings(); go('shelter'); }));
    v.append(btn('btn danger', 'ABANDON AND START OVER', () => {
      if (!confirm('Delete the existing profile permanently?')) return;
      localStorage.removeItem(KEY); for (const k of OLD_KEYS) localStorage.removeItem(k);
      state = newState(); save(); applySettings(); go('shelter');
    }));
  } else {
    v.append(btn('btn primary', 'BEGIN \u2014 ACT 1: ASHFALL YARD', () => { state = newState(); save(); applySettings(); go('shelter'); }));
  }
  const p2 = panel();
  p2.append(el('div', 'lbl', 'HOW IT WORKS'));
  const ul = el('ul', 'tight');
  for (const t of [
    'Instruction before challenge \u2014 a ticket cannot appear until you have read the entry that teaches it.',
    'Jargon is underlined wherever it appears. Tap it for a plain-language card, free, without losing your place.',
    'Tickets repeat on a spaced schedule until they stick. Mastery is two clean answers, not one.',
    'Threat rises as you work. Extract early and bank the loot, or push for one more roll.',
    'Clear the act contract to unlock the next sector.'
  ]) ul.append(el('li', '', t));
  p2.append(ul);
  v.append(p2);
  shell(null, v, null);
}

/* ---------- shelter ---------- */
function actProgress(n) {
  const w = panel();
  const a = ACT_BY_NUM[n];
  w.append(el('div', 'lbl', 'ACT ' + n + ' \u2014 ' + a.zone));
  w.append(el('h2', '', a.title));
  w.append(el('p', '', a.brief));
  const cx = actCodexPct(state, n), ms = actMastery(state, n), sn = actSeen(state, n);
  const add = (label, pct, cls) => {
    w.append(kv(label, Math.round(pct * 100) + '%'));
    w.append(meter(pct, cls, cls === 'threat' ? [] : [MASTERY_GATE * 100]));
  };
  add('CODEX READ', cx);
  add('TICKETS ATTEMPTED', sn);
  add('MASTERY', ms);
  const ch = el('div');
  ch.style.marginTop = '10px';
  for (const o of a.objectives) {
    const ps = platesOfAct(n).filter(p => p.obj === o.id);
    const done = ps.filter(p => state.sr[p.id] && state.sr[p.id].hit >= 2).length;
    const c = el('span', 'chip' + (done === ps.length ? ' on' : ''), o.name + ' ' + done + '/' + ps.length);
    ch.append(c);
  }
  w.append(ch);
  return w;
}

function screenDeploy() {
  const v = el('div');
  const hi = highestUnlocked(state);
  const act = nav.act && actUnlocked(state, nav.act) ? nav.act : hi;

  const step = nextStep(state);
  const rec = panel('lit');
  rec.append(el('div', 'lbl', 'SHED-09 RECOMMENDS'));
  rec.append(el('p', '', step.why));
  if (step.kind === 'codex') rec.append(btn('btn primary', 'OPEN \u2014 ' + CODEX_BY_ID[step.id].title, () => go('entry', { entry: step.id })));
  v.append(rec);

  v.append(actProgress(act));

  if (bossReady(state, act)) {
    const b = BOSS_BY_ID['b' + act];
    const p = panel('hot');
    p.append(el('div', 'lbl', 'CONTRACT AVAILABLE'));
    p.append(el('h2', '', b.title));
    p.append(el('p', '', b.intro));
    p.append(el('small', '', 'No codex pulls and no field kits. The contract is the assessment.'));
    p.append(btn('btn danger', 'ACCEPT CONTRACT', () => beginRun(act, 'std', 'b' + act)));
    v.append(p);
  } else if (state.cleared['b' + act]) {
    const p = panel();
    p.append(el('div', 'lbl', 'CONTRACT CLEARED'));
    p.append(el('p', '', BOSS_BY_ID['b' + act].title + ' is signed off. This sector stays open for free deployment.'));
    v.append(p);
  }

  const dp = panel();
  dp.append(el('div', 'lbl', 'DEPLOY \u2014 ' + ACT_BY_NUM[act].zone));
  const unread = codexOfAct(act).filter(c => !state.read[c.id]).length;
  if (unread === codexOfAct(act).length) {
    dp.append(el('p', '', 'No tickets are servable yet. Read a codex entry for this act first.'));
  } else {
    if (unread) dp.append(el('p', '', unread + ' entr' + (unread > 1 ? 'ies' : 'y') + ' in this act still unread \u2014 their tickets will not appear.'));
    nav.kits = (nav.kits || []).filter(id => state.kits[id] > 0);
    if (kitCount(state)) {
      dp.append(el('div', 'lbl', 'FIELD KITS \u2014 ' + nav.kits.length + '/' + MAX_KITS + ' SLOTTED'));
      const kw = el('div');
      for (const k of KITS) {
        const held = state.kits[k.id] || 0;
        if (!held) continue;
        const on = nav.kits.includes(k.id);
        kw.append(btn('chip' + (on ? ' on' : ''), k.name + ' \u00d7' + held, () => {
          if (on) nav.kits = nav.kits.filter(x => x !== k.id);
          else if (nav.kits.length < MAX_KITS) nav.kits.push(k.id);
          else { toast('Two kits per deployment.'); return; }
          render();
        }));
      }
      dp.append(kw);
      if (nav.kits.length) dp.append(el('small', '', nav.kits.map(id => KIT_BY_ID[id].effect).join('  \u00b7  ')));
    } else {
      dp.append(el('small', '', 'No field kits held. The trader\u2019s fabrication bench builds them out of raw salvage.'));
    }
    for (const l of RUN_LENGTHS) {
      const b = btn('btn' + (l.id === 'std' ? ' primary' : ''), null, () => beginRun(act, l.id, null));
      b.append(el('span', '', l.name.toUpperCase()));
      b.append(el('span', 'k', `${l.plates} tickets \u00b7 loot \u00d7${l.loot.toFixed(2)} \u00b7 threat \u00d7${l.threat.toFixed(2)}`));
      dp.append(b);
    }
  }
  v.append(dp);

  const sel = panel();
  sel.append(el('div', 'lbl', 'SECTORS'));
  for (const a of ACTS) {
    const un = actUnlocked(state, a.num);
    const b = btn('btn' + (a.num === act ? ' on' : ''), null, () => { nav.act = a.num; render(); });
    b.disabled = !un;
    b.append(el('span', '', 'ACT ' + a.num + ' \u2014 ' + a.zone));
    b.append(el('span', 'k', un ? a.title + ' \u00b7 mastery ' + Math.round(actMastery(state, a.num) * 100) + '%' : 'Locked \u2014 clear the act ' + (a.num - 1) + ' contract'));
    sel.append(b);
  }
  v.append(sel);
  if (campaignComplete(state)) {
    const p = panel('lit');
    p.append(el('div', 'lbl', 'GOLD MASTER'));
    p.append(el('p', '', 'Every sector is signed off. Free deployment is open everywhere and the review queue keeps running \u2014 the fastest way to hold a curriculum is to keep answering it.'));
    v.append(p);
  }
  shell(header('SHED-09', 'SCRAP ' + state.scrap + ' \u00b7 ACT ' + act), v, dock(SHELTER_TABS));
}

function screenCodex() {
  const v = el('div');
  const seg = el('div', 'seg');
  for (const [id, label] of [['entries', 'ENTRIES'], ['gloss', 'GLOSSARY']]) {
    const b = btn('', label, () => { nav.codexView = id; render(); });
    b.setAttribute('aria-selected', String((nav.codexView || 'entries') === id));
    seg.append(b);
  }
  v.append(seg);
  if ((nav.codexView || 'entries') === 'gloss') return screenGlossary(v);
  for (const a of ACTS) {
    if (!actUnlocked(state, a.num)) continue;
    const p = panel();
    p.append(el('div', 'lbl', 'ACT ' + a.num + ' \u2014 ' + a.title));
    for (const c of codexOfAct(a.num)) {
      const readd = !!state.read[c.id];
      const b = btn('btn' + (readd ? '' : ' primary'), null, () => go('entry', { entry: c.id }));
      b.append(el('span', '', c.title));
      b.append(el('span', 'k', (readd ? '\u2713 read' : 'unread \u2014 locks ' + PLATES.filter(x => x.needs === c.id).length + ' tickets') + ' \u00b7 ' + OBJ_NAME[c.obj]));
      p.append(b);
    }
    v.append(p);
  }
  shell(header('CODEX', 'FIELD MANUAL \u00b7 ' + CODEX.length + ' ENTRIES'), v, dock(SHELTER_TABS));
}

function screenGlossary(v) {
  const byAct = {};
  for (const t of TERMS) { const act = CODEX_BY_ID[t.c].act; (byAct[act] = byAct[act] || []).push(t); }
  const intro = panel();
  intro.append(el('div', 'lbl', 'PLAIN TERMS'));
  intro.append(el('p', '', TERMS.length + ' pieces of jargon, each in one paragraph of plain language. Anywhere a term appears underlined in a briefing or a codex entry, tapping it opens the same card without losing your place.'));
  v.append(intro);
  for (const a of ACTS) {
    const list = byAct[a.num] || [];
    if (!list.length) continue;
    const p = panel();
    p.append(el('div', 'lbl', 'ACT ' + a.num + ' \u2014 ' + a.title));
    for (const t of list) {
      const b = btn('btn', null, () => termSheet(t));
      b.append(el('span', '', t.t));
      b.append(el('span', 'k', t.d.slice(0, 96).trim() + (t.d.length > 96 ? '\u2026' : '')));
      p.append(b);
    }
    v.append(p);
  }
  shell(header('GLOSSARY', TERMS.length + ' TERMS'), v, dock(SHELTER_TABS));
}

function screenEntry() {
  const c = CODEX_BY_ID[nav.entry];
  const v = el('div');
  const p = panel('lit');
  p.append(el('div', 'lbl', 'ACT ' + c.act + ' \u00b7 ' + OBJ_NAME[c.obj]));
  p.append(el('h2', '', c.title));
  v.append(p);
  v.append(codexBody(c));
  const n = PLATES.filter(x => x.needs === c.id).length;
  const mid = run && !run.over;
  const backFn = mid ? () => go('run') : nav.verdict ? () => go('verdict') : () => go('shelter', { tab: 'codex' });
  if (!state.read[c.id]) {
    v.append(btn('btn primary', 'MARK READ \u2014 UNLOCK ' + n + ' TICKETS', () => {
      state.read[c.id] = true; save(); toast(n + ' tickets unlocked');
      if (mid) go('run'); else go('shelter', { tab: 'deploy' });
    }));
  }
  v.append(btn('btn' + (state.read[c.id] ? ' primary' : ' ghost'),
    mid ? 'RESUME DEPLOYMENT' : nav.verdict ? 'BACK TO DEBRIEF' : 'BACK TO CODEX', backFn));
  shell(header(c.title.toUpperCase().slice(0, 22), 'CODEX ENTRY', backFn), v, null);
}

function screenStash() {
  const v = el('div');
  const sp = panel();
  sp.append(el('div', 'lbl', 'SKILLS'));
  for (const s of SKILLS) {
    const pr = levelProgress(state.skills[s.id]);
    sp.append(kv(s.name, 'LV ' + pr.level));
    sp.append(meter(pr.pct));
    const sm = el('small', '', s.blurb + ' \u2014 ' + state.skills[s.id].toLocaleString() + ' xp');
    sp.append(sm);
  }
  v.append(sp);

  const ip = panel();
  ip.append(el('div', 'lbl', 'STASH'));
  const ids = Object.keys(state.stash).filter(k => state.stash[k] > 0)
    .sort((a, b) => ITEMS[b].v * state.stash[b] - ITEMS[a].v * state.stash[a]);
  if (!ids.length) ip.append(el('p', '', 'Empty. Extract with a full pack to bank salvage.'));
  else ip.append(el('small', '', 'Raw salvage is worth more at the workbench, the fabrication bench and the commission board than it is sold. Selling is the last resort, not the default.'));
  let total = 0;
  for (const id of ids) {
    const q = state.stash[id]; total += ITEMS[id].v * q;
    const b = btn('btn', null, () => { const g = sellStash(state, id, q); save(); toast('+' + g + ' scrap'); render(); });
    b.append(el('span', '', ITEMS[id].name + '  \u00d7' + q));
    b.append(el('span', 'k', 'sell for ' + sellValue(state, id, q) + ' scrap \u00b7 ' + ITEMS[id].w + ' kg each \u00b7 base ' + ITEMS[id].v));
    ip.append(b);
  }
  if (ids.length) {
    ip.append(kv('BOOK VALUE', total + ' scrap'));
    ip.append(btn('btn primary', 'SELL EVERYTHING', () => {
      let g = 0; for (const id of ids) g += sellStash(state, id, state.stash[id]);
      save(); toast('+' + g + ' scrap'); render();
    }));
  }
  v.append(ip);

  const st = panel();
  st.append(el('div', 'lbl', 'SERVICE RECORD'));
  const s = state.stats;
  st.append(kv('DEPLOYMENTS', String(state.runCount)));
  st.append(kv('TICKETS ANSWERED', String(s.plates)));
  st.append(kv('ACCURACY', s.plates ? Math.round(s.hits / s.plates * 100) + '%' : '\u2014'));
  st.append(kv('EXTRACTIONS', String(s.extracts)));
  st.append(kv('TIMES DOWNED', String(s.downs)));
  st.append(kv('CONTACTS FOUGHT', String(s.contacts)));
  st.append(kv('SALVAGE BANKED', s.lootValue.toLocaleString() + ' scrap'));
  st.append(kv('REPUTATION', (state.rep || 0) + ' / ' + REP_MAX));
  st.append(kv('COMMISSIONS FILLED', String(s.jobs || 0)));
  st.append(kv('KITS BUILT / USED', (s.crafted || 0) + ' / ' + (s.kitsUsed || 0)));
  st.append(kv('BARTERS', String(s.barters || 0)));
  st.append(kv('REVIEW QUEUE DUE', String(dueCount(state))));
  v.append(st);

  if (state.verdicts.length) {
    const vp = panel();
    vp.append(el('div', 'lbl', 'RECENT DEBRIEFS'));
    for (const d of state.verdicts.slice(0, 6)) {
      const b = el('div', 'kv');
      b.append(el('span', 'lbl', 'ACT ' + d.act + (d.boss ? ' CONTRACT' : '') + ' \u00b7 ' + d.result.toUpperCase()));
      b.append(el('span', 'v', d.grade + ' \u00b7 ' + d.hits + '/' + d.plates));
      vp.append(b);
    }
    v.append(vp);
  }
  shell(header('STASH', 'SCRAP ' + state.scrap), v, dock(SHELTER_TABS));
}

function standingPanel() {
  const p = panel('lit');
  p.append(el('div', 'lbl', 'STANDING WITH THE UNDERMARKET'));
  p.append(meter((state.rep || 0) / REP_MAX));
  p.append(kv('REPUTATION', (state.rep || 0) + ' / ' + REP_MAX));
  p.append(kv('THEY CHARGE', '\u00d7' + buyRate(state).toFixed(3) + ' of base'));
  p.append(kv('THEY PAY', '\u00d7' + sellRate(state).toFixed(3) + ' of base'));
  p.append(kv('SPREAD', Math.round(spreadPct(state) * 100) + '%'));
  p.append(el('small', '', 'Reputation rises with volume sold and with commissions delivered, and it narrows the spread on everything \u2014 selling, buying and bartering alike.'));
  return p;
}

function matLine(need) {
  const w = el('div');
  w.style.margin = '6px 0';
  for (const [id, q] of Object.entries(need || {})) {
    const have = state.stash[id] || 0;
    w.append(el('span', 'chip' + (have >= q ? ' on' : ''), have + '/' + q + ' ' + ITEMS[id].name));
  }
  return w;
}

function screenTrader() {
  const view = nav.shop || 'gear';
  const v = el('div');
  const seg = el('div', 'seg');
  for (const [id, label] of [['gear', 'GEAR'], ['kits', 'KITS'], ['jobs', 'JOBS'], ['swap', 'SWAP']]) {
    const b = btn('', label, () => { nav.shop = id; render(); });
    b.setAttribute('aria-selected', String(view === id));
    seg.append(b);
  }
  v.append(seg, standingPanel());
  if (view === 'gear') shopGear(v);
  else if (view === 'kits') shopKits(v);
  else if (view === 'jobs') shopJobs(v);
  else shopSwap(v);
  shell(header('TRADER', 'SCRAP ' + state.scrap + ' \u00b7 REP ' + (state.rep || 0)), v, dock(SHELTER_TABS));
}

function shopGear(v) {
  const intro = panel();
  intro.append(el('div', 'lbl', 'WORKBENCH'));
  intro.append(el('p', '', 'Permanent frame upgrades. The first tier of anything is scrap only; past that the bench wants raw salvage, so think twice before liquidating a stash.'));
  v.append(intro);
  for (const u of UPGRADES) {
    const t = upgradeTier(state, u.id), c = upgradeCost(state, u.id), need = upgradeMats(state, u.id);
    const w = panel();
    w.append(el('div', 'lbl', u.name + '  \u00b7  TIER ' + t + '/' + u.max));
    w.append(meter(t / u.max));
    w.append(el('p', '', t >= u.max ? 'Maximum tier installed.' : u.desc(t)));
    if (need && Object.keys(need).length) { w.append(el('div', 'lbl', 'MATERIALS')); w.append(matLine(need)); }
    const affordable = c !== null && c <= state.scrap && haveMats(state, need);
    const b = btn('btn' + (affordable ? ' primary' : ''), null, () => {
      const r = buyUpgrade(state, u.id);
      if (!r.ok) { toast(r.why); return; }
      save(); toast(u.name + ' \u2192 tier ' + r.tier); render();
    });
    b.disabled = !affordable;
    b.append(el('span', '', c === null ? 'MAXED' : 'INSTALL \u2014 ' + c + ' SCRAP'));
    if (c !== null && !affordable) {
      const miss = missingMats(state, need).map(m => (m.need - m.have) + '\u00d7 ' + ITEMS[m.id].name);
      if (c > state.scrap) miss.unshift((c - state.scrap) + ' scrap');
      b.append(el('span', 'k', 'short ' + miss.join(', ')));
    }
    w.append(b);
    v.append(w);
  }
  const cur = panel();
  cur.append(el('div', 'lbl', 'CURRENT LOADOUT'));
  cur.append(kv('PACK SLOTS', String(packSlots(state))));
  cur.append(kv('WEIGHT CEILING', packCapacity(state) + ' kg'));
  cur.append(kv('CODEX PULLS / RUN', String(hintsPerRun(state))));
  cur.append(kv('XP MULTIPLIER', '\u00d7' + (1 + upgradeTier(state, 'overclock') * 0.1).toFixed(2)));
  cur.append(kv('SELL RATE', '\u00d7' + sellRate(state).toFixed(3)));
  cur.append(kv('THREAT MULTIPLIER', '\u00d7' + Math.max(0.4, 1 - upgradeTier(state, 'damper') * 0.12).toFixed(2)));
  v.append(cur);
}

function shopKits(v) {
  const intro = panel();
  intro.append(el('div', 'lbl', 'FABRICATION BENCH'));
  intro.append(el('p', '', 'Single-use field kits, built from salvage rather than bought outright. Slot up to ' + MAX_KITS + ' before a deployment; they are consumed whether the run goes well or not, and contracts do not accept them.'));
  intro.append(kv('KITS HELD', String(kitCount(state))));
  v.append(intro);
  for (const k of KITS) {
    const held = state.kits[k.id] || 0;
    const w = panel(held ? 'lit' : '');
    w.append(el('div', 'lbl', k.name + (held ? '  \u00b7  ' + held + ' HELD' : '')));
    w.append(el('p', '', k.effect));
    w.append(matLine(k.mats));
    const affordable = state.scrap >= k.scrap && haveMats(state, k.mats);
    const b = btn('btn' + (affordable ? ' primary' : ''), null, () => {
      const r = craftKit(state, k.id);
      if (!r.ok) { toast(r.why); return; }
      state.stats.crafted++; save(); toast(k.name + ' fabricated'); render();
    });
    b.disabled = !affordable;
    b.append(el('span', '', 'FABRICATE \u2014 ' + k.scrap + ' SCRAP + ' + matsText(k.mats)));
    if (!affordable) {
      const miss = missingMats(state, k.mats).map(m => (m.need - m.have) + '\u00d7 ' + ITEMS[m.id].name);
      if (state.scrap < k.scrap) miss.unshift((k.scrap - state.scrap) + ' scrap');
      b.append(el('span', 'k', 'short ' + miss.join(', ')));
    }
    w.append(b);
    v.append(w);
  }
}

function shopJobs(v) {
  const jobs = commissions(state);
  const left = COMMISSION_EVERY - (state.runCount % COMMISSION_EVERY);
  const intro = panel();
  intro.append(el('div', 'lbl', 'STANDING COMMISSIONS'));
  intro.append(el('p', '', 'The trader wants specific salvage and pays over the odds for it. Delivering raw materials is worth far more than selling them, and it is the fastest way to move reputation.'));
  intro.append(kv('ROTATES IN', left + ' deployment' + (left === 1 ? '' : 's')));
  intro.append(kv('FILLED TO DATE', String(state.stats.jobs || 0)));
  v.append(intro);
  for (const j of jobs) {
    const have = state.stash[j.id] || 0;
    const w = panel(j.done ? '' : have >= j.qty ? 'lit' : '');
    w.append(el('div', 'lbl', j.done ? 'DELIVERED' : 'WANTED'));
    w.append(el('h2', '', j.qty + '\u00d7 ' + ITEMS[j.id].name));
    w.append(meter(Math.min(1, have / j.qty)));
    w.append(kv('IN STASH', have + ' / ' + j.qty));
    w.append(kv('PAYS', j.scrap + ' scrap  +' + j.rep + ' rep'));
    w.append(kv('VS SELLING', sellValue(state, j.id, j.qty) + ' scrap'));
    if (!j.done) {
      const b = btn('btn' + (have >= j.qty ? ' primary' : ''), 'DELIVER', () => {
        const r = fillCommission(state, j.key);
        if (!r.ok) { toast(r.why); return; }
        save(); toast('+' + r.scrap + ' scrap, +' + r.rep + ' rep'); render();
      });
      b.disabled = have < j.qty;
      w.append(b);
    }
    v.append(w);
  }
}

function shopSwap(v) {
  const held = Object.keys(state.stash).filter(k => state.stash[k] > 0);
  const all = Object.keys(ITEMS);
  if (!nav.from || !state.stash[nav.from]) nav.from = held[0] || null;
  if (!nav.to) nav.to = all.find(k => k !== nav.from) || null;
  if (nav.to === nav.from) nav.to = all.find(k => k !== nav.from);
  const intro = panel();
  intro.append(el('div', 'lbl', 'BARTER DESK'));
  intro.append(el('p', '', 'Trade salvage straight across without minting scrap first. The vendor still takes the spread on both halves of the swap, so a poor standing is expensive here \u2014 any remainder comes back as scrap.'));
  v.append(intro);

  if (!held.length) {
    const e = panel();
    e.append(el('p', '', 'Nothing in the stash to trade. Extract with a full pack first.'));
    v.append(e);
  } else {
    const give = panel();
    give.append(el('div', 'lbl', 'GIVE'));
    const gw = el('div');
    for (const id of held) {
      const c = btn('chip' + (nav.from === id ? ' on' : ''), state.stash[id] + '\u00d7 ' + ITEMS[id].name,
        () => { nav.from = id; nav.qty = 1; render(); });
      gw.append(c);
    }
    give.append(gw);
    const maxQ = state.stash[nav.from] || 1;
    // open on a quantity that actually buys something, so the desk is never a dead quote
    const viable = Math.ceil((ITEMS[nav.to].v * buyRate(state)) / (ITEMS[nav.from].v * sellRate(state)));
    if (!nav.qty) nav.qty = Math.min(maxQ, Math.max(1, viable));
    if (nav.qty > maxQ) nav.qty = maxQ;
    give.append(stepperRow('Quantity', nav.qty, 1, maxQ, q => { nav.qty = q; render(); }));
    v.append(give);

    const take = panel();
    take.append(el('div', 'lbl', 'TAKE'));
    const tw = el('div');
    for (const id of all) {
      if (id === nav.from) continue;
      tw.append(btn('chip' + (nav.to === id ? ' sig' : ''), ITEMS[id].name, () => { nav.to = id; render(); }));
    }
    take.append(tw);
    v.append(take);

    const q = barterQuote(state, nav.from, nav.qty, nav.to);
    const quote = panel(q.got >= 1 ? 'lit' : 'hot');
    quote.append(el('div', 'lbl', 'QUOTE'));
    quote.append(kv('THEY CREDIT YOU', q.credit + ' scrap'));
    quote.append(kv('THEY CHARGE PER UNIT', q.unit + ' scrap'));
    quote.append(kv('YOU RECEIVE', q.got + '\u00d7 ' + ITEMS[nav.to].name));
    quote.append(kv('CHANGE', q.change + ' scrap'));
    quote.append(kv('LOST TO SPREAD', Math.round(ITEMS[nav.from].v * nav.qty - q.credit) + ' scrap of book value'));
    const b = btn('btn' + (q.got >= 1 ? ' primary' : ''), 'TRADE', () => {
      const r = barter(state, nav.from, nav.qty, nav.to);
      if (!r.ok) { toast(r.why); return; }
      save(); toast('+' + r.got + '\u00d7 ' + ITEMS[nav.to].name + (r.change ? ', +' + r.change + ' scrap' : '')); nav.qty = 1; render();
    });
    b.disabled = q.got < 1;
    quote.append(b);
    v.append(quote);
  }

  const buy = panel();
  buy.append(el('div', 'lbl', 'BUY RAW SALVAGE'));
  buy.append(el('p', '', 'Scrap back into materials, at the marked-up side of the spread. Useful when a fabrication order is one component short.'));
  for (const id of all) {
    const unit = buyValue(state, id, 1);
    const b = btn('btn' + (state.scrap >= unit ? '' : ''), null, () => {
      const r = buyMaterial(state, id, 1);
      if (!r.ok) { toast(r.why); return; }
      save(); toast('+1 ' + ITEMS[id].name); render();
    });
    b.disabled = state.scrap < unit;
    b.append(el('span', '', 'BUY 1\u00d7 ' + ITEMS[id].name));
    b.append(el('span', 'k', unit + ' scrap \u00b7 sells back for ' + sellValue(state, id, 1) + ' \u00b7 ' + ITEMS[id].w + ' kg'));
    buy.append(b);
  }
  v.append(buy);
}

function stepperRow(label, value, min, max, onChange) {
  const w = el('div', 'stepper');
  const val = el('span', 'val', String(value));
  const move = d => {
    const n = Math.max(min, Math.min(max, value + d));
    if (n !== value) onChange(n);
  };
  w.append(btn('', '\u2212', () => move(-1)), el('span', 'lbl', label), val, btn('', '+', () => move(1)));
  return w;
}

/* ---------- run ---------- */
function beginRun(act, len, boss) {
  const slotted = boss ? [] : (nav.kits || []).slice(0, MAX_KITS);
  run = startRun(state, act, len, boss, slotted);
  if (!run.queue.length) { toast('No servable tickets \u2014 read a codex entry first.'); return; }
  nav.kits = [];
  run.trace = ['> deploy ' + ACT_BY_NUM[act].zone, '> loaded ' + run.queue.length + ' tickets'];
  for (const id of run.kits) run.trace.push('> kit armed: ' + KIT_BY_ID[id].name);
  save();
  run.hinted = false;
  pending = null;
  go('run');
}

function hud() {
  const h = el('div', 'hud');
  const p = currentPlate(run);
  const top = el('div', 'stamp');
  top.append(el('span', '', (run.boss ? 'CONTRACT' : 'SECTOR 0' + run.act) + ' \u00b7 ' + Math.min(run.i + 1, run.queue.length) + '/' + run.queue.length));
  top.append(el('span', '', run.boss ? BOSS_BY_ID[run.boss].title : (isContact(run) ? 'CONTACT' : 'CLEAR')));
  h.append(top);
  const rail = el('div', 'tickrail');
  for (let i = 0; i < 20; i++) {
    const b = el('i');
    if (i < Math.round(20 * (run.i / run.queue.length))) b.classList.add('on');
    if (i === Math.round(20 * (run.i / run.queue.length))) b.classList.add('pulse', 'on');
    rail.append(b);
  }
  h.append(rail);
  h.append(meter(run.threat / 100, 'threat', [THREAT.patrol, THREAT.sentinel]));
  const bot = el('div', 'stamp');
  bot.style.marginTop = '6px';
  bot.append(el('span', '', 'THREAT ' + Math.round(run.threat)));
  bot.append(el('span', '', run.boss ? 'MISSES ' + run.misses + '/2' : 'PACK ' + run.pack.length + '/' + packSlots(state) + ' \u00b7 ' + packWeight(run.pack).toFixed(1) + '/' + packCapacity(state) + ' KG'));
  h.append(bot);
  if (run.boss) {
    const t = meter(run.timeLeft / BOSS_BY_ID[run.boss].seconds, '');
    t.id = 'bosstimer';
    h.append(t);
  }
  void p;
  return h;
}

function screenRun() {
  if (timer) { clearInterval(timer); timer = null; }
  const p = currentPlate(run);
  if (!p) { go('verdict', { verdict: null }); return; }
  const v = el('div');

  const head = panel(isContact(run) ? 'hot' : 'lit');
  head.append(el('div', 'lbl', (run.boss ? 'STAGE ' + (run.i + 1) : 'TICKET ' + p.id.toUpperCase()) + ' \u00b7 ' + OBJ_NAME[p.obj] + ' \u00b7 W' + p.weight));
  head.append(para(p.stem));
  if (isContact(run) && !run.boss) head.append(el('div', 'warnb', 'ARC contact in the lane. Threat gain is amplified until you extract or clear it.'));
  if (state.stats.plates < 3) head.append(el('div', 'key', 'Anything underlined in a briefing opens a plain-terms card. Tap it freely \u2014 term cards are not codex pulls and cost you nothing.'));
  v.append(head);

  plateApi = renderPlate(p, state.seed, () => { updateDock(); });
  v.append(plateApi.el);

  const tr = el('div', 'trace');
  for (const line of run.trace.slice(-5)) {
    const d = el('div', line.startsWith('x') ? 'err' : '');
    d.textContent = line;
    tr.append(d);
  }
  v.append(el('div', 'lbl', 'EXECUTION TRACE'), tr);

  if (run.boss) run.timeLeft = BOSS_BY_ID[run.boss].seconds;
  shell(hud(), v, runDock());

  if (run.boss) {
    timer = setInterval(() => {
      run.timeLeft -= 1;
      const m = app.querySelector('#bosstimer > i');
      if (m) m.style.width = Math.max(0, run.timeLeft / BOSS_BY_ID[run.boss].seconds * 100) + '%';
      if (run.timeLeft <= 0) { clearInterval(timer); timer = null; doSubmit(true); }
    }, 1000);
  }
}

function runDock() {
  const d = el('nav', 'dock');
  d.style.cssText = 'display:block;background:var(--steel);padding:10px 14px calc(10px + env(safe-area-inset-bottom))';
  if (pending) {
    const b = btn('btn primary', pending.over ? 'DEBRIEF' : 'CONTINUE', () => {
      if (pending.over) { const vd = pending.verdict; pending = null; go('verdict', { verdict: vd }); }
      else { pending = null; render(); }
    });
    d.append(b);
    return d;
  }
  const row = el('div', 'row');
  if (!run.boss && !run.hinted && run.hints - run.hintsUsed > 0) {
    row.append(btn('btn', 'CODEX PULL (' + (run.hints - run.hintsUsed) + ')', () => showHint()));
  }
  if (canExtract(run)) {
    row.append(btn('btn danger', 'EXTRACT', () => {
      if (state.settings.confirm && !confirm('Extract now and bank ' + run.pack.length + ' pack slot(s)?')) return;
      const r = endRun(state, run, 'early'); save(); go('verdict', { verdict: r.verdict });
    }));
  }
  if (row.children.length) d.append(row);
  const sub = btn('btn primary', 'SUBMIT', () => doSubmit(false));
  sub.disabled = !(plateApi && plateApi.ready());
  sub.id = 'submitbtn';
  d.append(sub);
  return d;
}
function updateDock() {
  const b = document.getElementById('submitbtn');
  if (b) b.disabled = !(plateApi && plateApi.ready());
}

function showHint() {
  const p = currentPlate(run);
  const c = CODEX_BY_ID[p.needs];
  run.hinted = true;
  const box = panel();
  box.append(el('div', 'lbl', 'CODEX PULL \u2014 ' + c.title));
  for (const b of c.read) {
    if (b.t === 'k') box.append(el('div', 'key', b.v));
    if (b.t === 'f') { const f = el('div', 'formula', b.v); box.append(f); }
  }
  box.append(el('small', '', 'Credit for this ticket is reduced to 65%.'));
  plateApi.el.parentNode.insertBefore(box, plateApi.el);
  const old = app.querySelector('.dock');
  if (old) old.replaceWith(runDock());
}

function doSubmit(timedOut) {
  if (timer) { clearInterval(timer); timer = null; }
  const p = currentPlate(run);
  if (!p) return;
  const resp = timedOut ? null : plateApi.get();
  const res = submit(state, run, resp, run.hinted);
  const entry = run.log[run.log.length - 1];
  run.hinted = false;
  run.trace.push((entry.ok ? '> ' : 'x ') + p.id + ' :: ' + (entry.ok ? 'compile ok  +' + entry.xp + ' xp' : timedOut ? 'timeout \u2014 stage failed' : 'assertion failed'));
  for (const g of entry.loot) run.trace.push('  loot ' + ITEMS[g.id].name + ' \u00d7' + g.qty);
  save();

  plateApi.reveal();
  const fb = panel(entry.ok ? '' : 'hot');
  fb.append(el('div', 'lbl', entry.ok ? 'COMPILE OK' : 'COMPILE FAILED'));
  fb.append(para(p.why));
  if (p.work) { const f = el('div', 'formula', p.work); fb.append(f); }
  fb.append(btn('btn ghost', 'OPEN \u2014 ' + CODEX_BY_ID[p.needs].title, () => { pending = null; go('entry', { entry: p.needs }); }));
  plateApi.el.parentNode.insertBefore(fb, plateApi.el.nextSibling);

  pending = res.over ? { over: true, verdict: res.verdict } : { over: false };
  const old = app.querySelector('.dock');
  if (old) old.replaceWith(runDock());
}

/* ---------- verdict ---------- */
function screenVerdict() {
  const d = nav.verdict || state.verdicts[0];
  const v = el('div');
  const p = panel(d.grade === 'F' ? 'hot' : 'lit');
  p.append(el('div', 'lbl', 'DEBRIEF \u2014 ' + (d.boss ? BOSS_BY_ID[d.boss].title : ACT_BY_NUM[d.act].zone)));
  const g = el('div', 'grade' + (d.grade === 'F' ? ' f' : ''), d.grade);
  p.append(g);
  p.append(el('div', 'center lbl', RESULT_TEXT[d.result] || d.result));
  p.append(meter(d.score, ''));
  p.append(kv('WEIGHTED SCORE', Math.round(d.score * 100) + '%'));
  p.append(kv('TICKETS', d.hits + ' / ' + d.plates));
  p.append(kv('CONTACTS', String(d.contacts)));
  p.append(kv('CODEX PULLS', String(d.hints)));
  p.append(kv('PEAK THREAT', String(d.threat)));
  v.append(p);

  const ob = panel();
  ob.append(el('div', 'lbl', 'BY OBJECTIVE'));
  for (const [oid, o] of Object.entries(d.obj)) {
    const row = el('div', 'bar');
    const left = el('div');
    left.append(el('div', 'n', OBJ_NAME[oid] || oid));
    const m = el('div', 'm'); const i = el('i'); i.style.width = Math.round(o.pct * 100) + '%';
    if (o.pct < 0.5) i.style.background = 'var(--rust)';
    m.append(i); left.append(m);
    row.append(left, el('span', 'v num', Math.round(o.pct * 100) + '%'));
    ob.append(row);
  }
  v.append(ob);

  const xp = panel();
  xp.append(el('div', 'lbl', 'EXPERIENCE'));
  for (const s of SKILLS) {
    if (!d.xp[s.id]) continue;
    const pr = levelProgress(state.skills[s.id]);
    xp.append(kv(s.name, '+' + d.xp[s.id] + ' xp \u00b7 LV ' + pr.level));
    xp.append(meter(pr.pct));
  }
  v.append(xp);

  const lp = panel(d.lost ? 'hot' : '');
  lp.append(el('div', 'lbl', 'SALVAGE'));
  lp.append(kv('BANKED', d.banked + ' scrap of value'));
  if (d.lost) lp.append(kv('LOST IN THE ZONE', d.lost + ' slot(s)'));
  if (d.insured) lp.append(el('div', 'key', 'Insurance Tag burned. The pack came home despite the overrun.'));
  if (d.kits && d.kits.length) lp.append(kv('KITS SPENT', d.kits.map(id => KIT_BY_ID[id].name).join(', ')));
  if (d.rep !== undefined) lp.append(kv('STANDING', d.rep + ' / ' + REP_MAX));
  v.append(lp);

  const step = nextStep(state);
  const np = panel('lit');
  np.append(el('div', 'lbl', 'NEXT'));
  if (d.weak) np.append(el('p', '', 'Weakest objective this run: ' + (OBJ_NAME[d.weak] || d.weak) + '.'));
  np.append(el('p', '', step.why));
  if (step.kind === 'codex') np.append(btn('btn primary', 'READ \u2014 ' + CODEX_BY_ID[step.id].title, () => go('entry', { entry: step.id })));
  else np.append(btn('btn primary', 'RETURN TO SHED-09', () => { run = null; go('shelter', { tab: 'deploy' }); }));
  np.append(btn('btn ghost', 'BACK TO THE BUNKER', () => { run = null; go('shelter', { tab: 'deploy' }); }));
  v.append(np);
  shell(header('DEBRIEF', d.boss ? 'CONTRACT' : 'DEPLOYMENT ' + state.runCount), v, null);
}
const RESULT_TEXT = {
  extract: 'FULL SWEEP \u2014 EXTRACTED',
  early: 'EXTRACTED EARLY \u2014 PACK BANKED',
  overrun: 'ZONE OVERRUN \u2014 PACK LOST',
  'boss-clear': 'CONTRACT SIGNED OFF',
  'boss-fail': 'CONTRACT FAILED'
};

/* ---------- settings ---------- */
function screenSettings() {
  const v = el('div');
  const p = panel();
  p.append(el('div', 'lbl', 'DISPLAY'));
  const tog = (label, key) => {
    const b = btn('btn' + (state.settings[key] ? ' on' : ''), null, () => { state.settings[key] = state.settings[key] ? 0 : 1; save(); applySettings(); render(); });
    b.append(el('span', '', label));
    b.append(el('span', 'k', state.settings[key] ? 'on' : 'off'));
    p.append(b);
  };
  tog('ANIMATION', 'motion');
  tog('LARGER TEXT', 'big');
  tog('CONFIRM EXTRACTION', 'confirm');
  v.append(p);

  const s = panel();
  s.append(el('div', 'lbl', 'PROFILE'));
  s.append(kv('SEED', state.seed));
  s.append(kv('SAVE VERSION', String(SAVE_VERSION)));
  s.append(kv('CODEX READ', Object.keys(state.read).length + ' / ' + CODEX.length));
  s.append(kv('TICKETS TOUCHED', Object.keys(state.sr).length + ' / ' + (PLATES.length + BOSSES.length * 4)));
  s.append(btn('btn', 'COPY SAVE TO CLIPBOARD', async () => {
    try { await navigator.clipboard.writeText(serialize(state)); toast('Save copied'); }
    catch (e) { prompt('Copy this save data:', serialize(state)); }
  }));
  s.append(btn('btn', 'RESTORE FROM CLIPBOARD', async () => {
    let txt = '';
    try { txt = await navigator.clipboard.readText(); } catch (e) { txt = prompt('Paste save data:') || ''; }
    if (!txt) return;
    try { state = deserialize(txt); save(); applySettings(); toast('Profile restored'); go('shelter'); }
    catch (e) { toast('Not a valid save'); }
  }));
  s.append(btn('btn danger', 'WIPE PROFILE', () => {
    if (!confirm('Erase all progress permanently?')) return;
    localStorage.removeItem(KEY); for (const k of OLD_KEYS) localStorage.removeItem(k);
    state = null; nav = { s: 'boot', tab: 'deploy' }; render();
  }));
  v.append(s);

  const ip = panel('lit');
  ip.append(el('div', 'lbl', 'INSTALL'));
  if (standalone()) {
    ip.append(el('p', '', 'Running as an installed app. It launches and plays with the network off.'));
  } else if (installPrompt) {
    ip.append(el('p', '', 'Install it to the home screen and it opens without browser furniture, offline.'));
    ip.append(btn('btn primary', 'INSTALL AS APP', async () => {
      const e = installPrompt; installPrompt = null;
      try { e.prompt(); await e.userChoice; } catch (err) { /* dismissed */ }
      render();
    }));
  } else if (isIOS()) {
    ip.append(el('p', '', 'On iPhone and iPad: tap Share, then Add to Home Screen. iOS does not need a service worker for that \u2014 it works from the single-file build too.'));
  } else {
    ip.append(el('p', '', 'Open the browser menu and choose Install app or Add to Home Screen. Chrome only offers it for pages served over http or https, so the single file opened from disk will not prompt.'));
  }
  ip.append(kv('OFFLINE CACHE', cached() ? 'active' : 'not registered'));
  if (updateReady) ip.append(el('div', 'key', 'A newer build is cached. Close every tab of this app and reopen to apply it.'));
  v.append(ip);

  const a = panel();
  a.append(el('div', 'lbl', 'ABOUT'));
  a.append(el('p', '', 'Blueprint Raiders: Systems Architect teaches Unreal Engine 5 visual scripting through ' + CODEX.length + ' codex entries and ' + (PLATES.length + BOSSES.length * 4) + ' tickets across ' + ACTS.length + ' acts. Offline, no accounts, no network. Progress lives in this browser only \u2014 copy the save before clearing site data.'));
  a.append(el('p', '', 'Engine behaviour described here matches UE 5.x. Verify anything load-bearing against the official documentation before you ship it.'));
  v.append(a);
  shell(header('SETTINGS', 'SHED-09', () => go(run ? 'run' : 'shelter')), v, null);
}

/* ---------- install / offline plumbing ---------- */
function standalone() {
  try {
    if (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) return true;
    return navigator.standalone === true;
  } catch (e) { return false; }
}
function isIOS() {
  try { return /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  catch (e) { return false; }
}
function cached() {
  try { return !!(navigator.serviceWorker && navigator.serviceWorker.controller); } catch (e) { return false; }
}

/* ---------- router ---------- */
function render() {
  if (timer && nav.s !== 'run') { clearInterval(timer); timer = null; }
  applySettings();
  if (!state) return screenBoot();
  switch (nav.s) {
    case 'boot': return screenBoot();
    case 'entry': return screenEntry();
    case 'run': return screenRun();
    case 'verdict': return screenVerdict();
    case 'settings': return screenSettings();
    default:
      if (nav.tab === 'codex') return screenCodex();
      if (nav.tab === 'stash') return screenStash();
      if (nav.tab === 'trader') return screenTrader();
      return screenDeploy();
  }
}

/* ---------- boot ---------- */
setTermNav(cid => {
  if (pending) {
    if (pending.over) { nav.verdict = pending.verdict; run = null; }
    pending = null;
  }
  go('entry', { entry: cid });
});
state = load();
if (state) { nav = { s: 'shelter', tab: 'deploy' }; }
applySettings();
render();
window.addEventListener('pagehide', () => { if (state) save(); });
window.addEventListener('beforeinstallprompt', e => {
  if (e && e.preventDefault) e.preventDefault();
  installPrompt = e;
  if (nav.s === 'settings') render();
});
window.addEventListener('appinstalled', () => { installPrompt = null; toast('Installed to the home screen'); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) {
          updateReady = true;
          toast('Update downloaded \u2014 reopen to apply');
        }
      });
    });
  }).catch(() => {});
}
