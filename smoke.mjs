/* Integration gate: drives the BUILT bundle through a minimal DOM, tapping real
   buttons, until the campaign is complete. Catches anything the pure-logic sim cannot. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ALL_PLATES, CODEX, TERMS } from '../pack/content.js';
import { newState, serialize, optionOrder, shuffled, KITS, UPGRADES } from '../pack/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fails = [];
const fail = m => { fails.push(m); };

/* ============ minimal DOM ============ */
class Node {
  constructor(tag) {
    this.tag = tag; this.children = []; this.parent = null;
    this.className = ''; this.style = { setProperty() {} }; this.dataset = {};
    this.attrs = {}; this.handlers = {}; this.disabled = false; this._id = '';
    this._text = '';
    this.classList = {
      add: (...c) => { this.className = [...new Set(this.className.split(' ').filter(Boolean).concat(c))].join(' '); },
      remove: (...c) => { this.className = this.className.split(' ').filter(x => x && !c.includes(x)).join(' '); },
      contains: c => this.className.split(' ').includes(c),
      toggle: c => this.classList.contains(c) ? this.classList.remove(c) : this.classList.add(c)
    };
    if (tag === 'canvas') {
      this.clientWidth = 320; this.clientHeight = 150; this.width = 320; this.height = 150;
      this.getContext = () => ctx2d();
    }
  }
  get id() { return this._id; }
  set id(v) { this._id = v; }
  get textContent() {
    if (this.tag === '#text') return this._text;
    return this.children.map(c => c.textContent).join('');
  }
  set textContent(v) { this.children = []; this._text = ''; if (this.tag === '#text') this._text = String(v); else this.append(doc.createTextNode(String(v))); }
  append(...ns) { for (const n of ns) { if (n == null) continue; const x = typeof n === 'string' ? doc.createTextNode(n) : n; if (x.parent) x.parent.children.splice(x.parent.children.indexOf(x), 1); x.parent = this; this.children.push(x); } }
  appendChild(n) { this.append(n); return n; }
  removeChild(n) { const i = this.children.indexOf(n); if (i >= 0) { this.children.splice(i, 1); n.parent = null; } return n; }
  remove() { if (this.parent) this.parent.removeChild(this); }
  replaceWith(n) { const p = this.parent; if (!p) return; const i = p.children.indexOf(this); p.children[i] = n; n.parent = p; this.parent = null; }
  insertBefore(n, ref) { const i = ref ? this.children.indexOf(ref) : -1; if (n.parent) n.parent.removeChild(n); n.parent = this; if (i < 0) this.children.push(n); else this.children.splice(i, 0, n); return n; }
  get firstChild() { return this.children[0] || null; }
  get nextSibling() { if (!this.parent) return null; return this.parent.children[this.parent.children.indexOf(this) + 1] || null; }
  get parentNode() { return this.parent; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener(t, fn) { (this.handlers[t] = this.handlers[t] || []).push(fn); }
  click() { if (this.disabled) { fail('driver tapped a disabled control: ' + this.textContent.slice(0, 40)); return; } for (const fn of this.handlers.click || []) fn({ preventDefault() {} }); }
  querySelector(sel) { return qsa(this, sel)[0] || null; }
  querySelectorAll(sel) { return qsa(this, sel); }
}
function ctx2d() {
  return new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : (t[k] = (typeof k === 'string' && /^[a-z]/.test(k) ? () => {} : undefined), typeof t[k] === 'function' ? t[k] : () => {})),
    set: (t, k, v) => { t[k] = v; return true; }
  });
}
function walk(n, out = []) { out.push(n); for (const c of n.children) walk(c, out); return out; }
function simpleMatch(n, sel) {
  if (n.tag === '#text') return false;
  if (sel.startsWith('#')) return n._id === sel.slice(1);
  if (sel.startsWith('.')) return n.classList.contains(sel.slice(1));
  return n.tag === sel;
}
function qsa(rootNode, sel) {
  const parts = sel.trim().split(/\s*>\s*|\s+/).filter(Boolean);
  const last = parts[parts.length - 1];
  return walk(rootNode).filter(n => n !== rootNode && simpleMatch(n, last)).filter(n => {
    let i = parts.length - 2, p = n.parent;
    while (i >= 0 && p) { if (simpleMatch(p, parts[i])) i--; p = p.parent; }
    return i < 0;
  });
}
const doc = {
  createElement: t => new Node(t),
  createTextNode: t => { const n = new Node('#text'); n._text = String(t); return n; },
  documentElement: new Node('html'),
  body: new Node('body'),
  getElementById(id) { return walk(this.documentElement).find(n => n._id === id) || null; },
  querySelector(sel) { return qsa(this.documentElement, sel)[0] || null; }
};
const appRoot = new Node('div');
appRoot.id = 'app';
doc.documentElement.append(doc.body);
doc.body.append(appRoot);
const store = new Map();
globalThis.document = doc;
globalThis.window = globalThis;
globalThis.location = { protocol: 'file:' };
Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async () => {}, readText: async () => '' } }, configurable: true, writable: true });
globalThis.devicePixelRatio = 1;
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '#888888' });
globalThis.localStorage = {
  getItem: k => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k)
};
globalThis.requestAnimationFrame = fn => { fn(0); return 1; };
globalThis.setInterval = () => 0;
globalThis.clearInterval = () => {};
globalThis.setTimeout = () => 0;
globalThis.confirm = () => true;
globalThis.prompt = () => null;
globalThis.addEventListener = () => {};

