/* BLUEPRINT RAIDERS — ui.js : rendering only. Tap-only controls, no drag, no keyboard. */
import { optionOrder, shuffled, XP_LVL, THREAT, CODEX_BY_ID } from './engine.js';
import { TERMS, TERM_BY_KEY, TERM_KEYS } from './content.js';

/* ---------- dom helpers ---------- */
export function el(tag, cls, txt) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt !== undefined && txt !== null) n.textContent = txt;
  return n;
}
export function btn(cls, txt, fn) {
  const b = el('button', cls, txt);
  b.type = 'button';
  if (fn) b.addEventListener('click', fn);
  return b;
}
export function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
export function kv(label, value, cls) {
  const w = el('div', 'kv');
  w.append(el('span', 'lbl', label), el('span', 'v ' + (cls || ''), value));
  return w;
}
export function meter(pct, cls, marks) {
  const m = el('div', 'meter ' + (cls || ''));
  const i = el('i');
  i.style.width = Math.max(0, Math.min(100, pct * 100)) + '%';
  m.append(i);
  for (const k of marks || []) { const s = el('span', 'mark'); s.style.left = k + '%'; m.append(s); }
  return m;
}
export function panel(cls) {
  const p = el('div', 'panel ' + (cls || ''));
  for (const r of ['a', 'b', 'c', 'd']) p.append(el('span', 'rivet ' + r));
  return p;
}
export function toast(msg) {
  const t = el('div', 'toast', msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}

/* ---------- tappable glossary terms ---------- */
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TERM_RE = new RegExp('\\b(' + TERM_KEYS.map(esc).join('|') + ')\\b', 'gi');
let termNav = null;
export function setTermNav(fn) { termNav = fn; }

export function termSheet(term) {
  const wrap = el('div', 'sheetwrap');
  const sheet = panel('lit');
  sheet.classList.add('sheet');
  const c = CODEX_BY_ID[term.c];
  sheet.append(el('div', 'lbl', 'PLAIN TERMS \u00b7 TAUGHT IN ACT ' + c.act));
  sheet.append(el('h2', '', term.t));
  sheet.append(el('p', '', term.d));
  const full = btn('btn primary', 'FULL ENTRY \u2014 ' + c.title, () => { wrap.remove(); if (termNav) termNav(term.c); });
  sheet.append(full);
  sheet.append(btn('btn ghost', 'CLOSE', () => wrap.remove()));
  wrap.append(sheet);
  wrap.addEventListener('click', ev => { if (ev && ev.target === wrap) wrap.remove(); });
  document.body.append(wrap);
  return wrap;
}

/* Appends text to a host, turning known jargon into tappable definitions. */
export function annotateInto(host, text, opts) {
  const o = opts || {};
  const max = o.max === undefined ? 4 : o.max;
  const used = new Set();
  let last = 0, hits = 0;
  TERM_RE.lastIndex = 0;
  let m;
  while ((m = TERM_RE.exec(text)) !== null) {
    const term = TERM_BY_KEY[m[0].toLowerCase()];
    if (!term || used.has(term.t) || hits >= max || term.c === o.skip) continue;
    used.add(term.t); hits++;
    if (m.index > last) host.append(document.createTextNode(text.slice(last, m.index)));
    const b = btn('term', m[0], ev => { if (ev && ev.stopPropagation) ev.stopPropagation(); termSheet(term); });
    host.append(b);
    last = m.index + m[0].length;
  }
  if (last < text.length) host.append(document.createTextNode(text.slice(last)));
  return host;
}
export function para(text, opts) { return annotateInto(el('p'), text, opts); }

/* ---------- blueprint node rendering ---------- */
const PIN_CLASS = t => {
  const s = String(t).toLowerCase();
  if (s.includes('exec') || s === 'delegate') return 'exec';
  if (s.includes('bool')) return 'bool';
  if (s.includes('int')) return 'int';
  if (s.includes('float')) return 'float';
  if (s.includes('vector') || s.includes('rotator')) return 'vec';
  if (s.includes('name') || s.includes('string') || s.includes('text')) return 'name';
  if (s.includes('actor') || s.includes('object') || s.includes('pawn') || s.includes('class') || s.includes('component') || s.includes('primitive')) return 'obj';
  return 'struct';
};
const PIN_COLOR = {
  bool: 'var(--pin-bool)', int: 'var(--pin-int)', float: 'var(--pin-float)', vec: 'var(--pin-vec)',
  name: 'var(--pin-name)', obj: 'var(--pin-obj)', struct: 'var(--pin-struct)'
};
export function nodeCard(b) {
  const n = el('div', 'bpnode');
  n.dataset.k = b.cat || 'fn';
  n.append(el('div', 't', b.name));
  const body = el('div', 'b');
  for (const [pname, ptype, dir] of b.pins) {
    const row = el('div', 'pin');
    const dot = el('i');
    const c = PIN_CLASS(ptype);
    if (c === 'exec') dot.className = 'exec'; else dot.style.background = PIN_COLOR[c];
    row.append(dot, el('span', '', pname), el('span', 'ty', (dir ? dir + ' \u00b7 ' : '') + ptype));
    body.append(row);
  }
  if (b.note) { const nt = el('div', '', b.note); nt.style.cssText = 'color:var(--dirt);margin-top:8px;font-size:.66rem;line-height:1.6'; body.append(nt); }
  n.append(body);
  return n;
}
export function graphBlock(b) {
  const w = el('div');
  if (b.title) w.append(el('div', 'lbl', b.title));
  const box = el('div');
  box.style.cssText = 'margin:8px 0';
  for (const [kind, name, detail] of b.rows) {
    const line = el('div', 'gline');
    const rail = el('div', 'rail');
    const dot = el('span', 'dot');
    if (kind === 'event') dot.style.borderColor = '#c33';
    else if (kind === 'pure') dot.style.borderColor = '#4c9';
    else if (kind === 'flow') dot.style.borderColor = 'var(--dirt)';
    rail.append(dot);
    const col = el('div');
    col.append(el('div', 'nm', name));
    if (detail) col.append(el('div', 'dt', detail));
    line.append(rail, col);
    box.append(line);
  }
  w.append(box);
  if (b.note) { const nt = el('small', '', b.note); w.append(nt); }
  return w;
}
export function tableBlock(b) {
  const t = el('table');
  const hr = el('tr');
  for (const c of b.cols) hr.append(el('th', '', c));
  t.append(hr);
  for (const r of b.rows) {
    const tr = el('tr');
    for (const c of r) tr.append(el('td', '', c));
    t.append(tr);
  }
  return t;
}

/* ---------- steppers (the only numeric control in the app) ---------- */
export function stepper(opt) {
  const { label, unit, min, max, step, value, onChange } = opt;
  let v = value;
  const w = el('div', 'stepper');
  const lab = el('span', 'lbl', label);
  const val = el('span', 'val');
  const dec = Math.max(0, (String(step).split('.')[1] || '').length);
  const paint = () => {
    clear(val);
    val.append(document.createTextNode(v.toFixed(dec)));
    if (unit) val.append(el('u', '', unit));
  };
  const move = d => {
    v = Math.min(max, Math.max(min, +(v + d * step).toFixed(6)));
    paint();
    if (onChange) onChange(v);
  };
  paint();
  w.append(btn('', '\u2212', () => move(-1)), lab, val, btn('', '+', () => move(1)));
  w.get = () => v;
  return w;
}

/* ---------- canvas ---------- */
function fit(cv) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = cv.clientWidth || 320, h = cv.clientHeight || 150;
  cv.width = w * dpr; cv.height = h * dpr;
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h };
}
const CSS = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim() || '#888';

