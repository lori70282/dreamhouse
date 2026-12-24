(function () {
'use strict';
const VERSION = '試玩版 0.1';
const { Engine, N } = window.ENGINE, ART = window.ART, $ = (s, r = document) => r.querySelector(s), app = $('#app');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ───── 圖示 ───── */
const I = (b, v = 48) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const ic = {
  undo: I('<path d="M17 9 7 19l10 10"/><path d="M8 19h19a12 12 0 0 1 0 24h-8"/>'), redo: I('<path d="m31 9 10 10-10 10"/><path d="M40 19H21a12 12 0 0 0 0 24h8"/>'),
  home: I('<path d="M6 24 24 8l18 16"/><path d="M11 21v20h26V21"/><path d="M20 41V30h8v11"/>'), done: I('<path fill="#ffc93c" d="m24 5 5.8 12 13.2 1.7-9.7 9.1L36 41l-12-6.6L12 41l2.700-13.200L5 18.700 18.200 17z"/>'),
  big: I('<path fill="#ffc93c" d="M9 22 23 8l17 17-15 15a4 4 0 0 1-5 0L9 28a4 4 0 0 1 0-6z"/><path d="M17 4l10 10"/><path fill="currentColor" d="M42 33s4 5 4 8a4 4 0 0 1-8 0c0-3 4-8 4-8z" stroke-width="2"/><path d="M3 45h26" stroke-width="5" stroke="#ff6b57"/>'),
  small: I('<rect x="6" y="6" width="36" height="36" rx="6"/><path d="M24 6v36M6 24h36"/><rect x="8" y="8" width="14" height="14" rx="3" fill="#ffc93c" stroke="none"/>'),
  brush: I('<path fill="#ffc93c" d="M42 5C34 7 22 19 19 25l5 5c6-3 18-15 18-25z"/><path fill="#ff6b57" d="M18 26c-6 0-8 4-8 8s-3 6-5 6c3 4 17 5 18-6 0-3-2-7-5-8z"/>'),
  eraser: I('<path fill="#ff9ecb" d="M27 8 8 27a4 4 0 0 0 0 6l8 8h8l16-16a4 4 0 0 0 0-6L33 8a4 4 0 0 0-6 0z"/><path d="m17 18 16 16"/><path d="M12 42h30"/>'),
  magic: I('<path d="M24 5c6 5 11 6 17 6 0 16-4 26-17 32C11 37 7 27 7 11c6 0 11-1 17-6z" fill="#8fd694"/><path d="m16 24 6 6 11-12"/>'),
  fit: I('<path d="M6 17V6h11M31 6h11v11M42 31v11H31M17 42H6V31"/>'), trash: I('<path d="M8 13h32M19 13V7h10v6"/><path d="m12 13 2 29h20l2-29"/><path d="M20 21v13M28 21v13"/>'),
  prev: I('<path d="M30 8 14 24l16 16"/>'), next: I('<path d="m18 8 16 16-16 16"/>'), play: I('<path fill="#ffc93c" d="M14 7v34l28-17z"/>'), dice: I('<rect x="7" y="7" width="34" height="34" rx="8" fill="#fffdf6"/><circle cx="17" cy="17" r="2.500" fill="currentColor"/><circle cx="31" cy="17" r="2.500" fill="currentColor"/><circle cx="24" cy="24" r="2.500" fill="currentColor"/><circle cx="17" cy="31" r="2.500" fill="currentColor"/><circle cx="31" cy="31" r="2.500" fill="currentColor"/>'),
  wall: I('<rect x="6" y="12" width="36" height="28" rx="4" fill="#fffdf6"/><path d="m18 12 6-8 6 8"/><path d="m10 36 9-11 7 8 5-5 7 8"/><circle cx="31" cy="21" r="3" fill="#ffc93c"/>'), grown: I('<circle cx="24" cy="15" r="8"/><path d="M8 43c0-10 7-15 16-15s16 5 16 15"/>'), door: I('<path fill="#ffc93c" d="M12 43V8a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v35"/><path d="M6 43h36"/><circle cx="30" cy="25" r="2" fill="currentColor"/>'),
  more: I('<path d="M24 6C13 6 5 14 5 24s8 18 18 18c4 0 5-3 4-6-1-4 2-6 6-6h4c4 0 6-3 6-7C43 13 35 6 24 6z" fill="#fffdf6"/><circle cx="15" cy="22" r="3" fill="#ff6b57" stroke="none"/><circle cx="22" cy="14" r="3" fill="#ffc93c" stroke="none"/><circle cx="32" cy="16" r="3" fill="#7cc6e8" stroke="none"/>'), share: I('<path d="M24 30V6M15 14l9-9 9 9"/><path d="M12 22H8v20h32V22h-4"/>'), close: I('<path d="m11 11 26 26M37 11 11 37"/>')
};
const PAL = [['#e53935', '紅色'], ['#ff8a1f', '橘色'], ['#ffd21f', '黃色'], ['#43b649', '綠色'], ['#2b8fe0', '藍色'], ['#8a4fd0', '紫色'], ['#ff7fb6', '粉紅色'], ['#ffc9a8', '膚色'],
  ['#8a5a34', '咖啡色'], ['#ffe99a', '淡黃色'], ['#b9e08a', '嫩綠色'], ['#8fdcc8', '薄荷綠'], ['#a5dcf7', '天空藍'], ['#c9b5f5', '淡紫色'], ['#ffc8de', '淡粉紅'], ['#ffffff', '白色'],
  ['#9c1c2e', '酒紅色'], ['#e0a100', '金色'], ['#0f7a5a', '深綠色'], ['#0aa5b5', '湖水綠'], ['#23408f', '深藍色'], ['#e0218a', '桃紅色'], ['#9aa0ab', '灰色'], ['#2b2a33', '黑色']];
const BR = [['p', '彩色筆'], ['c', '蠟筆'], ['w', '水彩'], ['r', '彩虹筆']];
const BG = [['紙', null], ['天空', (x, s) => { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#f3fbff'); x.fillStyle = g; x.fillRect(0, 0, s, s); puff(x, s, [[.2, .2, .09], [.75, .14, .07], [.55, .34, .06]]); }],
  ['草地', (x, s) => { x.fillStyle = '#cfeeff'; x.fillRect(0, 0, s, s); puff(x, s, [[.22, .18, .08], [.78, .24, .07]]); hill(x, s, .66, '#bfe59a'); hill(x, s, .78, '#9ed672'); }],
  ['海底', (x, s) => { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#a8e4f2'); g.addColorStop(1, '#5fb9dc'); x.fillStyle = g; x.fillRect(0, 0, s, s); hill(x, s, .84, '#f3dc9e'); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = s * .006; for (const [a, b, r] of [[.15, .3, .03], [.2, .2, .018], [.85, .45, .035], [.8, .32, .02]]) { x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.stroke(); } }],
  ['夜晚', (x, s) => { x.fillStyle = '#34407c'; x.fillRect(0, 0, s, s); x.fillStyle = '#ffe9a6'; for (const [a, b, r] of [[.1, .12, .008], [.3, .22, .006], [.5, .1, .009], [.65, .3, .006], [.9, .4, .008], [.15, .45, .006], [.42, .38, .005]]) { x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.fill(); } x.beginPath(); x.arc(.8 * s, .17 * s, .08 * s, 0, 7); x.fill(); hill(x, s, .82, '#26305f'); }],
  ['房間', (x, s) => { x.fillStyle = '#ffeedd'; x.fillRect(0, 0, s, s); x.fillStyle = '#ffe0c4'; for (let i = 0; i < 8; i++) if (i % 2) x.fillRect(i * s / 8, 0, s / 8, s * .76); x.fillStyle = '#e2b98d'; x.fillRect(0, s * .76, s, s); x.fillStyle = '#cfe9f7'; x.fillRect(s * .1, s * .14, s * .24, s * .26); x.strokeStyle = '#fff'; x.lineWidth = s * .014; x.strokeRect(s * .1, s * .14, s * .24, s * .26); x.beginPath(); x.moveTo(s * .22, s * .14); x.lineTo(s * .22, s * .4); x.moveTo(s * .1, s * .27); x.lineTo(s * .34, s * .27); x.stroke(); }]];
function puff(x, s, l) { x.fillStyle = '#fff'; for (const [a, b, r] of l) for (const [dx, dy, k] of [[-1, .2, .7], [0, 0, 1], [1.1, .15, .75], [.2, .4, .9]]) { x.beginPath(); x.arc((a + dx * r) * s, (b + dy * r) * s, r * k * s, 0, 7); x.fill(); } }
function hill(x, s, y, c) { x.fillStyle = c; x.beginPath(); x.moveTo(0, y * s); x.bezierCurveTo(s * .3, (y - .09) * s, s * .6, (y + .07) * s, s, (y - .03) * s); x.lineTo(s, s); x.lineTo(0, s); x.fill(); }

/* ───── 儲存（IndexedDB，全部留在裝置內） ───── */
const DB = { mem: new Map(), db: null,
  open() { return new Promise(ok => { try { const r = indexedDB.open('caicai', 1); r.onupgradeneeded = () => r.result.createObjectStore('works', { keyPath: 'id' }); r.onsuccess = () => { this.db = r.result; ok(); }; r.onerror = () => ok(); } catch (e) { ok(); } }); },
  tx(m, f) { return new Promise((ok, no) => { const t = this.db.transaction('works', m), q = f(t.objectStore('works')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); },
  async get(id) { if (this.db) return this.tx('readonly', s => s.get(id)); return this.mem.get(id); }, async put(o) { if (this.db) { try { await this.tx('readwrite', s => s.put(o)); return true; } catch (e) { toast('空間不足，請到家長區刪除舊作品'); return false; } } this.mem.set(o.id, o); return true; },
  async del(id) { if (this.db) return this.tx('readwrite', s => s.delete(id)); this.mem.delete(id); }, async all() { const a = this.db ? await this.tx('readonly', s => s.getAll()) : [...this.mem.values()]; return a.sort((x, y) => y.t - x.t); } };
const set = Object.assign({ age: 1, rest: 20, voice: true, left: false, brush: 'p', w: 44, ew: 60, magic: true, col: 0 }, (() => { try { return JSON.parse(localStorage.caicai || '{}'); } catch (e) { return {}; } })());
const keep = () => { try { localStorage.caicai = JSON.stringify(set); } catch (e) { } };

/* ───── 聲音 ───── */
let ac = null; const note = (f, d = .1, t = 0, type = 'sine', g = .13) => { if (!set.voice) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), v = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); v.gain.setValueAtTime(g, s); v.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(v).connect(ac.destination); o.start(s); o.stop(s + d); } catch (e) { } };
const pop = () => { note(520, .09); note(780, .09, .05); }, tick = () => note(640, .05, 0, 'triangle', .08), tada = () => [523, 659, 784, 1047].forEach((f, i) => note(f, .28, i * .11, 'triangle', .14));
const say = t => { if (!set.voice || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; u.rate = .95; u.pitch = 1.15; speechSynthesis.speak(u); } catch (e) { } };
const btn = (cls, html, label, fn, voice) => { const b = el('button', 'b ' + cls, html); b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', e => { tick(); if (voice !== false) say(voice || label); fn(e, b); }); return b; };
function hold(b, ms, fn, hint) { let t = 0, raf; const stop = () => { if (!t) return; const q = performance.now() - t; t = 0; cancelAnimationFrame(raf); b.style.setProperty('--h', 0); if (q < ms && hint) hint(); }; b.classList.add('hold'); b.addEventListener('pointerdown', e => { e.preventDefault(); t = performance.now(); const f = () => { if (!t) return; const q = (performance.now() - t) / ms; b.style.setProperty('--h', Math.min(1, q)); if (q >= 1) { t = 0; b.style.setProperty('--h', 0); fn(); } else raf = requestAnimationFrame(f); }; f(); }); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(k, stop); }
let tt; function toast(t) { let e = $('.toast'); if (!e) { e = el('div', 'toast'); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); say(t); }
const sheet = (cls, kids) => { const o = el('div', 'veil ' + cls), c = el('div', 'card'); c.append(...kids); o.append(c); document.body.append(o); o.shut = () => o.remove(); return o; };

/* ───── 圖片小工具 ───── */
const picCanvas = (id, size, mode, map) => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); if (mode === 'line') { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, size, size); } ART.draw(x, ART.build(id), size, mode, map); return c; };
const COVER = { princess: 0, animal: 5, sea: 1, dino: 0, fairy: 0, sweet: 1, garden: 0, car: 0, space: 0, party: 2, life: 8, mandala: 6 };
const CMAP = { fairy: { body: '#fff', mane: '#b79af0', horn: '#ffc93c', hoof: '#ff9ecb' }, space: { body: '#fff', nose: '#ff6b57', fin: '#ff6b57', base: '#7cc6e8' }, dino: { body: '#8fd694', belly: '#fff3c4' }, sweet: { cone: '#e8b06a', drip: '#ffc4de', scoopA: '#ffe99a', scoopB: '#b9e08a', scoopC: '#ff9ecb' }, car: { body: '#ff6b57', roof: '#ff9d8f' }, party: { box: '#7cc6e8', lid: '#5fb0dc', ribbon: '#ff6b8b', bow: '#ff6b8b', knot: '#ffc93c' }, garden: { spot: '#ffd166', spot2: '#ff9ecb', body: '#8a5a3c', head: '#ffd9bd' }, animal: { fur: '#ff9a52' } };
const show = (name, ...n) => { app.className = 's-' + name; app.replaceChildren(...n); window.scrollTo(0, 0); };
const today = () => { const d = new Date(); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };

/* ───── 首頁 ───── */
async function home() {
  await leave(); const h = el('div', 'home');
  const title = el('h1', 'title'); '彩彩畫畫屋'.split('').forEach(c => title.append(el('span', '', c)));
  const ages = el('div', 'ages'); const FACE = [['animal.2.1', { fur: '#fff', belly: '#ffe3ea' }], ['animal.0.1', { fur: '#ffcf7a' }], ['animal.5.1', { fur: '#ff9a52' }]];
  ART.ages.forEach((a, i) => { const b = btn('age' + (set.age === a.id ? ' on' : ''), '', a.name, () => { set.age = a.id; keep(); ages.querySelectorAll('.age').forEach((q, j) => q.classList.toggle('on', j === i)); }, a.name.replace('–', '到')); const w = el('span', 'pt'); w.append(picCanvas(FACE[i][0], 260, 'color', FACE[i][1])); b.append(w, el('span', 'nm', a.name)); ages.append(b); });
  const doors = el('div', 'doors');
  const d1 = btn('door d1', '<span class="nm">上色樂園</span>', '上色樂園', themes); d1.prepend(picCanvas('princess.0.1', 520, 'color'));
  const d2 = btn('door d2', '<span class="nm">自由畫</span>', '自由畫', () => openFree()); const fc = document.createElement('canvas'); fc.width = fc.height = 520; scribble(fc.getContext('2d'), 520); d2.prepend(fc);
  const d3 = btn('door d3', ic.wall + '<span class="nm">作品牆</span>', '作品牆', wall);
  doors.append(d1, d2, d3);
  const foot = el('div', 'foot'); const g = btn('mini', ic.grown + '<span>家長區</span>', '家長區', () => { }, false); hold(g, 2000, gate, () => toast('家長請長按兩秒')); const x = btn('mini', ic.door + '<span>離開</span>', '離開', bye, false); foot.append(g, x);
  h.append(title, ages, doors, foot); show('home', h);
}
function scribble(x, s) { const k = s / 520; x.scale(k, k); x.lineCap = x.lineJoin = 'round'; const L = (c, w, d) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(new Path2D(d)); }; const cs = ['#e53935', '#ff8a1f', '#ffd21f', '#43b649', '#2b8fe0', '#8a4fd0']; cs.forEach((c, i) => L(c, 22, `M${70 + i * 22} 330A${190 - i * 22} ${190 - i * 22} 0 0 1 ${450 - i * 22} 330`)); L('#43b649', 24, 'M40 420Q90 380 130 425T220 420T310 425T400 420T490 425'); L('#ff7fb6', 16, 'M260 395C220 350 170 390 260 460C350 390 300 350 260 395Z'); L('#ffd21f', 14, 'M430 90a34 34 0 1 0 .1 0M430 40V24M480 125h18M392 86l-14-12M468 86l14-12'); }
function bye() { const c = [el('div', 'big', ic.door), el('h2', '', '要離開嗎？'), el('p', '', '從螢幕最下面往上滑，<br>或按 iPad 的 Home 鍵。<br>畫好的圖都存好了。')]; const o = sheet('bye', c); o.firstChild.append(btn('wide go', '繼續畫', '繼續畫', () => o.shut())); say('要離開的話，從最下面往上滑'); }

/* ───── 主題與圖庫 ───── */
const bar = (back, text, ...right) => { const b = el('header', 'bar'); b.append(back, el('h2', '', text), el('span', 'sp'), ...right); return b; };
const homeBtn = () => btn('sq', ic.home, '回首頁', home);
function themes() {
  const g = el('div', 'themes'); ART.themes.forEach(t => { const b = btn('theme', '', t.name, () => gallery(t, 0)); b.append(picCanvas(`${t.id}.${COVER[t.id]}.1`, 300, 'color', CMAP[t.id]), el('span', 'nm', t.name)); g.append(b); });
  show('themes', bar(homeBtn(), '選一個主題', btn('sq', ic.dice, '幫我選一張', surprise)), g);
}
function surprise() { const t = ART.themes[Math.random() * ART.themes.length | 0]; openPic(`${t.id}.${Math.random() * t.list.length | 0}.${set.age}`); }
async function gallery(t, page) {
  const works = new Map((await DB.all()).map(w => [w.id, w])); let ids = t.list.map((_, i) => `${t.id}.${i}.${set.age}`); const half = ids.filter(i => works.has(i) && !works.get(i).done); ids = [...half, ...ids.filter(i => !half.includes(i))]; const per = 6, pages = Math.ceil(ids.length / per);
  const g = el('div', 'pics'); ids.slice(page * per, page * per + per).forEach(id => { const w = works.get(id), n = ART.build(id).name, b = btn('pic', '', n, () => openPic(id)); if (w && w.thumb) { const im = new Image(); im.src = w.thumb; im.alt = ''; b.append(im); } else b.append(picCanvas(id, 420, 'line')); b.append(el('span', 'nm', n)); if (w) b.append(el('span', 'badge', w.done ? ic.done : ic.brush)); g.append(b); });
  const nav = el('div', 'nav'); const p = btn('sq', ic.prev, '上一頁', () => gallery(t, page - 1)), q = btn('sq', ic.next, '下一頁', () => gallery(t, page + 1)); p.disabled = page === 0; q.disabled = page >= pages - 1; const dots = el('div', 'dots'); for (let i = 0; i < pages; i++) dots.append(el('i', i === page ? 'on' : '')); nav.append(p, dots, q);
  const back = btn('sq', ic.prev, '回主題', themes); show('gallery', bar(homeBtn(), t.name + '・' + ART.ages[set.age - 1].name, back), g, nav);
}

/* ───── 畫畫 ───── */
let eng = null, W = null, ui = null, dirty = false, saveT = 0, view = { z: 1, x: 0, y: 0 }, busy = false, replaying = false;
const wall0 = () => ({ ops: [], pos: 0, cp: 0, blob: null, thumb: null, done: false });
function buildDraw() {
  const s = el('div', 'draw'); const top = el('div', 'top'); ui = {};
  ui.undo = btn('tb undo', ic.undo + '<span>上一步</span>', '上一步', () => { if (!eng.cur && eng.undo()) changed(); }, false); ui.redo = btn('tb', ic.redo, '下一步', () => { if (!eng.cur && eng.redo()) changed(); }, false);
  ui.fit = btn('tb fit', ic.fit, '看全圖', () => fit(true)); ui.trash = btn('tb', ic.trash, '全部清除', () => { }, false); hold(ui.trash, 2000, () => { if (eng.pos) { const op = { t: 'x' }; eng.apply(op); eng.push(op); changed(); note(200, .3, 0, 'sawtooth', .06); toast('清空了，按上一步可以救回來'); } }, () => toast('長按兩秒才會清空'));
  top.append(ui.undo, ui.redo, el('span', 'sp'), ui.fit, ui.trash, btn('tb', ic.home, '回首頁', home), btn('tb ok', ic.done, '畫好了', finish));
  const tools = el('div', 'tools'); ui.tool = {}; const T = (k, i, n) => { const b = btn('tl', i + `<span>${n}</span>`, n, () => pick(k)); ui.tool[k] = b; tools.append(b); };
  T('big', ic.big, '大範圍'); T('small', ic.small, '局部'); T('brush', ic.brush, '筆刷'); T('eraser', ic.eraser, '橡皮擦');
  ui.magic = btn('tl tog', ic.magic + '<span>不出線</span>', '不出線', () => { set.magic = !set.magic; keep(); paint(); say(set.magic ? '不出線，打開' : '不出線，關掉'); }, false); tools.append(ui.magic);
  ui.size = el('div', 'size'); ui.prev = el('i', 'pv'); const pvw = el('div', 'pvw'); pvw.append(ui.prev); ui.range = el('input'); ui.range.type = 'range'; ui.range.min = 0; ui.range.max = 100; ui.range.setAttribute('aria-label', '粗細'); ui.range.addEventListener('input', () => { const w = Math.round(2 * Math.pow(60, ui.range.value / 100)); if (ui.k === 'eraser') set.ew = w; else set.w = w; if (ui.k !== 'brush' && ui.k !== 'eraser') pick('brush', true); paint(); ring(); }); ui.range.addEventListener('change', () => { keep(); ui.ring.classList.remove('on'); }); ui.size.append(pvw, ui.range); tools.append(ui.size);
  ui.stage = el('div', 'stage'); ui.paper = el('div', 'paper'); ui.bg = el('canvas', 'lay'); ui.bg.width = ui.bg.height = 960; ui.paper.append(ui.bg); eng = new Engine(ui.paper, Math.min(screen.width, screen.height) >= 700 ? 1920 : 1440); ui.ring = el('i', 'ring'); ui.stage.append(ui.paper, ui.ring); ui.load = el('div', 'load', '準備畫紙…'); ui.stage.append(ui.load);
  ui.pal = el('div', 'pal'); ui.sub = el('div', 'sub'); s.append(top, tools, ui.stage, ui.pal, ui.sub); ui.root = s; input(ui.stage); return s;
}
function palette() { const pg = ui.pg = set.col / 8 | 0; ui.pal.replaceChildren(...PAL.slice(pg * 8, pg * 8 + 8).map(([c, n], i) => { const b = btn('cr' + (pg * 8 + i === set.col ? ' on' : ''), '<i></i>', n, () => { set.col = pg * 8 + i; keep(); if (ui.k === 'eraser') pick('brush', true); ui.pal.querySelectorAll('.cr').forEach((q, j) => q.classList.toggle('on', j === i)); paint(); }); b.style.setProperty('--c', c); return b; }), (() => { const b = btn('mo', ic.more, '換一盒顏色', () => { set.col = ((pg + 1) % 3) * 8 + set.col % 8; keep(); palette(); paint(); }); return b; })()); }
function pick(k, quiet) { ui.k = k; paint(); ui.sub.classList.remove('on'); if (quiet) return; const kids = k === 'brush' ? BR.map(([b, n]) => { const q = btn('sb' + (set.brush === b ? ' on' : ''), `<canvas width="120" height="60"></canvas><span>${n}</span>`, n, () => { set.brush = b; keep(); ui.sub.classList.remove('on'); paint(); }); demo(q.firstChild, b); return q; }) : null; if (kids) { ui.sub.replaceChildren(...kids); const r = ui.tool.brush.getBoundingClientRect(); ui.sub.classList.add('on'); const s = ui.sub.getBoundingClientRect(), side = r.height && innerWidth > innerHeight; ui.sub.style.left = Math.max(8, Math.min(innerWidth - s.width - 8, side ? (set.left ? r.left - s.width - 10 : r.right + 10) : r.left + r.width / 2 - s.width / 2)) + 'px'; ui.sub.style.top = Math.max(8, Math.min(innerHeight - s.height - 8, side ? r.top : r.top - s.height - 10)) + 'px'; } }
function demo(c, b) { const x = c.getContext('2d'); x.lineCap = 'round'; x.lineWidth = b === 'w' ? 26 : 18; for (let i = 0; i < 40; i++) { const X = 16 + i * 2.2, y = t => 30 + Math.sin(t / 14) * 13; x.globalAlpha = 1; x.strokeStyle = b === 'r' ? `hsl(${i * 9} 95% 62%)` : PAL[set.col][0] === '#ffffff' ? '#bbb' : PAL[set.col][0]; x.beginPath(); x.moveTo(X, y(X)); x.lineTo(X + 2.6, y(X + 2.6)); x.stroke(); } if (b === 'w') { x.globalCompositeOperation = 'destination-in'; x.globalAlpha = .45; x.fillRect(0, 0, 120, 60); } if (b === 'c') { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; for (let i = 0; i < 500; i++) x.fillRect((i * 47) % 120, (i * 29) % 60, 2, 2); } }
function paint() { const free = W && W.free; for (const k in ui.tool) ui.tool[k].classList.toggle('on', ui.k === k); ui.tool.small.hidden = free; ui.magic.hidden = free; ui.tool.big.lastChild.textContent = free ? '倒顏色' : '大範圍'; ui.magic.classList.toggle('on', set.magic); const w = ui.k === 'eraser' ? set.ew : set.w; ui.range.value = Math.log(w / 2) / Math.log(60) * 100; const d = Math.max(4, w / 120 * 40); ui.prev.style.width = ui.prev.style.height = d + 'px'; ui.prev.style.background = ui.k === 'eraser' ? '#fff' : PAL[set.col][0]; ui.undo.disabled = !eng.pos; ui.redo.disabled = eng.pos >= eng.ops.length; ui.root.style.setProperty('--now', PAL[set.col][0]); }
function ring() { const r = ui.paper.getBoundingClientRect(), w = (ui.k === 'eraser' ? set.ew : set.w) * r.width / N; ui.ring.style.width = ui.ring.style.height = w + 'px'; ui.ring.style.background = ui.k === 'eraser' ? '#fff' : PAL[set.col][0]; ui.ring.classList.add('on'); }
function changed() { dirty = true; paint(); clearTimeout(saveT); saveT = setTimeout(() => save(), 700); }

/* 視窗：縮放與移動 */
function layout() { if (!ui || !ui.root.isConnected) return; const r = ui.stage.getBoundingClientRect(), p = Math.min(r.width, r.height) > 420 ? 12 : 5; ui.S = Math.max(120, Math.min(r.width, r.height) - p * 2); ui.sw = r.width; ui.sh = r.height; ui.paper.style.width = ui.paper.style.height = ui.S + 'px'; place(); }
function place() { const S = ui.S * view.z, mx = Math.max(0, (S - ui.sw) / 2 + 30), my = Math.max(0, (S - ui.sh) / 2 + 30); view.x = Math.max(-mx, Math.min(mx, view.z === 1 ? 0 : view.x)); view.y = Math.max(-my, Math.min(my, view.z === 1 ? 0 : view.y)); ui.paper.style.transform = `translate(${(ui.sw - ui.S) / 2 + view.x}px,${(ui.sh - ui.S) / 2 + view.y}px) scale(${view.z})`; ui.fit.classList.toggle('on', view.z > 1.02); }
function fit(anim) { view = { z: 1, x: 0, y: 0 }; if (anim) { ui.paper.classList.add('ease'); setTimeout(() => ui.paper.classList.remove('ease'), 260); } place(); }

/* 手指與觸控筆 */
function input(st) {
  const pts = new Map(); let mode = null, start = 0, moved = 0, pinch = null, pen = 0, sx = 0, sy = 0, rect = null, lastFill = 0; const at = e => [Math.round((e.clientX - rect.left) / rect.width * N), Math.round((e.clientY - rect.top) / rect.height * N)];
  const inside = (x, y) => x >= -40 && y >= -40 && x <= N + 40 && y <= N + 40;
  st.addEventListener('pointerdown', e => {
    if (busy || replaying || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); ui.sub.classList.remove('on'); if (e.pointerType === 'pen') pen = Date.now(); else if (e.pointerType === 'touch' && Date.now() - pen < 4000 && !pts.size) return; // 用筆時忽略手掌
    try { st.setPointerCapture(e.pointerId); } catch (q) { } pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { rect = ui.paper.getBoundingClientRect(); start = Date.now(); moved = 0; sx = e.clientX; sy = e.clientY; const [x, y] = at(e); if (!inside(x, y)) { mode = null; return; } if (ui.k === 'brush' || ui.k === 'eraser') { mode = 'draw'; const er = ui.k === 'eraser'; eng.begin({ t: 's', b: er ? 'e' : set.brush, c: PAL[set.col][0], w: er ? set.ew : set.w, m: !W.free && set.magic ? 1 : 0, p: [x, y] }); } else mode = 'tap'; }
    else if (pts.size === 2) { if (mode === 'draw' && eng.cur) { if (Date.now() - start < 350 || moved < 24) eng.cancel(); else commit(); } mode = 'pinch'; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, z: view.z, x: view.x, y: view.y, r: st.getBoundingClientRect() }; }
  });
  st.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy)); if (e.pointerType === 'pen') pen = Date.now();
    if (mode === 'draw' && eng.cur) { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : [], p = eng.cur.p; for (const q of l.length ? l : [e]) { const [x, y] = at(q); if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) >= 3) p.push(x, y); } eng.grow(false); }
    else if (mode === 'pinch' && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, z = Math.max(1, Math.min(6, pinch.z * d / pinch.d)), ox = pinch.cx - pinch.r.left - pinch.r.width / 2, oy = pinch.cy - pinch.r.top - pinch.r.height / 2; view.z = z; view.x = (cx - pinch.cx) + ox - (ox - pinch.x) * z / pinch.z; view.y = (cy - pinch.cy) + oy - (oy - pinch.y) * z / pinch.z; place(); }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (mode === 'draw' && eng.cur) { if (e.type === 'pointercancel' && moved < 12) eng.cancel(); else commit(); mode = null; } else if (mode === 'tap') { mode = null; if (e.type === 'pointerup' && moved < 28 && Date.now() - lastFill > 60) { lastFill = Date.now(); const [x, y] = [Math.round((sx - rect.left) / rect.width * N), Math.round((sy - rect.top) / rect.height * N)]; const op = { t: 'f', x: Math.max(0, Math.min(N - 1, x)), y: Math.max(0, Math.min(N - 1, y)), g: ui.k === 'big' ? 1 : 0, c: PAL[set.col][0] }; if (eng.apply(op)) { eng.push(op); pop(); changed(); } } } if (!pts.size) mode = null; };
  const commit = () => { eng.push(eng.end()); changed(); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('wheel', e => { e.preventDefault(); if (busy) return; view.z = Math.max(1, Math.min(6, view.z * (e.deltaY < 0 ? 1.15 : .87))); place(); }, { passive: false });
}