/* ============ boot the bundle ============ */
const SEED = 'SMOKE-1';
store.set('br_save_v4', serialize(newState(SEED)));
const bundle = readFileSync(join(root, 'build', 'bundle.js'), 'utf8');
try { new Function(bundle)(); } catch (e) { console.log('BUNDLE THREW ON BOOT\n' + e.stack); process.exit(1); }

/* ============ driver ============ */
const STEM = new Map();
for (const p of ALL_PLATES) {
  if (STEM.has(p.stem)) fail('two plates share a stem, the driver cannot tell them apart: ' + p.id);
  STEM.set(p.stem, p);
}
const buttons = () => walk(doc.body).filter(n => n.tag === 'button');
const byText = t => buttons().find(b => b.textContent.includes(t) && !b.disabled);
const pageText = () => appRoot.textContent;
const saveState = () => JSON.parse(store.get('br_save_v4'));

function currentPlate() {
  const txt = pageText();
  for (const [stem, p] of STEM) if (txt.includes(stem)) return p;
  return null;
}
function answer(p) {
  const opts = () => qsa(appRoot, '.opt');
  switch (p.kind) {
    case 'mcq': case 'trace': {
      const display = optionOrder(p, SEED).indexOf(p.ans);
      const list = opts();
      if (list.length !== 4) return fail(p.id + ': expected 4 options, rendered ' + list.length);
      list[display].click(); break;
    }
    case 'bug': {
      const list = opts();
      if (list.length !== p.lines.length) return fail(p.id + ': line count mismatch in the DOM');
      list[p.ans].click(); break;
    }
    case 'order': {
      for (const idx of p.sol) {
        const b = qsa(appRoot, '.tray')[0].children.find(c => c.textContent === p.steps[idx]);
        if (!b) return fail(p.id + ': step not present in the tray \u2014 ' + p.steps[idx]);
        b.click();
      }
      break;
    }
    case 'match': {
      for (let i = 0; i < p.left.length; i++) {
        const sides = qsa(appRoot, '.side');
        const lb = sides[0].children.find(c => c.textContent.includes(p.left[i]));
        if (!lb) return fail(p.id + ': left item missing \u2014 ' + p.left[i]);
        lb.click();
        const rb = qsa(appRoot, '.side')[1].children.find(c => c.textContent.includes(p.right[p.sol[i]]));
        if (!rb) return fail(p.id + ': right item missing \u2014 ' + p.right[p.sol[i]]);
        rb.click();
      }
      break;
    }
    case 'dial': {
      const steppers = qsa(appRoot, '.stepper');
      if (steppers.length !== p.dials.length) return fail(p.id + ': dial count mismatch in the DOM');
      p.dials.forEach((d, i) => {
        const plus = steppers[i].children.filter(c => c.tag === 'button')[1];
        const taps = Math.round((d.target - d.min) / d.step);
        for (let t = 0; t < taps; t++) plus.click();
      });
      break;
    }
    case 'calc': {
      const keys = qsa(appRoot, '.keypad')[0].children;
      for (const ch of String(p.ans)) {
        const k = keys.find(c => c.textContent === ch);
        if (!k) return fail(p.id + ': keypad cannot enter "' + ch + '"');
        k.click();
      }
      break;
    }
  }
}