/* ---------- sandboxes ---------- */
const SANDBOX = {};

SANDBOX.vector = host => {
  let yaw = 0;
  const cv = el('canvas'), out = el('div', 'out');
  const draw = () => {
    const { c, w, h } = fit(cv);
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.32;
    c.strokeStyle = '#1e2629'; c.beginPath();
    for (let g = -3; g <= 3; g++) { c.moveTo(cx + g * 24, 0); c.lineTo(cx + g * 24, h); c.moveTo(0, cy + g * 20); c.lineTo(w, cy + g * 20); }
    c.stroke();
    c.strokeStyle = '#3a4a4f'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r, cy); c.stroke();
    c.fillStyle = '#5d6c71'; c.font = '10px monospace';
    c.fillText('world +X', cx + r - 26, cy - 6);
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + r * 0.7); c.stroke();
    c.fillText('+Y', cx + 4, cy + r * 0.7);
    const a = yaw * Math.PI / 180;
    const fx = Math.cos(a), fy = Math.sin(a);
    c.strokeStyle = CSS('--amber'); c.lineWidth = 2;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + fx * r, cy + fy * r); c.stroke();
    c.fillStyle = CSS('--amber');
    c.beginPath();
    c.moveTo(cx + fx * 16, cy + fy * 16);
    c.lineTo(cx - fx * 10 - fy * 9, cy - fy * 10 + fx * 9);
    c.lineTo(cx - fx * 10 + fy * 9, cy - fy * 10 - fx * 9);
    c.closePath(); c.fill();
    out.textContent =
      `Actor yaw          ${yaw}\u00b0\n` +
      `Local  forward     (1.00, 0.00, 0.00)\n` +
      `World  forward     (${fx.toFixed(2)}, ${fy.toFixed(2)}, 0.00)\n` +
      `Offset 300 uu ahead \u2192 (${(fx * 300).toFixed(0)}, ${(fy * 300).toFixed(0)})`;
  };
  host.append(cv, stepper({ label: 'Actor Yaw', unit: '\u00b0', min: 0, max: 350, step: 10, value: 0, onChange: v => { yaw = v; draw(); } }), out);
  requestAnimationFrame(draw);
};