async function openPic(id) { await start(id, await DB.get(id)); }
async function openFree(rec) { if (rec) return start(rec.id, rec); await start('free-' + Date.now(), null); }
async function start(id, rec) {
  if (!ui) buildDraw(); busy = true; const free = id.startsWith('free'); W = Object.assign({ id, free, bg: 0 }, wall0(), rec || {}); W.free = free; dirty = false; show('draw', ui.root); ui.root.classList.toggle('lefty', set.left); ui.load.classList.add('on'); view = { z: 1, x: 0, y: 0 }; layout(); palette(); ui.k = free ? 'brush' : 'big'; await wait(40);
  eng.load(free ? null : ART.build(id)); setBg(); if (rec) await eng.restore(rec); ui.load.classList.remove('on'); busy = false; paint(); layout();
  if (free && !rec) chooseBg(); else say(free ? '繼續畫吧' : ART.build(id).name);
}
function setBg() { const x = ui.bg.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 960, 960); const f = BG[W.bg][1]; if (W.free && f) f(x, 960); }
function chooseBg() { const g = el('div', 'bgs'); let o; BG.forEach(([n, f], i) => { const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 240, 240); if (f) f(x, 240); const b = btn('bgb', `<span>${n}</span>`, n, () => { W.bg = i; setBg(); o.shut(); }); b.prepend(c); g.append(b); }); o = sheet('bgv', [el('h2', '', '選一張畫紙'), g]); say('選一張畫紙'); }