const seenPlates = new Set();
let iterations = 0, runs = 0;
const MAX_ITER = 8000;
try {
  while (iterations++ < MAX_ITER) {
    const st = saveState();
    if (st.cleared && st.cleared.b7) break;
    const p = currentPlate();
    if (p) {
      seenPlates.add(p.id);
      answer(p);
      const sub = doc.getElementById('submitbtn');
      if (!sub) { fail('submit control missing on ' + p.id); break; }
      if (sub.disabled) { fail('submit stayed disabled after answering ' + p.id + ' (' + p.kind + ')'); break; }
      sub.click();
      const next = byText('DEBRIEF') || byText('CONTINUE');
      if (!next) { fail('no continuation control after submitting ' + p.id); break; }
      if (next.textContent.includes('DEBRIEF')) runs++;
      next.click();
      continue;
    }
    const open = buttons().find(b => b.textContent.startsWith('OPEN \u2014') && !b.disabled);
    const read = byText('MARK READ');
    const contract = byText('ACCEPT CONTRACT');
    const back = byText('BACK TO THE BUNKER');
    const deploy = byText('STANDARD RAID');
    const b = read || back || contract || open || deploy;
    if (!b) { fail('driver stuck \u2014 no known control on screen: ' + pageText().slice(0, 160)); break; }
    b.click();
  }
} catch (e) {
  fail('exception during play: ' + e.message);
  console.log(e.stack.split('\n').slice(0, 6).join('\n'));
}

const finalState = saveState();
if (!(finalState.cleared && finalState.cleared.b7)) fail(`campaign did not complete in ${iterations} interactions`);
const missed = ALL_PLATES.filter(p => !seenPlates.has(p.id));
if (missed.length) fail(`${missed.length} plate(s) never rendered through the UI: ${missed.slice(0, 6).map(p => p.id).join(' ')}`);

/* ---------- every codex entry renders, every sandbox draws ---------- */
let blocks = 0, canvases = 0;
try {
  const home = byText('BACK TO THE BUNKER') || byText('RETURN TO SHED-09');
  if (home) home.click();
  const tab = byText('CODEX');
  if (!tab) throw new Error('codex tab unreachable from the bunker');
  tab.click();
  for (const c of CODEX) {
    const entry = buttons().find(b => b.textContent.includes(c.title));
    if (!entry) { fail('codex entry not listed: ' + c.title); continue; }
    entry.click();
    const n = walk(appRoot).length;
    if (n < 40) fail('codex entry rendered almost nothing: ' + c.id);
    blocks += n;
    canvases += qsa(appRoot, 'canvas').length;
    const bk = byText('BACK TO CODEX');
    if (!bk) { fail('no way back from codex entry ' + c.id); break; }
    bk.click();
  }
} catch (e) { fail('exception rendering codex: ' + e.message); }
let termTaps = 0;
try {
  const gl = byText('GLOSSARY');
  if (!gl) fail('glossary view not reachable from the codex');
  else {
    gl.click();
    const entries = qsa(appRoot, '.btn').filter(b => b.textContent.length > 12);
    if (entries.length < TERMS.length) fail(`glossary lists ${entries.length} of ${TERMS.length} terms`);
    entries[0].click();
    const sheet = qsa(doc.body, '.sheetwrap')[0];
    if (!sheet) fail('glossary entry opened nothing');
    else {
      if (sheet.textContent.length < 140) fail('glossary card rendered without a definition');
      const close = walk(sheet).find(n => n.tag === 'button' && n.textContent === 'CLOSE');
      if (!close) fail('glossary card cannot be dismissed');
      else { close.click(); if (qsa(doc.body, '.sheetwrap').length) fail('closing the card left it on screen'); }
      termTaps++;
    }
  }
} catch (e) { fail('exception in the glossary: ' + e.message); }

const wantCanvas = CODEX.filter(c => c.read.some(b => b.t === 'sim')).length;
if (canvases < wantCanvas) fail(`${wantCanvas} sandboxes authored, ${canvases} canvases drew`);