SANDBOX.interp = host => {
  let speed = 6, fps = 60;
  const cv = el('canvas'), out = el('div', 'out');
  const draw = () => {
    const { c, w, h } = fit(cv);
    const dt = 1 / fps, alpha = Math.min(1, dt * speed);
    const frames = Math.round(fps * 1.5);
    let v = 0; const pts = [];
    for (let i = 0; i <= frames; i++) { pts.push(v); v = v + (100 - v) * alpha; }
    c.strokeStyle = '#1e2629';
    for (let g = 0; g <= 4; g++) { const y = h - 8 - (h - 20) * g / 4; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = CSS('--dirt'); c.setLineDash([3, 3]);
    c.beginPath(); c.moveTo(0, 12); c.lineTo(w, 12); c.stroke(); c.setLineDash([]);
    c.strokeStyle = CSS('--signal'); c.lineWidth = 2; c.beginPath();
    pts.forEach((p, i) => {
      const x = i / frames * w, y = h - 8 - (h - 20) * (p / 100);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    });
    c.stroke();
    let f90 = pts.findIndex(p => p >= 90); if (f90 < 0) f90 = frames;
    c.fillStyle = CSS('--dirt'); c.font = '10px monospace';
    c.fillText('Target 100', 4, 10);
    c.fillText('1.5 s', w - 30, h - 2);
    out.textContent =
      `alpha per frame    ${alpha.toFixed(3)}   (dt ${dt.toFixed(4)} \u00d7 speed ${speed})\n` +
      `frames to 90%      ${f90}\n` +
      `seconds to 90%     ${(f90 / fps).toFixed(2)} s\n` +
      (speed <= 0 ? 'speed \u2264 0 \u2192 node returns Target immediately' : `after 1 frame      ${(100 * alpha).toFixed(1)}`);
  };
  host.append(cv,
    stepper({ label: 'Interp Speed', unit: '', min: 0, max: 30, step: 1, value: 6, onChange: v => { speed = v; draw(); } }),
    stepper({ label: 'Frame Rate', unit: 'fps', min: 15, max: 144, step: 15, value: 60, onChange: v => { fps = v; draw(); } }),
    out);
  requestAnimationFrame(draw);
};

SANDBOX.tick = host => {
  let ticks = 4;
  const cv = el('canvas'), out = el('div', 'out');
  const draw = () => {
    const { c, w, h } = fit(cv);
    const total = 20, cell = w / total;
    for (let i = 0; i < total; i++) {
      const shot = i % ticks === 0;
      c.fillStyle = shot ? CSS('--amber') : '#1e2629';
      c.fillRect(i * cell + 1, h / 2 - (shot ? 26 : 8), cell - 2, shot ? 52 : 16);
    }
    c.fillStyle = CSS('--dirt'); c.font = '10px monospace';
    c.fillText('0.6 s per cycle \u2014 20 cycles = 12 s', 4, 12);
    const secs = ticks * 0.6;
    out.textContent =
      `cycle length       ${secs.toFixed(1)} s\n` +
      `rounds per minute  ${(60 / secs).toFixed(1)}\n` +
      `timer node         Set Timer by Event, Time = ${secs.toFixed(1)}, Looping false\n` +
      `frames per cycle   ${Math.round(secs * 60)} at 60 fps`;
  };
  host.append(cv, stepper({ label: 'Cycles per shot', unit: '', min: 1, max: 10, step: 1, value: 4, onChange: v => { ticks = v; draw(); } }), out);
  requestAnimationFrame(draw);
};

SANDBOX.ballistics = host => {
  let dist = 8000, speed = 20000, tvel = 600;
  const cv = el('canvas'), out = el('div', 'out');
  const draw = () => {
    const { c, w, h } = fit(cv);
    const t = dist / speed, drop = 0.5 * 980 * t * t, lead = tvel * t;
    c.strokeStyle = '#1e2629'; c.beginPath(); c.moveTo(0, 24); c.lineTo(w, 24); c.stroke();
    c.strokeStyle = CSS('--dirt'); c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(6, 24); c.lineTo(w - 6, 24); c.stroke(); c.setLineDash([]);
    const maxDrop = Math.max(drop, 40);
    c.strokeStyle = CSS('--amber'); c.lineWidth = 2; c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40, x = 6 + f * (w - 12);
      const d = 0.5 * 980 * Math.pow(t * f, 2);
      const y = 24 + (d / maxDrop) * (h - 44);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    c.fillStyle = CSS('--rust');
    c.fillRect(w - 12, 24 + (drop / maxDrop) * (h - 44) - 4, 8, 8);
    c.fillStyle = CSS('--dirt'); c.font = '10px monospace';
    c.fillText('line of sight', 8, 18);
    out.textContent =
      `time of flight     ${t.toFixed(3)} s\n` +
      `bullet drop        ${drop.toFixed(1)} uu  (${(drop / 100).toFixed(2)} m holdover)\n` +
      `lead at ${tvel} uu/s  ${lead.toFixed(0)} uu\n` +
      `hitscan equivalent 0 drop, 0 lead, arrives same frame`;
  };
  host.append(cv,
    stepper({ label: 'Distance', unit: 'uu', min: 1000, max: 20000, step: 1000, value: 8000, onChange: v => { dist = v; draw(); } }),
    stepper({ label: 'Muzzle Speed', unit: 'uu/s', min: 5000, max: 40000, step: 1000, value: 20000, onChange: v => { speed = v; draw(); } }),
    stepper({ label: 'Target Speed', unit: 'uu/s', min: 0, max: 2000, step: 100, value: 600, onChange: v => { tvel = v; draw(); } }),
    out);
  requestAnimationFrame(draw);
};

SANDBOX.xp = host => {
  let lvl = 34;
  const cv = el('canvas'), out = el('div', 'out');
  const draw = () => {
    const { c, w, h } = fit(cv);
    const max = Math.log10(XP_LVL[99]);
    for (let l = 2; l <= 99; l++) {
      const x = (l - 2) / 97 * w;
      const v = Math.log10(Math.max(1, XP_LVL[l])) / max;
      c.fillStyle = l === lvl ? CSS('--amber') : '#243036';
      c.fillRect(x, h - v * (h - 6), Math.max(1, w / 97 - 1), v * (h - 6));
    }
    c.fillStyle = CSS('--dirt'); c.font = '10px monospace';
    c.fillText('log scale \u2014 level 2 to 99', 4, 11);
    const cur = XP_LVL[lvl], prev = XP_LVL[lvl - 1];
    out.textContent =
      `total xp for L${lvl}    ${cur.toLocaleString()}\n` +
      `gap from L${lvl - 1}      ${(cur - prev).toLocaleString()}\n` +
      `share of L99 total   ${(cur / XP_LVL[99] * 100).toFixed(2)}%\n` +
      `L99 total            ${XP_LVL[99].toLocaleString()}`;
  };
  host.append(cv, stepper({ label: 'Level', unit: '', min: 2, max: 99, step: 1, value: 34, onChange: v => { lvl = v; draw(); } }), out);
  requestAnimationFrame(draw);
};

SANDBOX.state = host => {
  const STATES = ['Idle', 'Harvesting', 'Depleted', 'Locked'];
  const RULES = {
    Idle: { Interact: 'Harvesting', 'Use Key': 'Idle', 'Yield Timer': 'Idle', Respawn: 'Idle' },
    Harvesting: { Interact: 'Harvesting', 'Yield Timer': 'Depleted', 'Use Key': 'Harvesting', Respawn: 'Harvesting' },
    Depleted: { Respawn: 'Idle', Interact: 'Depleted', 'Yield Timer': 'Depleted', 'Use Key': 'Depleted' },
    Locked: { 'Use Key': 'Idle', Interact: 'Locked', 'Yield Timer': 'Locked', Respawn: 'Locked' }
  };
  let cur = 'Locked';
  const cv = el('canvas'), out = el('div', 'out'), log = [];
  const draw = () => {
    const { c, w, h } = fit(cv);
    STATES.forEach((s, i) => {
      const x = 8 + (i % 2) * (w / 2), y = 12 + Math.floor(i / 2) * (h / 2 - 4);
      const on = s === cur;
      c.fillStyle = on ? '#241d10' : '#12181a';
      c.strokeStyle = on ? CSS('--amber') : '#2f3a3e';
      c.lineWidth = on ? 2 : 1;
      c.fillRect(x, y, w / 2 - 16, h / 2 - 20);
      c.strokeRect(x, y, w / 2 - 16, h / 2 - 20);
      c.fillStyle = on ? CSS('--amber') : CSS('--dirt');
      c.font = '11px monospace';
      c.fillText(s, x + 10, y + 24);
    });
    out.textContent = `state              ${cur}\n` + (log.length ? log.slice(-3).join('\n') : 'tap an event to attempt a transition');
  };
  const ev = e => {
    const next = RULES[cur][e];
    log.push(next === cur ? `${e.padEnd(14)} rejected in ${cur}` : `${e.padEnd(14)} ${cur} \u2192 ${next}`);
    cur = next; draw();
  };
  const row = el('div', 'grid2');
  for (const e of ['Interact', 'Yield Timer', 'Respawn', 'Use Key']) row.append(btn('btn', e, () => ev(e)));
  host.append(cv, row, out);
  requestAnimationFrame(draw);
};

SANDBOX.heat = host => {
  let heat = 20, decay = 4;
  const hist = [20];
  const cv = el('canvas'), out = el('div', 'out');
  const band = h => h >= THREAT.overrun ? 'OVERRUN' : h >= THREAT.sentinel ? 'SENTINEL' : h >= THREAT.patrol ? 'HUNTING PACK' : 'AMBIENT';
  const draw = () => {
    const { c, w, h } = fit(cv);
    [[THREAT.patrol, '#4a4020'], [THREAT.sentinel, '#4a2a18']].forEach(([v, col]) => {
      c.fillStyle = col; c.fillRect(0, h - h * (v / 100) - 1, w, 1);
    });
    c.strokeStyle = CSS('--rust'); c.lineWidth = 2; c.beginPath();
    hist.slice(-60).forEach((v, i, a) => {
      const x = i / Math.max(1, a.length - 1) * w, y = h - h * (v / 100);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    });
    c.stroke();
    c.fillStyle = CSS('--dirt'); c.font = '10px monospace';
    c.fillText('45 hunting \u2022 78 sentinel', 4, 11);
    out.textContent =
      `heat               ${heat.toFixed(1)}\n` +
      `zone response      ${band(heat)}\n` +
      `decay              ${decay}/s \u2014 ${((heat) / decay).toFixed(1)} s of silence to reach 0\n` +
      `to drop a band     ${heat > THREAT.patrol ? (((heat - THREAT.patrol) / decay).toFixed(1) + ' s') : 'already ambient'}`;
  };
  const add = n => { heat = Math.max(0, Math.min(100, heat + n)); hist.push(heat); draw(); };
  const wait = () => { heat = Math.max(0, heat - decay); hist.push(heat); draw(); };
  const row = el('div', 'grid2');
  row.append(btn('btn', 'Gunfire +6', () => add(6)), btn('btn', 'Drone down +12', () => add(12)),
    btn('btn', 'Vault opened +20', () => add(20)), btn('btn', 'Wait 1 second', wait));
  host.append(cv, row, stepper({ label: 'Decay per second', unit: '', min: 1, max: 12, step: 1, value: 4, onChange: v => { decay = v; draw(); } }), out);
  requestAnimationFrame(draw);
};

SANDBOX.price = host => {
  let base = 200, rep = 40;
  const cv = el('canvas'), out = el('div', 'out');
  const buyR = r => Math.max(1.05, 1.35 - r * 0.005);
  const sellR = r => Math.min(0.95, 0.65 + r * 0.005);
  const draw = () => {
    const { c, w, h } = fit(cv);
    const y = f => h - 6 - (f - 0.6) / 0.85 * (h - 16);
    c.strokeStyle = CSS('--rust'); c.lineWidth = 2; c.beginPath();
    for (let r = 0; r <= 100; r++) { const x = r / 100 * w; r ? c.lineTo(x, y(buyR(r))) : c.moveTo(x, y(buyR(r))); }
    c.stroke();
    c.strokeStyle = CSS('--signal'); c.beginPath();
    for (let r = 0; r <= 100; r++) { const x = r / 100 * w; r ? c.lineTo(x, y(sellR(r))) : c.moveTo(x, y(sellR(r))); }
    c.stroke();
    c.strokeStyle = CSS('--amber'); c.lineWidth = 1;
    c.beginPath(); c.moveTo(rep / 100 * w, 0); c.lineTo(rep / 100 * w, h); c.stroke();
    c.fillStyle = CSS('--dirt'); c.font = '10px monospace';
    c.fillText('buy', 4, 12); c.fillText('sell', 4, h - 4);
    const b = Math.round(base * buyR(rep)), s = Math.round(base * sellR(rep));
    out.textContent =
      `buy price          ${b} scrap${buyR(rep) === 1.05 ? '   (clamped)' : ''}\n` +
      `sell price         ${s} scrap${sellR(rep) === 0.95 ? '   (clamped)' : ''}\n` +
      `spread             ${b - s} scrap\n` +
      `round trip loss    ${((1 - s / b) * 100).toFixed(1)}%`;
  };
  host.append(cv,
    stepper({ label: 'Base Value', unit: '', min: 50, max: 500, step: 25, value: 200, onChange: v => { base = v; draw(); } }),
    stepper({ label: 'Reputation', unit: '', min: 0, max: 100, step: 5, value: 40, onChange: v => { rep = v; draw(); } }),
    out);
  requestAnimationFrame(draw);
};

SANDBOX.budget = host => {
  let count = 300, cost = 0.04, far = 0;
  const cv = el('canvas'), out = el('div', 'out');
  const draw = () => {
    const { c, w, h } = fit(cv);
    const near = Math.round(count * 0.25), rest = count - near;
    const restPerFrame = far <= 0 ? rest : (rest * (1 / far)) / 60;
    const ms = (near + restPerFrame) * cost;
    const budget = 16.67;
    c.fillStyle = '#12181a'; c.fillRect(0, h / 2 - 18, w, 36);
    const f = Math.min(1.6, ms / budget);
    c.fillStyle = ms > budget ? CSS('--rust') : ms > budget * 0.5 ? CSS('--amber') : CSS('--ok');
    c.fillRect(0, h / 2 - 18, Math.min(w, w * f / 1.6), 36);
    c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(w / 1.6, h / 2 - 22); c.lineTo(w / 1.6, h / 2 + 22); c.stroke();
    c.fillStyle = CSS('--bone'); c.font = '11px monospace';
    c.fillText(ms.toFixed(2) + ' ms', 8, h / 2 + 4);
    c.fillStyle = CSS('--dirt'); c.font = '10px monospace';
    c.fillText('16.67 ms budget', w / 1.6 + 6, h / 2 - 26);
    out.textContent =
      `near band (25%)    ${near} actors every frame\n` +
      `far band           ${rest} actors ${far <= 0 ? 'every frame' : 'at ' + far.toFixed(2) + ' s intervals'}\n` +
      `game thread cost   ${ms.toFixed(2)} ms of 16.67\n` +
      `headroom           ${(budget - ms).toFixed(2)} ms${ms > budget ? '   \u2014 OVER BUDGET' : ''}`;
  };
  host.append(cv,
    stepper({ label: 'Actor Count', unit: '', min: 50, max: 800, step: 50, value: 300, onChange: v => { count = v; draw(); } }),
    stepper({ label: 'Cost per Tick', unit: 'ms', min: 0.01, max: 0.2, step: 0.01, value: 0.04, onChange: v => { cost = v; draw(); } }),
    stepper({ label: 'Far Tick Interval', unit: 's', min: 0, max: 1, step: 0.05, value: 0, onChange: v => { far = v; draw(); } }),
    out);
  requestAnimationFrame(draw);
};

export function sandbox(kind) {
  const w = el('div', 'sandbox');
  w.append(el('div', 'hd', 'SANDBOX \u2014 ' + kind.toUpperCase()));
  const host = el('div');
  w.append(host);
  const fn = SANDBOX[kind];
  if (fn) fn(host); else host.append(el('small', '', 'sandbox unavailable'));
  return w;
}

/* ---------- codex reader ---------- */
export function codexBody(entry) {
  const w = el('div');
  for (const b of entry.read) {
    switch (b.t) {
      case 'p': w.append(para(b.v, { skip: entry.id })); break;
      case 'h': w.append(el('h3', '', b.v)); break;
      case 'k': w.append(el('div', 'key', b.v)); break;
      case 'warn': w.append(el('div', 'warnb', b.v)); break;
      case 'f': {
        const f = el('div', 'formula', b.v);
        if (b.note) f.append(el('span', 'note', b.note));
        w.append(f); break;
      }
      case 'n': w.append(nodeCard(b)); break;
      case 'g': w.append(graphBlock(b)); break;
      case 'tb': w.append(tableBlock(b)); break;
      case 'sim': w.append(sandbox(b.kind)); break;
    }
  }
  return w;
}

/* ---------- plate renderers ----------
   Each returns { el, get, ready, reveal }. get() returns a response in engine format. */
export function renderPlate(plate, seed, onChange) {
  const host = el('div');
  let api;
  switch (plate.kind) {
    case 'mcq': api = choicePlate(host, plate, seed, onChange, false); break;
    case 'trace': api = choicePlate(host, plate, seed, onChange, true); break;
    case 'bug': api = bugPlate(host, plate, onChange); break;
    case 'order': api = orderPlate(host, plate, seed, onChange); break;
    case 'match': api = matchPlate(host, plate, seed, onChange); break;
    case 'dial': api = dialPlate(host, plate, onChange); break;
    case 'calc': api = calcPlate(host, plate, onChange); break;
  }
  api.el = host;
  return api;
}

function choicePlate(host, plate, seed, onChange, withGraph) {
  if (withGraph && plate.graph) {
    const g = el('div', 'formula');
    g.textContent = plate.graph.join('\n');
    host.append(g);
  }
  const order = optionOrder(plate, seed);
  let picked = null;
  const nodes = [];
  order.forEach((orig, i) => {
    const b = btn('opt', null, () => {
      picked = orig;
      nodes.forEach(n => n.classList.remove('sel'));
      b.classList.add('sel');
      onChange();
    });
    b.append(el('span', 'ix', String.fromCharCode(65 + i)), el('span', '', plate.opts[orig]));
    nodes.push(b); host.append(b);
  });
  return {
    get: () => picked,
    ready: () => picked !== null,
    reveal: () => order.forEach((orig, i) => {
      if (orig === plate.ans) nodes[i].classList.add('right');
      else if (orig === picked) nodes[i].classList.add('wrong');
      nodes[i].disabled = true;
    })
  };
}

function bugPlate(host, plate, onChange) {
  let picked = null;
  const nodes = [];
  plate.lines.forEach((line, i) => {
    const b = btn('opt mono', null, () => {
      picked = i;
      nodes.forEach(n => n.classList.remove('sel'));
      b.classList.add('sel');
      onChange();
    });
    b.append(el('span', 'ix', String(i + 1)), el('span', '', line));
    nodes.push(b); host.append(b);
  });
  return {
    get: () => picked,
    ready: () => picked !== null,
    reveal: () => nodes.forEach((n, i) => {
      if (i === plate.ans) n.classList.add('right');
      else if (i === picked) n.classList.add('wrong');
      n.disabled = true;
    })
  };
}

function orderPlate(host, plate, seed, onChange) {
  const order = shuffled(plate.steps.map((_, i) => i), seed + '|' + plate.id);
  const chain = [];
  const trayBox = el('div', 'tray'), chainBox = el('div', 'chain');
  host.append(el('div', 'lbl', 'EXECUTION CHAIN'), chainBox, el('div', 'lbl', 'AVAILABLE NODES'), trayBox);
  const paint = () => {
    clear(chainBox); clear(trayBox);
    if (!chain.length) { const e = el('div', 'gline'); e.append(el('div'), el('div', 'dt', 'tap a node below to start the chain')); chainBox.append(e); }
    chain.forEach((idx, pos) => {
      const b = btn('slot', null, () => { chain.splice(pos, 1); paint(); onChange(); });
      b.append(el('span', '', plate.steps[idx]));
      chainBox.append(b);
    });
    for (const idx of order) {
      if (chain.includes(idx)) continue;
      trayBox.append(btn('', plate.steps[idx], () => { chain.push(idx); paint(); onChange(); }));
    }
  };
  paint();
  return {
    get: () => chain.slice(),
    ready: () => chain.length === plate.steps.length,
    reveal: () => {
      clear(chainBox);
      plate.sol.forEach((idx, i) => {
        const b = el('div', 'slot ' + (chain[i] === idx ? 'right' : 'wrong'));
        b.style.borderColor = chain[i] === idx ? 'var(--ok)' : 'var(--bad)';
        b.append(el('span', '', plate.steps[idx]));
        chainBox.append(b);
      });
      clear(trayBox);
    }
  };
}

function matchPlate(host, plate, seed, onChange) {
  const rOrder = shuffled(plate.right.map((_, i) => i), seed + '|m|' + plate.id);
  const bound = plate.left.map(() => null);
  let sel = null;
  const wrap = el('div', 'pair'), L = el('div', 'side'), R = el('div', 'side');
  wrap.append(L, R); host.append(wrap);
  const paint = () => {
    clear(L); clear(R);
    plate.left.forEach((t, i) => {
      const b = btn('', null, () => { sel = sel === i ? null : i; paint(); });
      if (sel === i) b.classList.add('sel');
      if (bound[i] !== null) b.classList.add('done');
      if (bound[i] !== null) b.append(el('span', 'tagn', String(rOrder.indexOf(bound[i]) + 1)));
      b.append(document.createTextNode(t));
      L.append(b);
    });
    rOrder.forEach((orig, i) => {
      const takenBy = bound.indexOf(orig);
      const b = btn('', null, () => {
        if (takenBy >= 0) { bound[takenBy] = null; paint(); onChange(); return; }
        if (sel === null) { toast('Pick a node on the left first'); return; }
        bound[sel] = orig; sel = null; paint(); onChange();
      });
      if (takenBy >= 0) b.classList.add('done');
      b.append(el('span', 'tagn', String(i + 1)), document.createTextNode(plate.right[orig]));
      R.append(b);
    });
  };
  paint();
  return {
    get: () => bound.slice(),
    ready: () => bound.every(v => v !== null),
    reveal: () => {
      clear(L); clear(R);
      plate.left.forEach((t, i) => {
        const ok = bound[i] === plate.sol[i];
        const b = el('button', 'opt ' + (ok ? 'right' : 'wrong'));
        b.append(el('span', '', t + '  \u2192  ' + plate.right[plate.sol[i]]));
        L.append(b);
      });
      wrap.style.gridTemplateColumns = '1fr';
    }
  };
}

function dialPlate(host, plate, onChange) {
  const vals = plate.dials.map(d => d.min);
  plate.dials.forEach((d, i) => {
    const p = panel();
    p.append(stepper({
      label: d.label, unit: d.unit, min: d.min, max: d.max, step: d.step, value: d.min,
      onChange: v => { vals[i] = v; onChange(); }
    }));
    host.append(p);
  });
  return {
    get: () => vals.slice(),
    ready: () => true,
    reveal: () => {
      const t = el('div', 'formula');
      t.textContent = plate.dials.map((d, i) =>
        `${d.label.padEnd(24)} you ${vals[i]}${d.unit}   spec ${d.target}${d.unit}  ${Math.abs(vals[i] - d.target) <= d.tol ? '\u2713' : '\u2717'}`).join('\n');
      host.append(t);
    }
  };
}

function calcPlate(host, plate, onChange) {
  let txt = '';
  const read = el('div', 'readout');
  const paint = () => {
    clear(read);
    read.append(document.createTextNode(txt || '0'));
    if (plate.unit) read.append(el('u', '', plate.unit));
  };
  paint();
  const pad = el('div', 'keypad');
  const push = ch => {
    if (ch === '<') txt = txt.slice(0, -1);
    else if (ch === '.') { if (!txt.includes('.')) txt = (txt || '0') + '.'; }
    else if (txt.length < 9) txt = (txt === '0' ? '' : txt) + ch;
    paint(); onChange();
  };
  for (const ch of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<']) pad.append(btn('', ch === '<' ? '\u232b' : ch, () => push(ch)));
  host.append(read, pad);
  return {
    get: () => (txt === '' ? null : parseFloat(txt)),
    ready: () => txt !== '' && isFinite(parseFloat(txt)),
    reveal: () => {
      const t = el('div', 'formula');
      t.textContent = plate.work;
      host.append(t);
    }
  };
}