/* 自動儲存 */
let saving = Promise.resolve();
function save(full = true) {
  if (!W || !eng || !dirty || eng.cur || replaying) return saving; clearTimeout(saveT); dirty = false; const w = W, r = { id: w.id, free: w.free, bg: w.bg, ops: eng.ops.slice(), pos: eng.pos, done: w.done, t: Date.now(), cp: 0, blob: null, thumb: w.thumb }; if (!r.pos && !r.ops.length) return saving;
  if (full) { const c = eng.flat(360, w.free ? BG[w.bg][1] : null); w.thumb = r.thumb = c.toDataURL('image/jpeg', .8); if (r.pos > 25) { r.blob = eng.color.toDataURL('image/png'); r.cp = r.pos; } }
  w.t = r.t; return saving = saving.then(() => DB.put(r)).catch(() => { });
}
async function leave() { if (ui && ui.root.isConnected && W) { replaying = false; if (eng.cur) { eng.push(eng.end()); dirty = true; } save(); await saving; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (eng && eng.cur) { eng.push(eng.end()); dirty = true; } save(false); try { speechSynthesis.cancel(); } catch (e) { } } }); window.addEventListener('pagehide', () => save(false));

/* ───── 完成 ───── */
async function finish() {
  if (busy || eng.cur) return; if (!eng.pos) { toast('先塗一點顏色吧'); return; } W.done = true; dirty = true; save(); fit(); const c = eng.flat(1000, W.free ? BG[W.bg][1] : null); c.className = 'fin'; const fr = el('div', 'frame'); fr.append(c, el('span', 'cap', (W.free ? '我的畫' : ART.build(W.id).name) + '　' + today()));
  const conf = el('div', 'conf'); for (let i = 0; i < 44; i++) { const q = el('i'); q.style.cssText = `left:${(i * 61) % 100}%;background:${PAL[i % 8][0]};animation-delay:${(i * 37 % 100) / 90}s;animation-duration:${2.4 + (i * 17 % 10) / 6}s`; conf.append(q); }
  const o = el('div', 'finish'), row = el('div', 'row'); row.append(btn('fb', ic.play + '<span>看我怎麼畫</span>', '看我怎麼畫', () => replay()), btn('fb', ic.brush + '<span>再改一下</span>', '再改一下', () => { o.remove(); }), btn('fb', ic.next + '<span>畫別張</span>', '畫別張', async () => { const w = W; await leave(); if (w.free) return home(); const [t] = w.id.split('.'); gallery(ART.themes.find(q => q.id === t), 0); }), btn('fb', ic.home + '<span>回首頁</span>', '回首頁', home)); o.append(conf, fr, row); app.append(o); tada(); setTimeout(() => say(['好漂亮！', '你畫得真棒！', '哇，好可愛！'][Math.random() * 3 | 0]), 500);
  async function replay() { o.hidden = true; ui.root.classList.add('rp'); replaying = true; layout(); const stopB = btn('tb stop', ic.close, '關掉', () => { replaying = false; }); ui.root.append(stopB); const ms = Math.min(15000, Math.max(3000, eng.pos * 450)); await eng.replay(ms, () => !replaying); await wait(replaying ? 700 : 0); replaying = false; stopB.remove(); ui.root.classList.remove('rp'); layout(); o.hidden = false; }
}