/* ---------- the trader: gear, kits, commissions, barter ---------- */
const tab = t => { const b = byText(t); if (!b) fail('trader section missing: ' + t); else b.click(); return !!b; };
const enabled = txt => buttons().find(b => b.textContent.includes(txt) && !b.disabled);
let delivered = 0, crafted = 0, bartered = 0, bought = 0;
try {
  const trader = byText('TRADER'); if (!trader) fail('trader tab missing'); else trader.click();

  // commissions: raw salvage delivered straight, before anything is liquidated
  if (tab('JOBS')) {
    const wanted = qsa(appRoot, '.panel').filter(p => p.textContent.includes('IN STASH'));
    if (wanted.length !== 3) fail(`commission board shows ${wanted.length} jobs, expected 3`);
    for (let i = 0; i < 3; i++) {
      const d = enabled('DELIVER');
      if (!d) break;
      const before = saveState();
      d.click();
      const after = saveState();
      if (after.scrap <= before.scrap) fail('delivering a commission paid nothing');
      if ((after.rep || 0) <= (before.rep || 0)) fail('delivering a commission moved no reputation');
      delivered++;
    }
    if (!delivered) fail('no commission could be delivered from a full post-campaign stash');
  }

  // fabrication: kits built out of materials, not bought outright
  if (tab('KITS')) {
    if (!enabled('FABRICATE')) {
      const st = byText('STASH'); if (st) st.click();
      const line = qsa(appRoot, '.btn').find(b => b.textContent.includes('sell for') && !b.disabled);
      if (line) line.click();
      const tr = byText('TRADER'); if (tr) tr.click();
      tab('KITS');
    }
    const f = enabled('FABRICATE');
    if (!f) fail('no field kit was affordable after a full campaign');
    else {
      const before = saveState();
      f.click();
      const after = saveState();
      const held = o => Object.values(o.kits || {}).reduce((a, b) => a + b, 0);
      if (held(after) !== held(before) + 1) fail('fabricating a kit did not add one to the locker');
      if (after.scrap >= before.scrap) fail('fabricating a kit cost no scrap');
      crafted++;
    }
  }

  // barter desk: material for material, plus scrap back into material
  if (tab('SWAP')) {
    if (!pageText().includes('QUOTE')) fail('barter desk rendered no quote');
    let trade = buttons().find(b => b.textContent === 'TRADE' && !b.disabled);
    if (!trade) {   // nudge the quantity up until the desk can fill the order
      const plus = qsa(appRoot, '.stepper')[0];
      const up = plus && plus.children.filter(c => c.tag === 'button')[1];
      for (let i = 0; i < 12 && !trade; i++) {
        if (!up) break;
        up.click();
        trade = buttons().find(b => b.textContent === 'TRADE' && !b.disabled);
      }
    }
    if (!trade) fail('barter desk could not quote a tradeable swap');
    else {
      const before = saveState();
      trade.click();
      const after = saveState();
      const total = o => Object.values(o.stash || {}).reduce((a, b) => a + b, 0);
      if (JSON.stringify(after.stash) === JSON.stringify(before.stash)) fail('bartering changed nothing in the stash');
      if (total(after) === 0 && total(before) > 0) fail('bartering emptied the stash');
      bartered++;
    }
    const buy = enabled('BUY 1');
    if (!buy) fail('raw salvage cannot be bought back with scrap');
    else {
      const before = saveState();
      buy.click();
      const after = saveState();
      if (after.scrap >= before.scrap) fail('buying a material cost no scrap');
      bought++;
    }
  }

  // liquidate the remainder, then a scrap-only upgrade tier
  const stash2 = byText('STASH'); if (!stash2) fail('stash tab missing'); else stash2.click();
  const sell = byText('SELL EVERYTHING');
  if (!sell) fail('nothing bankable after a full campaign \u2014 loot never reached the stash');
  else sell.click();

  const trader2 = byText('TRADER'); if (trader2) trader2.click();
  tab('GEAR');
  const manualPanel = qsa(appRoot, '.panel').find(p => p.textContent.includes('Field Manual'));
  if (!manualPanel) fail('Field Manual upgrade not listed');
  else {
    const buy = manualPanel.children.find(c => c.tag === 'button' && !c.disabled);
    if (!buy) fail('Field Manual could not be installed with a full stash sold');
    else { const before = saveState().scrap; buy.click(); if (saveState().scrap >= before) fail('installing an upgrade did not spend scrap'); }
  }

  // deploy with a kit slotted, tap a term, spend a pull, extract early
  const dep = byText('DEPLOY'); if (!dep) fail('deploy tab missing'); else dep.click();
  const kitNames = KITS.map(k => k.name);
  const slot = qsa(appRoot, '.chip').find(c => kitNames.some(n => c.textContent.includes(n)));
  if (!slot) fail('a fabricated kit is not offered as a deployment slot');
  else slot.click();
  const short = byText('SHORT SWEEP');
  if (!short) fail('short sweep unavailable after the campaign');
  else {
    const kitsBefore = Object.values(saveState().kits || {}).reduce((a, b) => a + b, 0);
    short.click();
    const kitsAfter = Object.values(saveState().kits || {}).reduce((a, b) => a + b, 0);
    if (kitsAfter >= kitsBefore) fail('a slotted kit was not consumed by the deployment');
    if (!pageText().includes('kit armed')) fail('the execution trace never reports the armed kit');
    const t0 = qsa(appRoot, '.term')[0];
    if (!t0) fail('no tappable term on a deployment ticket');
    else {
      t0.click();
      const sheet = qsa(doc.body, '.sheetwrap')[0];
      if (!sheet) fail('tapping a term in a briefing opened nothing');
      else {
        const full = walk(sheet).find(n => n.tag === 'button' && n.textContent.startsWith('FULL ENTRY'));
        if (!full) fail('term card offers no route to the full entry');
        else {
          full.click();
          if (qsa(doc.body, '.sheetwrap').length) fail('term card survived navigation');
          const resume = byText('RESUME DEPLOYMENT');
          if (!resume) fail('no way back into the deployment after reading an entry');
          else { resume.click(); if (!currentPlate()) fail('resuming did not restore the ticket'); else termTaps++; }
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      const p = currentPlate();
      if (!p) { fail('free deployment served no ticket'); break; }
      if (i === 1) { const pull = byText('CODEX PULL'); if (!pull) fail('codex pull missing with Field Manual installed'); else pull.click(); }
      answer(p);
      doc.getElementById('submitbtn').click();
      (byText('DEBRIEF') || byText('CONTINUE')).click();
    }
    const ex = byText('EXTRACT');
    if (!ex) fail('extraction unavailable after two tickets');
    else {
      ex.click();
      if (!pageText().includes('EXTRACTED EARLY')) fail('early extraction did not produce a debrief');
      const home = byText('BACK TO THE BUNKER'); if (home) home.click();
    }
  }

  const gear = walk(appRoot).find(n => n.tag === 'button' && n.textContent === '\u2699');
  if (!gear) fail('settings control missing'); else gear.click();
  if (!pageText().includes('WIPE PROFILE')) fail('settings screen did not render');
} catch (e) {
  fail('exception on the trader screens: ' + e.message);
  console.log(e.stack.split('\n').slice(0, 5).join('\n'));
}

console.log('INTEGRATION GATE');
console.log(`  played ${runs} deployments \u00b7 ${seenPlates.size}/${ALL_PLATES.length} plates rendered and answered \u00b7 ${iterations} interactions`);
console.log(`  codex: ${CODEX.length} entries rendered, ${canvases} sandbox canvases drew, ${blocks} nodes built`);
console.log(`  glossary: ${TERMS.length} terms, ${termTaps}/2 term-card journeys completed`);
console.log(`  campaign end: scrap ${finalState.scrap} \u00b7 skills ${Object.values(finalState.skills).map(x => x.toLocaleString()).join(' / ')}`);
console.log(`  trader: ${delivered} commissions delivered \u00b7 ${crafted} kit fabricated \u00b7 ${bartered} barter \u00b7 ${bought} material bought \u00b7 rep ${saveState().rep}`);
console.log(`  post-sweep: scrap ${saveState().scrap} \u00b7 deployments ${saveState().runCount} \u00b7 extractions ${saveState().stats.extracts}`);
if (fails.length) {
  console.log(`\n  ${fails.length} FAILURE(S):`);
  for (const f of fails.slice(0, 20)) console.log('   x ' + f);
  process.exit(1);
}
console.log('  all integration assertions passed\n');
void shuffled;