/* ───── 作品牆 ───── */
async function wall(page = 0) {
  if (typeof page !== 'number') page = 0; const all = (await DB.all()).filter(w => w.thumb), per = 6, pages = Math.max(1, Math.ceil(all.length / per)), g = el('div', 'pics hang'); all.slice(page * per, page * per + per).forEach(w => { const n = w.free ? '我的畫' : (ART.build(w.id) || { name: '' }).name, b = btn('pic', '', n, () => w.free ? openFree(w) : openPic(w.id)); const im = new Image(); im.src = w.thumb; im.alt = ''; b.append(im, el('span', 'nm', n)); if (w.done) b.append(el('span', 'badge', ic.done)); g.append(b); }); if (!all.length) g.append(el('p', 'empty', '還沒有作品，<br>先去畫一張吧！'));
  const nav = el('div', 'nav'); if (pages > 1) { const p = btn('sq', ic.prev, '上一頁', () => wall(page - 1)), q = btn('sq', ic.next, '下一頁', () => wall(page + 1)); p.disabled = !page; q.disabled = page >= pages - 1; const d = el('div', 'dots'); for (let i = 0; i < Math.min(pages, 12); i++) d.append(el('i', i === page ? 'on' : '')); nav.append(p, d, q); } show('gallery', bar(homeBtn(), '作品牆'), g, nav);
}

/* ───── 家長區 ───── */
function gate() { const a = 12 + (Math.random() * 37 | 0), b = 13 + (Math.random() * 36 | 0); let v = ''; const out = el('div', 'ans', '？'), pad = el('div', 'pad'); let o; const upd = () => { out.textContent = v || '？'; if (v.length === String(a + b).length) { if (+v === a + b) { o.shut(); parents(); } else { out.classList.add('no'); setTimeout(() => { v = ''; out.classList.remove('no'); upd(); }, 500); } } }; for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '清除', '0', '取消']) pad.append(btn('key', k, k, () => { if (k === '取消') return o.shut(); if (k === '清除') v = ''; else if (v.length < 3) v += k; upd(); }, false)); o = sheet('gate', [el('h2', '', '家長請作答'), el('p', 'q', `${a} ＋ ${b} ＝`), out, pad]); }
async function parents() {
  const p = el('div', 'par'); const seg = (label, opts, get, put) => { const r = el('div', 'line'); r.append(el('span', '', label)); const s = el('div', 'seg'); opts.forEach(([v, n]) => { const b = btn(get() === v ? 'on' : '', n, label + n, () => { put(v); keep(); s.querySelectorAll('.b').forEach(q => q.classList.toggle('on', q === b)); }, false); s.append(b); }); r.append(s); return r; };
  const box1 = el('section', '', '<h3>設定</h3>'); box1.append(seg('休息提醒', [[0, '不提醒'], [15, '15 分'], [20, '20 分'], [30, '30 分']], () => set.rest, v => { set.rest = v; used = 0; }), seg('語音與音效', [[true, '開'], [false, '關']], () => set.voice, v => set.voice = v), seg('慣用手', [[false, '右手'], [true, '左手']], () => set.left, v => set.left = v));
  const box2 = el('section', '', '<h3>讓孩子不會滑出遊戲</h3><ol><li>到 iPad 或 iPhone 的「設定 → 輔助使用 → 引導使用模式」，打開並設定密碼。</li><li>回到這個遊戲，連按三下側邊按鈕（iPhone）、頂端按鈕（iPad）或 Home 鍵（舊機種），再點「開始」。</li><li>結束時再連按三下，輸入密碼。iOS 18 以前的版本是連按兩下。</li></ol>');
  const box3 = el('section', '', '<h3>作品</h3><p>作品只存在這台裝置。移除主畫面的圖示會一併刪除，請記得匯出喜歡的作品。</p>'), g = el('div', 'works'); box3.append(g); for (const w of await DB.all()) { if (!w.thumb) continue; const c = el('div', 'wk'), im = new Image(); im.src = w.thumb; im.alt = ''; let arm = 0; const d = btn('txt', '刪除', '刪除', async () => { if (Date.now() - arm > 3000) { arm = Date.now(); d.textContent = '再按一次'; setTimeout(() => d.textContent = '刪除', 3000); return; } await DB.del(w.id); if (W && W.id === w.id) W = null; c.remove(); }, false); c.append(im, el('span', '', w.free ? '我的畫' : (ART.build(w.id) || {}).name), btn('txt go', '匯出', '匯出', (e, b) => exportWork(w, b), false), d); g.append(c); } if (!g.children.length) g.append(el('p', '', '目前沒有作品。'));
  p.append(box1, box2, box3, el('p', 'ver', '彩彩畫畫屋 ' + VERSION + '・不收集任何資料')); show('parents', bar(homeBtn(), '家長區'), p);
}
async function exportWork(w, b) { b.textContent = '處理中'; await wait(30); const host = el('div'); const e = new Engine(host, 1920); e.load(w.free ? null : ART.build(w.id)); await e.restore(w); const c = e.flat(1920, w.free ? BG[w.bg || 0][1] : null); const blob = await new Promise(r => c.toBlob(r, 'image/png')); for (const k of ['color', 'line', 'base', 'sc', 'tmp', 'mask']) e[k].width = 0; for (const s of e.snaps) s.c.width = 0; const name = (w.free ? '我的畫' : ART.build(w.id).name) + '.png'; b.textContent = '儲存圖片'; const go = async () => { const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (q) { if (q.name === 'NotAllowedError') return; } } else { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); } }; const n = b.cloneNode(true); b.replaceWith(n); n.addEventListener('click', go); }

/* ───── 休息提醒 ───── */
let used = 0, resting = false, act = 0; document.addEventListener('pointerdown', () => { act = Date.now(); }, true);
setInterval(() => { if (document.hidden || resting || !set.rest || Date.now() - act > 60000) return; used += 5; if (used >= set.rest * 60 && !(eng && eng.cur) && !replaying) rest(); }, 5000);
function rest() { resting = true; save(); const c = picCanvas('animal.2.1', 420, 'color', { fur: '#fff', belly: '#ffe3ea' }); const b = btn('wide', '家長長按繼續', '繼續', () => { }, false); const o = sheet('rest', [c, el('h2', '', '眼睛休息一下'), el('p', '', '看看窗外遠遠的地方。<br>你的畫已經存好了。'), b]); hold(b, 3000, () => { o.shut(); resting = false; used = 0; }, () => toast('請家長長按三秒')); say('眼睛休息一下，看看遠遠的地方'); }

/* ───── 避免誤觸造成的縮放、選字、選單 ───── */
for (const k of ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dragstart']) document.addEventListener(k, e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('.scroll,.par,.themes,.pics,input')) e.preventDefault(); }, { passive: false }); let lt = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (n - lt < 320 && !e.target.closest('button,input')) e.preventDefault(); lt = n; }, { passive: false });
new ResizeObserver(() => layout()).observe(document.documentElement); addEventListener('resize', () => { layout(); if (ui) ui.sub.classList.remove('on'); }); history.pushState(null, ''); addEventListener('popstate', () => { history.pushState(null, ''); if (!app.classList.contains('s-home')) home(); });

(async () => { await DB.open(); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { } await home(); if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker.register('sw.js').catch(() => { }); })();
window.__app = { get eng() { return eng; }, get W() { return W; }, DB, set, openPic, home, save, get saving() { return saving; } };
})();
