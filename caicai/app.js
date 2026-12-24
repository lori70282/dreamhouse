(function () {
'use strict';
const VERSION = '試玩版 0.2.1';
const { Engine } = window.ENGINE, ART = window.ART, $ = (s, r = document) => r.querySelector(s), app = $('#app');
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
  photo: I('<rect x="5" y="9" width="38" height="31" rx="5" fill="#fffdf6"/><circle cx="16" cy="19" r="4" fill="#ffc93c"/><path fill="#8fd694" d="m7 36 11-12 8 8 6-6 9 10z"/>'), add: I('<path d="M24 9v30M9 24h30" stroke-width="6"/>'), eye: I('<path d="M4 24s7-13 20-13 20 13 20 13-7 13-20 13S4 24 4 24z" fill="#fffdf6"/><circle cx="24" cy="24" r="6" fill="currentColor"/>'), tune: I('<path d="M6 14h20M36 14h6M6 34h6M22 34h20"/><circle cx="31" cy="14" r="5" fill="#ffc93c"/><circle cx="17" cy="34" r="5" fill="#ffc93c"/>'), book: I('<path d="M24 12c-5-4-11-5-18-4v29c7-1 13 0 18 4 5-4 11-5 18-4V8c-7-1-13 0-18 4z" fill="#fffdf6"/><path d="M24 12v29"/>'),
  more: I('<path d="M24 6C13 6 5 14 5 24s8 18 18 18c4 0 5-3 4-6-1-4 2-6 6-6h4c4 0 6-3 6-7C43 13 35 6 24 6z" fill="#fffdf6"/><circle cx="15" cy="22" r="3" fill="#ff6b57" stroke="none"/><circle cx="22" cy="14" r="3" fill="#ffc93c" stroke="none"/><circle cx="32" cy="16" r="3" fill="#7cc6e8" stroke="none"/>'), share: I('<path d="M24 30V6M15 14l9-9 9 9"/><path d="M12 22H8v20h32V22h-4"/>'), close: I('<path d="m11 11 26 26M37 11 11 37"/>')
};
const PAL = [['#ffb3ab', '淺紅色'], ['#e53935', '紅色'], ['#9c1c2e', '酒紅色'], ['#ffd0a0', '淺橘色'], ['#ff8a1f', '橘色'], ['#c25a00', '深橘色'], ['#fff0a8', '淡黃色'], ['#ffd21f', '黃色'], ['#d99a00', '金色'], ['#c3e89a', '嫩綠色'], ['#43b649', '綠色'], ['#0f7a5a', '深綠色'],
  ['#a5dcf7', '天空藍'], ['#2b8fe0', '藍色'], ['#23408f', '深藍色'], ['#d3c1f7', '淡紫色'], ['#8a4fd0', '紫色'], ['#54278f', '深紫色'], ['#ffc8de', '淡粉紅'], ['#ff7fb6', '粉紅色'], ['#d81b78', '桃紅色'], ['#ffd9bd', '膚色'], ['#8a5a34', '咖啡色'], ['#2b2a33', '黑色']];
const BR = [['p', '彩色筆'], ['c', '蠟筆'], ['w', '水彩'], ['r', '彩虹筆']];
const BG = [['紙', null], ['天空', (x, s) => { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#f3fbff'); x.fillStyle = g; x.fillRect(0, 0, s, s); puff(x, s, [[.2, .2, .09], [.75, .14, .07], [.55, .34, .06]]); }],
  ['草地', (x, s) => { x.fillStyle = '#cfeeff'; x.fillRect(0, 0, s, s); puff(x, s, [[.22, .18, .08], [.78, .24, .07]]); hill(x, s, .66, '#bfe59a'); hill(x, s, .78, '#9ed672'); }],
  ['海底', (x, s) => { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#a8e4f2'); g.addColorStop(1, '#5fb9dc'); x.fillStyle = g; x.fillRect(0, 0, s, s); hill(x, s, .84, '#f3dc9e'); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = s * .006; for (const [a, b, r] of [[.15, .3, .03], [.2, .2, .018], [.85, .45, .035], [.8, .32, .02]]) { x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.stroke(); } }],
  ['夜晚', (x, s) => { x.fillStyle = '#34407c'; x.fillRect(0, 0, s, s); x.fillStyle = '#ffe9a6'; for (const [a, b, r] of [[.1, .12, .008], [.3, .22, .006], [.5, .1, .009], [.65, .3, .006], [.9, .4, .008], [.15, .45, .006], [.42, .38, .005]]) { x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.fill(); } x.beginPath(); x.arc(.8 * s, .17 * s, .08 * s, 0, 7); x.fill(); hill(x, s, .82, '#26305f'); }],
  ['房間', (x, s) => { x.fillStyle = '#ffeedd'; x.fillRect(0, 0, s, s); x.fillStyle = '#ffe0c4'; for (let i = 0; i < 8; i++) if (i % 2) x.fillRect(i * s / 8, 0, s / 8, s * .76); x.fillStyle = '#e2b98d'; x.fillRect(0, s * .76, s, s); x.fillStyle = '#cfe9f7'; x.fillRect(s * .1, s * .14, s * .24, s * .26); x.strokeStyle = '#fff'; x.lineWidth = s * .014; x.strokeRect(s * .1, s * .14, s * .24, s * .26); x.beginPath(); x.moveTo(s * .22, s * .14); x.lineTo(s * .22, s * .4); x.moveTo(s * .1, s * .27); x.lineTo(s * .34, s * .27); x.stroke(); }]];
function puff(x, s, l) { x.fillStyle = '#fff'; for (const [a, b, r] of l) for (const [dx, dy, k] of [[-1, .2, .7], [0, 0, 1], [1.1, .15, .75], [.2, .4, .9]]) { x.beginPath(); x.arc((a + dx * r) * s, (b + dy * r) * s, r * k * s, 0, 7); x.fill(); } }
function bgPaint(i, x, W, H) { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); const f = BG[i || 0][1]; if (!f) return; const s = Math.max(W, H); x.save(); x.translate((W - s) / 2, (H - s) / 2); f(x, s); x.restore(); }
function hill(x, s, y, c) { x.fillStyle = c; x.beginPath(); x.moveTo(0, y * s); x.bezierCurveTo(s * .3, (y - .09) * s, s * .6, (y + .07) * s, s, (y - .03) * s); x.lineTo(s, s); x.lineTo(0, s); x.fill(); }

/* ───── 儲存（IndexedDB，全部留在裝置內） ───── */
const DB = { mem: { works: new Map(), pics: new Map(), data: new Map() }, db: null,
  open() { return new Promise(ok => { try { const r = indexedDB.open('caicai', 2); r.onupgradeneeded = () => { for (const n of ['works', 'pics', 'data']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); }; r.onsuccess = () => { this.db = r.result; this.db.onversionchange = () => this.db.close(); ok(); }; r.onerror = () => ok(); setTimeout(ok, 4000); } catch (e) { ok(); } }); },
  tx(n, m, f) { return new Promise((ok, no) => { const t = this.db.transaction(n, m), q = f(t.objectStore(n)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); },
  async get(id, n = 'works') { if (this.db) return this.tx(n, 'readonly', s => s.get(id)); return this.mem[n].get(id); },
  async put(o, n = 'works') { if (this.db) { try { await this.tx(n, 'readwrite', s => s.put(o)); return true; } catch (e) { toast('空間不足，請先刪除一些圖片'); return false; } } this.mem[n].set(o.id, o); return true; },
  async del(id, n = 'works') { if (this.db) return this.tx(n, 'readwrite', s => s.delete(id)); this.mem[n].delete(id); },
  async all(n = 'works') { const a = this.db ? await this.tx(n, 'readonly', s => s.getAll()) : [...this.mem[n].values()]; return a.sort((x, y) => y.t - x.t); } };
const set = Object.assign({ age: 1, rest: 20, voice: true, left: false, tool: 'big', w: 44, ew: 60, magic: true, col: 1 }, (() => { try { return JSON.parse(localStorage.caicai || '{}'); } catch (e) { return {}; } })());
if (!(set.col >= 0 && set.col < 24)) set.col = 1;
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
  const pics = await DB.all('pics'), doors = el('div', 'doors');
  const d0 = btn('door d0', '', '我的圖片', mine); if (pics.length) { const w = el('div', 'mos n' + Math.min(4, pics.length)); pics.slice(0, 4).forEach(p => { const i = new Image(); i.src = p.thumb; i.alt = ''; w.append(i); }); d0.append(w); } else d0.append(el('div', 'hero', HERO)); d0.append(el('span', 'nm', '我的圖片'), el('small', '', pics.length ? pics.length + ' 張圖，可以再加' : '放自己的圖片進來上色'));
  const d2 = btn('door d2', '<span class="nm">自由畫</span>', '自由畫', () => openFree()); const fc = document.createElement('canvas'); fc.width = fc.height = 520; scribble(fc.getContext('2d'), 520); d2.prepend(fc);
  doors.append(d0, d2, btn('door d3', ic.wall + '<span class="nm">作品牆</span>', '作品牆', wall), btn('door d4', ic.book + '<span class="nm">內建圖</span>', '內建圖', themes));
  const foot = el('div', 'foot'); const g = btn('mini', ic.grown + '<span>家長區</span>', '家長區', () => { }, false); hold(g, 2000, gate, () => toast('家長請長按兩秒')); const x = btn('mini', ic.door + '<span>離開</span>', '離開', bye, false); foot.append(g, x);
  h.append(title, doors, foot); show('home', h);
}
const HERO = '<svg viewBox="0 0 420 220" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><g stroke="#2b2a33" stroke-width="5"><g transform="rotate(-5 105 110)"><rect x="20" y="25" width="165" height="170" rx="12" fill="#fff"/><rect x="34" y="39" width="137" height="118" rx="5" fill="#a5dcf7"/><path d="M34 128q35-32 70-4t67-10v43H34z" fill="#8fd694"/><circle cx="142" cy="66" r="14" fill="#ffd21f"/><path d="M84 122V92l24-20 24 20v30z" fill="#ffe99a"/><path d="M76 96l32-28 32 28" fill="none" stroke="#e53935" stroke-width="9"/></g><path d="M198 110h28m-11-12 12 12-12 12" fill="none" stroke="#ff6b57" stroke-width="9"/><g transform="rotate(5 315 110)"><rect x="235" y="25" width="165" height="170" rx="12" fill="#fff"/><rect x="249" y="39" width="137" height="118" rx="5" fill="#fff"/><path d="M249 128q35-32 70-4t67-10v43H249z" fill="#fff"/><circle cx="357" cy="66" r="14" fill="#fff"/><path d="M299 122V92l24-20 24 20v30z" fill="#ffc8de"/><path d="M291 96l32-28 32 28" fill="none"/></g></g></svg>';
function scribble(x, s) { const k = s / 520; x.scale(k, k); x.lineCap = x.lineJoin = 'round'; const L = (c, w, d) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(new Path2D(d)); }; const cs = ['#e53935', '#ff8a1f', '#ffd21f', '#43b649', '#2b8fe0', '#8a4fd0']; cs.forEach((c, i) => L(c, 22, `M${70 + i * 22} 330A${190 - i * 22} ${190 - i * 22} 0 0 1 ${450 - i * 22} 330`)); L('#43b649', 24, 'M40 420Q90 380 130 425T220 420T310 425T400 420T490 425'); L('#ff7fb6', 16, 'M260 395C220 350 170 390 260 460C350 390 300 350 260 395Z'); L('#ffd21f', 14, 'M430 90a34 34 0 1 0 .1 0M430 40V24M480 125h18M392 86l-14-12M468 86l14-12'); }
function bye() { const c = [el('div', 'big', ic.door), el('h2', '', '要離開嗎？'), el('p', '', '從螢幕最下面往上滑，<br>或按 iPad 的 Home 鍵。<br>畫好的圖都存好了。')]; const o = sheet('bye', c); o.firstChild.append(btn('wide go', '繼續畫', '繼續畫', () => o.shut())); say('要離開的話，從最下面往上滑'); }

/* ───── 主題與圖庫 ───── */
const bar = (back, text, ...right) => { const b = el('header', 'bar'); b.append(back, el('h2', '', text), el('span', 'sp'), ...right); return b; };
const homeBtn = () => btn('sq', ic.home, '回首頁', home);
function themes() {
  const ages = el('div', 'ages'); ART.ages.forEach(a => ages.append(btn('age' + (set.age === a.id ? ' on' : ''), a.name, a.name.replace('–', '到'), (e, b) => { set.age = a.id; keep(); ages.querySelectorAll('.age').forEach(q => q.classList.toggle('on', q === b)); })));
  const g = el('div', 'themes'); ART.themes.forEach(t => { const b = btn('theme', '', t.name, () => gallery(t, 0)); b.append(picCanvas(`${t.id}.${COVER[t.id]}.1`, 300, 'color', CMAP[t.id]), el('span', 'nm', t.name)); g.append(b); });
  show('themes', bar(homeBtn(), '內建圖', ages, btn('sq', ic.dice, '幫我選一張', surprise)), g);
}
function surprise() { const t = ART.themes[Math.random() * ART.themes.length | 0]; openPic(`${t.id}.${Math.random() * t.list.length | 0}.${set.age}`); }
async function gallery(t, page) {
  const works = new Map((await DB.all()).map(w => [w.id, w])); let ids = t.list.map((_, i) => `${t.id}.${i}.${set.age}`); const half = ids.filter(i => works.has(i) && !works.get(i).done); ids = [...half, ...ids.filter(i => !half.includes(i))]; const per = 6, pages = Math.ceil(ids.length / per);
  const g = el('div', 'pics'); ids.slice(page * per, page * per + per).forEach(id => { const w = works.get(id), n = ART.build(id).name, b = btn('pic', '', n, () => openPic(id)); if (w && w.thumb) { const im = new Image(); im.src = w.thumb; im.alt = ''; b.append(im); } else b.append(picCanvas(id, 420, 'line')); b.append(el('span', 'nm', n)); if (w) b.append(el('span', 'badge', w.done ? ic.done : ic.brush)); g.append(b); });
  const nav = el('div', 'nav'); const p = btn('sq', ic.prev, '上一頁', () => gallery(t, page - 1)), q = btn('sq', ic.next, '下一頁', () => gallery(t, page + 1)); p.disabled = page === 0; q.disabled = page >= pages - 1; const dots = el('div', 'dots'); for (let i = 0; i < pages; i++) dots.append(el('i', i === page ? 'on' : '')); nav.append(p, dots, q);
  const back = btn('sq', ic.prev, '回主題', themes); show('gallery', bar(homeBtn(), t.name + '・' + ART.ages[set.age - 1].name, back), g, nav);
}

/* ───── 匯入圖片 ───── */
let wk = null, wid = 0; const wq = new Map();
function analyze(m) { return new Promise((ok, no) => { const main = () => { const t = document.createElement('script'); t.src = 'import.js'; const go = () => { try { ok(window.IMPORT.analyze(m.hi, m.HW, m.HH, m.lo, m.w, m.h, m.opt)); } catch (e) { no(e); } }; if (window.IMPORT) return go(); t.onload = go; t.onerror = no; document.head.append(t); }; try { if (!wk) { wk = new Worker('import.js'); wk.onmessage = e => { const q = wq.get(e.data.id); wq.delete(e.data.id); if (q) e.data.err ? q[1](new Error(e.data.err)) : q[0](e.data.r); }; wk.onerror = () => { wk = null; for (const q of wq.values()) q[1](new Error('worker')); wq.clear(); }; } m.id = ++wid; wq.set(m.id, [ok, no]); wk.postMessage(m); } catch (e) { main(); } }); }
const cv = (w, h, r) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.x = c.getContext('2d', r ? { willReadFrequently: true } : undefined); return c; };
const buf = (c, t, q) => new Promise((ok, no) => c.toBlob(b => b ? b.arrayBuffer().then(ok, no) : no(new Error('blob')), t, q));
const loadImg = b => new Promise((ok, no) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 1000); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('img')); }; i.src = u; });
function trim(im, W, H) { // 去掉四周多餘的白邊
  const f = Math.min(1, 400 / Math.max(W, H)), w = Math.max(1, Math.round(W * f)), h = Math.max(1, Math.round(H * f)), c = cv(w, h, true); c.x.fillStyle = '#fff'; c.x.fillRect(0, 0, w, h); c.x.drawImage(im, 0, 0, w, h); const d = c.x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i] < 238 || d[i + 1] < 238 || d[i + 2] < 238) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } if (x1 - x0 < w * .15 || y1 - y0 < h * .15) return [0, 0, W, H]; const p = Math.max(w, h) * .03; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); x1 = Math.min(w, x1 + 1 + p); y1 = Math.min(h, y1 + 1 + p); return [x0 / f, y0 / f, (x1 - x0) / f, (y1 - y0) / f]; }
async function process(im, box, opt) { // 回傳 {meta, data}
  const [sx, sy, sw, sh] = box, mx = Math.max(sw, sh), at = m => { const f = Math.min(2, m / mx), c = cv(Math.max(8, Math.round(sw * f)), Math.max(8, Math.round(sh * f)), true); c.x.fillStyle = '#fff'; c.x.fillRect(0, 0, c.width, c.height); c.x.imageSmoothingQuality = 'high'; c.x.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); return c; }; const H = at(1600), L = at(1280), g = c => c.x.getImageData(0, 0, c.width, c.height).data, w = L.width, h = L.height;
  const r = await analyze({ hi: g(H), HW: H.width, HH: H.height, lo: g(L), w, h, opt }); const ln = cv(H.width, H.height), I = ln.x.createImageData(H.width, H.height), u = new Uint32Array(I.data.buffer); for (let i = 0; i < u.length; i++) u[i] = (r.alpha[i] << 24 | 0x332a2b) >>> 0; ln.x.putImageData(I, 0, 0);
  const runs = []; for (let i = 0, n = r.lab.length; i < n;) { const v = r.lab[i]; let j = i + 1; while (j < n && r.lab[j] === v) j++; runs.push(v, j - i); i = j; }
  const T = cv(...(q => [Math.round(w * q), Math.round(h * q)])(440 / Math.max(w, h))); T.x.fillStyle = '#fff'; T.x.fillRect(0, 0, T.width, T.height); T.x.imageSmoothingQuality = 'high'; T.x.drawImage(ln, 0, 0, T.width, T.height);
  const out = { meta: { w, h, style: r.style, detail: opt.detail == null ? 1 : opt.detail, count: r.count, thumb: T.toDataURL('image/jpeg', .85) }, data: { w, h, solo: r.solo, grp: r.grp, runs: new Uint32Array(runs), line: await buf(ln, 'image/png'), src: await buf(H, 'image/jpeg', .9) } }; H.width = L.width = ln.width = 0; return out;
}
const picker = el('input'); picker.type = 'file'; picker.accept = 'image/jpeg,image/png,image/*'; picker.multiple = true; picker.className = 'pick'; document.body.append(picker); picker.addEventListener('change', () => { const f = [...picker.files]; picker.value = ''; if (f.length) addFiles(f); });
const choose = () => picker.click(); let adding = false;
async function addFiles(files) {
  files = files.filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(f.name)); if (!files.length) return toast('請選 JPG 或 PNG 圖片'); if (adding) return; adding = true; await leave(); const p = el('p', '', ''), b = el('div', 'prog', '<i></i>'), o = sheet('work', [el('div', 'big spin', ic.brush), el('h2', '', '正在變成著色圖'), p, b]); const ids = []; let bad = 0;
  for (let i = 0; i < files.length; i++) { p.textContent = `第 ${i + 1} 張，共 ${files.length} 張`; b.firstChild.style.width = (i + .4) / files.length * 100 + '%'; await wait(30); try { const im = await loadImg(files[i]), W = im.naturalWidth, H = im.naturalHeight; if (!W || !H) throw new Error('size'); const r = await process(im, trim(im, W, H), {}); const id = 'my-' + Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36); r.data.id = id; const okd = await DB.put(r.data, 'data') && await DB.put(Object.assign({ id, t: Date.now(), name: files[i].name.replace(/\.[^.]+$/, '').slice(0, 24) || '我的圖片' }, r.meta), 'pics'); if (!okd) { await DB.del(id, 'data').catch(() => { }); break; } ids.push(id); } catch (e) { console.warn(e); bad++; } }
  o.shut(); adding = false; if (bad) toast(`有 ${bad} 張圖片讀不出來`); if (!ids.length) return mine(); tada(); adjust(ids, 0);
}
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files.length) addFiles([...e.dataTransfer.files]); }); addEventListener('paste', e => { const f = e.clipboardData && [...e.clipboardData.files]; if (f && f.length) addFiles(f); });

/* 我的圖片 */
async function mine() {
  await leave(); const pics = await DB.all('pics'), works = new Map((await DB.all()).map(w => [w.id, w])), g = el('div', 'grid scroll');
  const a = btn('pic plus', ic.add + '<span class="nm">加圖片</span><small>JPG、PNG，可一次選很多張</small>', '加圖片', choose); g.append(a);
  for (const p of pics) { const w = works.get(p.id), c = el('div', 'cell'), b = btn('pic', '', '打開圖片', () => openPic(p.id)), im = new Image(); im.src = w && w.thumb || p.thumb; im.alt = ''; im.loading = 'lazy'; b.append(im); if (w) b.append(el('span', 'badge', w.done ? ic.done : ic.brush)); c.append(b, btn('tune', ic.tune + '<span>調整</span>', '調整圖片', () => adjust([p.id], 0))); g.append(c); }
  show('mine', bar(homeBtn(), '我的圖片'), g);
}
async function adjust(ids, i) {
  const id = ids[i], m = await DB.get(id, 'pics'), d = await DB.get(id, 'data'); if (!m || !d) return mine(); const im = await loadImg(new Blob([d.src], { type: 'image/jpeg' })); let hasWork = ((await DB.get(id)) || {}).pos > 0, warned = false, busyA = false, st = m.style, dt = m.detail;
  const o1 = el('figure', '', '<figcaption>原圖</figcaption>'), c1 = cv(...(q => [im.naturalWidth * q | 0, im.naturalHeight * q | 0])(Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)))); c1.x.drawImage(im, 0, 0, c1.width, c1.height); o1.prepend(c1); const o2 = el('figure', 'res', '<figcaption></figcaption>'), ld = el('div', 'load', '計算中…'); let shown = null;
  const view = async () => { const D = await DB.get(id, 'data'), ln = await loadImg(new Blob([D.line], { type: 'image/png' })), c = cv(c1.width, c1.height); c.x.fillStyle = '#fff'; c.x.fillRect(0, 0, c.width, c.height); const t = cv(D.w, D.h), I = t.x.createImageData(D.w, D.h), u = new Uint32Array(I.data.buffer); let k = 0; for (let r = 0; r < D.runs.length; r += 2) { const v = D.runs[r] * 2654435761 >>> 0, col = v ? (255 << 24 | (205 + (v & 45)) << 16 | (205 + (v >> 9 & 45)) << 8 | 205 + (v >> 18 & 45)) >>> 0 : 0xffffffff; u.fill(col, k, k += D.runs[r + 1]); } t.x.putImageData(I, 0, 0); c.x.drawImage(t, 0, 0, c.width, c.height); c.x.imageSmoothingQuality = 'high'; c.x.drawImage(ln, 0, 0, c.width, c.height); if (shown) shown.remove(); shown = c; o2.prepend(c); o2.querySelector('figcaption').textContent = `著色圖・${(await DB.get(id, 'pics')).count} 格`; };
  o2.append(ld); await view();
  const redo = async (a, b) => { if (busyA) return false; if (hasWork && !warned) { warned = true; toast('這張已經塗過，再按一次會重來'); return false; } busyA = true; ld.classList.add('on'); await wait(30); try { const r = await process(im, [0, 0, im.naturalWidth, im.naturalHeight], { style: a, detail: b }); r.data.id = id; r.data.src = d.src; await DB.put(r.data, 'data'); await DB.put(Object.assign({}, await DB.get(id, 'pics'), r.meta), 'pics'); if (hasWork) { await DB.del(id); if (W && W.id === id) W = null; hasWork = false; } st = a; dt = b; await view(); } catch (e) { toast('這個設定沒辦法處理，換一個試試'); } ld.classList.remove('on'); busyA = false; return true; };
  const seg = (label, opts, get, run) => { const r = el('div', 'opt'); r.append(el('b', '', label)); const s = el('div', 'seg'); opts.forEach(([v, n]) => { const b = btn(get() === v ? 'on' : '', n, label + n, async () => { if (get() === v) return; if (await run(v)) s.querySelectorAll('.b').forEach(q => q.classList.toggle('on', q === b)); }, n); s.append(b); }); r.append(s); return r; };
  let arm = 0; const del = btn('act del', ic.trash + '<span>刪除</span>', '刪除', async (e, b) => { if (Date.now() - arm > 3000) { arm = Date.now(); b.lastChild.textContent = '再按一次'; setTimeout(() => b.lastChild.textContent = '刪除', 3000); return; } await DB.del(id, 'pics'); await DB.del(id, 'data'); await DB.del(id); if (W && W.id === id) W = null; const n = ids.filter(q => q !== id); n.length ? adjust(n, Math.min(i, n.length - 1)) : mine(); }, false);
  const ctl = el('div', 'ctl'); ctl.append(seg('格子', [[0, '少一點'], [1, '剛剛好'], [2, '多一點']], () => dt, v => redo(st, v)), seg('圖片類型', [['line', '線稿'], ['toon', '卡通'], ['photo', '照片']], () => st, v => redo(v, dt))); const act = el('div', 'acts'); act.append(del); if (ids.length > 1) act.append(btn('act', ic.next + `<span>${i < ids.length - 1 ? '下一張' : '看全部'}</span>`, '下一張', () => i < ids.length - 1 ? adjust(ids, i + 1) : mine())); act.append(btn('act go', ic.brush + '<span>開始上色</span>', '開始上色', () => { if (!busyA) openPic(id); })); ctl.append(act);
  const two = el('div', 'two'); two.append(o1, o2); show('adjust', bar(btn('sq', ic.prev, '回我的圖片', mine), ids.length > 1 ? `著色圖做好了・${i + 1} / ${ids.length}` : '著色圖做好了'), two, ctl);
}
async function loadInto(e, id, w) { // 依作品種類把圖載入引擎
  if (id.startsWith('free')) { e.blank(w.w || 1280, w.h || 1280); return; } if (!id.startsWith('my-')) { e.load(ART.build(id)); return; }
  const d = await DB.get(id, 'data'); if (!d) throw new Error('missing'); const [ln, sr] = await Promise.all([loadImg(new Blob([d.line], { type: 'image/png' })), loadImg(new Blob([d.src], { type: 'image/jpeg' }))]); const lab = new Uint16Array(d.w * d.h); for (let r = 0, k = 0; r < d.runs.length; r += 2) lab.fill(d.runs[r], k, k += d.runs[r + 1]); const S = cv(d.w, d.h); S.x.imageSmoothingQuality = 'high'; S.x.drawImage(sr, 0, 0, d.w, d.h); const L = cv(ln.naturalWidth, ln.naturalHeight); L.x.drawImage(ln, 0, 0); e.loadImport({ w: d.w, h: d.h, line: L, src: S, lab, grp: d.grp, solo: d.solo }); L.width = 0;
}
const nameOf = w => w.free ? '我的畫' : w.id.startsWith('my-') ? '我的圖片' : (ART.build(w.id) || { name: '' }).name;

/* ───── 畫畫 ───── */
let eng = null, W = null, ui = null, dirty = false, saveT = 0, view = { z: 1, x: 0, y: 0 }, busy = false, replaying = false;
const wall0 = () => ({ ops: [], pos: 0, cp: 0, blob: null, thumb: null, done: false });
const SIZES = [14, 40, 90], isBrush = k => k === 'p' || k === 'c' || k === 'w' || k === 'r', col = () => ui.src ? 'src' : PAL[set.col][0];
function buildDraw() {
  const s = el('div', 'draw'); ui = { tool: {}, src: false }; const box = (c, ...k) => { const e = el('div', c); e.append(...k); return e; };
  // 導覽：不常用，放最上面
  ui.eye = btn('nb', ic.eye + '<span>原圖</span>', '看原圖', () => peek(!ui.peek)); ui.fit = btn('nb fit', ic.fit + '<span>全圖</span>', '看全圖', () => fit(true)); ui.trash = btn('nb', ic.trash + '<span>清空</span>', '全部清除', () => { }, false); hold(ui.trash, 2000, () => { if (eng.pos) { const op = { t: 'x' }; eng.apply(op); eng.push(op); changed(); note(200, .3, 0, 'sawtooth', .06); toast('清空了，按上一步可以救回來'); } }, () => toast('長按兩秒才會清空'));
  const nav = box('nav2', btn('nb', ic.home + '<span>首頁</span>', '回首頁', home), ui.eye, ui.fit, ui.trash);
  // 工具：全部攤開，一次點到
  const tools = el('div', 'tools'), T = (k, h, n) => { const b = btn('tl', h + `<span>${n}</span>`, n, () => pick(k)); ui.tool[k] = b; tools.append(b); }; T('big', ic.big, '大片填色'); T('small', ic.small, '小格填色'); for (const [k, n] of BR) { T(k, '<canvas width="140" height="70"></canvas>', n); } T('eraser', ic.eraser, '橡皮擦');
  ui.magic = btn('tl tog', ic.magic + '<span>不出線</span>', '不出線', () => { set.magic = !set.magic; keep(); paint(); say(set.magic ? '不出線，打開' : '不出線，關掉'); }, false); tools.append(ui.magic);
  // 粗細：三個大圓點＋寬拉桿
  ui.dots = SIZES.map((w, i) => { const b = btn('dt', `<i style="width:${[10, 20, 34][i]}px"></i>`, ['細', '中', '粗'][i], () => { size(w); ring(); setTimeout(() => ui.ring.classList.remove('on'), 500); }); return b; }); ui.range = el('input'); ui.range.type = 'range'; ui.range.min = 0; ui.range.max = 100; ui.range.setAttribute('aria-label', '粗細'); ui.range.addEventListener('input', () => { size(Math.round(2 * Math.pow(60, ui.range.value / 100))); ring(); }); ui.range.addEventListener('change', () => ui.ring.classList.remove('on')); const sz = box('size', box('dts', ...ui.dots), ui.range);
  // 上一步：最常用，做最大
  ui.undo = btn('ub undo', ic.undo + '<span>上一步</span>', '上一步', () => { if (!eng.cur && eng.undo()) changed(); }, false); ui.redo = btn('ub', ic.redo + '<span>下一步</span>', '下一步', () => { if (!eng.cur && eng.redo()) changed(); }, false);
  ui.stage = el('div', 'stage'); ui.paper = el('div', 'paper'); ui.bg = el('canvas', 'lay'); ui.paper.append(ui.bg); eng = new Engine(ui.paper, Math.min(screen.width, screen.height) >= 700 ? 1920 : 1440); ui.over = el('canvas', 'lay over'); ui.paper.append(ui.over); ui.ring = el('i', 'ring'); ui.stage.append(ui.paper, ui.ring); ui.load = el('div', 'load', '準備畫紙…'); ui.stage.append(ui.load);
  ui.pal = el('div', 'pal'); PAL.forEach(([c, n], i) => { const b = btn('co', '<i></i>', n, () => { set.col = i; ui.src = false; keep(); if (ui.k === 'eraser' || ui.k === 'r') pick(ui.last || 'big', true); paint(); }); b.style.setProperty('--c', c); ui.pal.append(b); });
  ui.own = btn('own', '<i></i><span>原圖色</span>', '原圖的顏色', () => { ui.src = true; if (ui.k === 'eraser' || ui.k === 'r') pick(ui.last || 'big', true); paint(); });
  s.append(nav, tools, sz, box('und', ui.undo, ui.redo), ui.stage, box('fin2', btn('okb', ic.done + '<span>畫好了</span>', '畫好了', finish), ui.own), ui.pal); ui.root = s; input(ui.stage); return s;
}
function size(w) { if (ui.k === 'eraser') set.ew = w; else { set.w = w; if (!isBrush(ui.k)) pick('p', true); } keep(); paint(); }
function pick(k) { ui.k = k; if (k !== 'eraser' && k !== 'r') ui.last = k; if (!W.free || k !== 'small') set.tool = k; if (k === 'r') ui.src = false; keep(); peek(false); paint(); }
function peek(on) { ui.peek = on && !!eng.src; if (ui.peek) { ui.over.width = eng.w; ui.over.height = eng.h; ui.over.getContext('2d').drawImage(eng.src, 0, 0); } ui.over.classList.toggle('on', ui.peek); ui.eye.classList.toggle('on', ui.peek); }
function demo(c, b) { const x = c.getContext('2d'), k = ui.src ? '#7cc6e8' : PAL[set.col][0]; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, 140, 70); x.lineCap = 'round'; x.lineWidth = b === 'w' ? 34 : 24; const y = t => 35 + Math.sin(t / 17) * 15; for (let i = 0; i < 46; i++) { const X = 20 + i * 2.2; x.strokeStyle = b === 'r' ? `hsl(${i * 8} 95% 62%)` : k; x.beginPath(); x.moveTo(X, y(X)); x.lineTo(X + 2.6, y(X + 2.6)); x.stroke(); } if (b === 'w') { x.globalCompositeOperation = 'destination-in'; x.globalAlpha = .45; x.fillRect(0, 0, 140, 70); } if (b === 'c') { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 800; i++) x.fillRect((i * 47) % 140, (i * 29 + (i / 140 | 0) * 7) % 70, 2, 2); } }
function paint() {
  const free = W && W.free, solo = eng.pic && eng.pic.solo, own = !!eng.src; for (const k in ui.tool) ui.tool[k].classList.toggle('on', ui.k === k); ui.tool.small.hidden = free || solo; ui.magic.hidden = free; ui.tool.big.lastChild.textContent = free ? '倒顏色' : solo ? '填色' : '大片填色'; ui.magic.classList.toggle('on', set.magic); ui.eye.hidden = !own; ui.own.hidden = !own; ui.own.classList.toggle('on', ui.src);
  const w = ui.k === 'eraser' ? set.ew : set.w; ui.range.value = Math.log(w / 2) / Math.log(60) * 100; let bi = 0; SIZES.forEach((q, i) => { if (Math.abs(Math.log(q / w)) < Math.abs(Math.log(SIZES[bi] / w))) bi = i; }); ui.dots.forEach((b, i) => b.classList.toggle('on', i === bi && (isBrush(ui.k) || ui.k === 'eraser')));
  ui.pal.querySelectorAll('.co').forEach((b, i) => b.classList.toggle('on', i === set.col && !ui.src)); for (const [k] of BR) demo(ui.tool[k].firstChild, k); ui.undo.disabled = !eng.pos; ui.redo.disabled = eng.pos >= eng.ops.length; ui.root.style.setProperty('--now', PAL[set.col][0]);
}
function ring() { const r = ui.paper.getBoundingClientRect(), w = (ui.k === 'eraser' ? set.ew : set.w) * r.width / eng.w; ui.ring.style.width = ui.ring.style.height = w + 'px'; ui.ring.style.background = ui.k === 'eraser' ? '#fff' : ui.src ? '#7cc6e8' : PAL[set.col][0]; ui.ring.classList.add('on'); }
function changed() { dirty = true; paint(); clearTimeout(saveT); saveT = setTimeout(() => save(), 700); }

/* 視窗：縮放與移動 */
function layout() { if (!ui || !ui.root.isConnected) return; const r = ui.stage.getBoundingClientRect(), p = Math.min(r.width, r.height) > 420 ? 8 : 3, f = Math.max(.02, Math.min((r.width - p * 2) / eng.w, (r.height - p * 2) / eng.h)); ui.pw = eng.w * f; ui.ph = eng.h * f; ui.sw = r.width; ui.sh = r.height; ui.paper.style.width = ui.pw + 'px'; ui.paper.style.height = ui.ph + 'px'; place(); }
function place() { const mx = Math.max(0, (ui.pw * view.z - ui.sw) / 2 + 30), my = Math.max(0, (ui.ph * view.z - ui.sh) / 2 + 30); view.x = Math.max(-mx, Math.min(mx, view.z === 1 ? 0 : view.x)); view.y = Math.max(-my, Math.min(my, view.z === 1 ? 0 : view.y)); ui.paper.style.transform = `translate(${(ui.sw - ui.pw) / 2 + view.x}px,${(ui.sh - ui.ph) / 2 + view.y}px) scale(${view.z})`; ui.fit.classList.toggle('lit', view.z > 1.02); }
function fit(anim) { view = { z: 1, x: 0, y: 0 }; if (anim) { ui.paper.classList.add('ease'); setTimeout(() => ui.paper.classList.remove('ease'), 260); } place(); }

/* 手指與觸控筆 */
function input(st) {
  const pts = new Map(); let mode = null, start = 0, moved = 0, pinch = null, pen = 0, sx = 0, sy = 0, rect = null, lastFill = 0; const at = e => [Math.round((e.clientX - rect.left) / rect.width * eng.w), Math.round((e.clientY - rect.top) / rect.height * eng.h)];
  const inside = (x, y) => x >= -40 && y >= -40 && x <= eng.w + 40 && y <= eng.h + 40;
  st.addEventListener('pointerdown', e => {
    if (busy || replaying || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); if (ui.peek) { peek(false); return; } if (e.pointerType === 'pen') pen = Date.now(); else if (e.pointerType === 'touch' && Date.now() - pen < 4000 && !pts.size) return; // 用筆時忽略手掌
    try { st.setPointerCapture(e.pointerId); } catch (q) { } pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { rect = ui.paper.getBoundingClientRect(); start = Date.now(); moved = 0; sx = e.clientX; sy = e.clientY; const [x, y] = at(e); if (!inside(x, y)) { mode = null; return; } if (isBrush(ui.k) || ui.k === 'eraser') { mode = 'draw'; const er = ui.k === 'eraser'; eng.begin({ t: 's', b: er ? 'e' : ui.k, c: col(), w: er ? set.ew : set.w, m: !W.free && set.magic ? 1 : 0, p: [x, y] }); } else mode = 'tap'; }
    else if (pts.size === 2) { if (mode === 'draw' && eng.cur) { if (Date.now() - start < 350 || moved < 24) eng.cancel(); else commit(); } mode = 'pinch'; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, z: view.z, x: view.x, y: view.y, r: st.getBoundingClientRect() }; }
  });
  st.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy)); if (e.pointerType === 'pen') pen = Date.now();
    if (mode === 'draw' && eng.cur) { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : [], p = eng.cur.p; for (const q of l.length ? l : [e]) { const [x, y] = at(q); if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) >= 3) p.push(x, y); } eng.grow(false); }
    else if (mode === 'pinch' && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, z = Math.max(1, Math.min(6, pinch.z * d / pinch.d)), ox = pinch.cx - pinch.r.left - pinch.r.width / 2, oy = pinch.cy - pinch.r.top - pinch.r.height / 2; view.z = z; view.x = (cx - pinch.cx) + ox - (ox - pinch.x) * z / pinch.z; view.y = (cy - pinch.cy) + oy - (oy - pinch.y) * z / pinch.z; place(); }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (mode === 'draw' && eng.cur) { if (e.type === 'pointercancel' && moved < 12) eng.cancel(); else commit(); mode = null; } else if (mode === 'tap') { mode = null; if (e.type === 'pointerup' && moved < 28 && Date.now() - lastFill > 60) { lastFill = Date.now(); const [x, y] = [Math.round((sx - rect.left) / rect.width * eng.w), Math.round((sy - rect.top) / rect.height * eng.h)]; const op = { t: 'f', x: Math.max(0, Math.min(eng.w - 1, x)), y: Math.max(0, Math.min(eng.h - 1, y)), g: ui.k === 'big' ? 1 : 0, c: col() }; if (eng.apply(op)) { eng.push(op); pop(); changed(); } } } if (!pts.size) mode = null; };
  const commit = () => { eng.push(eng.end()); changed(); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('wheel', e => { e.preventDefault(); if (busy) return; view.z = Math.max(1, Math.min(6, view.z * (e.deltaY < 0 ? 1.15 : .87))); place(); }, { passive: false });
}


async function openPic(id) { await start(id, await DB.get(id)); }
async function openFree(rec) { if (rec) return start(rec.id, rec); const land = innerWidth > innerHeight; await start('free-' + Date.now(), null, land ? { w: 1440, h: 1080 } : { w: 1120, h: 1400 }); }
async function start(id, rec, dim) {
  if (!ui) buildDraw(); busy = true; const free = id.startsWith('free'); W = Object.assign({ id, free, bg: 0 }, dim || {}, wall0(), rec || {}); W.free = free; dirty = false; ui.src = false; show('draw', ui.root); ui.root.classList.toggle('lefty', set.left); ui.load.classList.add('on'); view = { z: 1, x: 0, y: 0 }; layout(); await wait(40);
  try { await loadInto(eng, id, W); } catch (e) { busy = false; W = null; ui.load.classList.remove('on'); toast('找不到這張圖'); return mine(); }
  setBg(); layout(); if (rec) await eng.restore(rec); ui.k = set.tool || 'big'; if (free) ui.k = isBrush(ui.k) ? ui.k : 'p'; else if (eng.pic.solo && ui.k === 'small') ui.k = 'big'; ui.last = ui.k === 'eraser' ? 'big' : ui.k; peek(false); ui.load.classList.remove('on'); busy = false; paint(); layout();
  if (free && !rec) chooseBg(); else say(free ? '繼續畫吧' : id.startsWith('my-') ? '開始上色吧' : ART.build(id).name);
}
function setBg() { ui.bg.width = eng.w * .75; ui.bg.height = eng.h * .75; bgPaint(W.free ? W.bg : 0, ui.bg.getContext('2d'), ui.bg.width, ui.bg.height); }
function chooseBg() { const g = el('div', 'bgs'); let o; BG.forEach(([n], i) => { const c = document.createElement('canvas'); c.width = c.height = 240; bgPaint(i, c.getContext('2d'), 240, 240); const b = btn('bgb', `<span>${n}</span>`, n, () => { W.bg = i; setBg(); o.shut(); }); b.prepend(c); g.append(b); }); o = sheet('bgv', [el('h2', '', '選一張畫紙'), g]); say('選一張畫紙'); }

/* 自動儲存 */
let saving = Promise.resolve();
function save(full = true) {
  if (!W || !eng || !dirty || eng.cur || replaying) return saving; clearTimeout(saveT); dirty = false; const w = W, r = { id: w.id, free: w.free, bg: w.bg, w: eng.w, h: eng.h, ops: eng.ops.slice(), pos: eng.pos, done: w.done, t: Date.now(), cp: 0, blob: null, thumb: w.thumb }; if (!r.pos && !r.ops.length) return saving;
  if (full) { const c = eng.flat(440, w.free ? (x, a, b) => bgPaint(w.bg, x, a, b) : null); w.thumb = r.thumb = c.toDataURL('image/jpeg', .8); if (r.pos > 25) { r.blob = eng.color.toDataURL('image/png'); r.cp = r.pos; } }
  w.t = r.t; return saving = saving.then(() => DB.put(r)).catch(() => { });
}
async function leave() { if (ui && ui.root.isConnected && W) { replaying = false; if (eng.cur) { eng.push(eng.end()); dirty = true; } save(); await saving; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (eng && eng.cur) { eng.push(eng.end()); dirty = true; } save(false); try { speechSynthesis.cancel(); } catch (e) { } } }); window.addEventListener('pagehide', () => save(false));

/* ───── 完成 ───── */
async function finish() {
  if (busy || eng.cur) return; if (!eng.pos) { toast('先塗一點顏色吧'); return; } W.done = true; dirty = true; save(); fit(); const c = eng.flat(1100, W.free ? (x, a, b) => bgPaint(W.bg, x, a, b) : null); c.className = 'fin'; const fr = el('div', 'frame'); fr.append(c, el('span', 'cap', nameOf(W) + '　' + today()));
  const conf = el('div', 'conf'); for (let i = 0; i < 44; i++) { const q = el('i'); q.style.cssText = `left:${(i * 61) % 100}%;background:${PAL[i % 8][0]};animation-delay:${(i * 37 % 100) / 90}s;animation-duration:${2.4 + (i * 17 % 10) / 6}s`; conf.append(q); }
  const o = el('div', 'finish'), row = el('div', 'row'); row.append(btn('fb', ic.play + '<span>看我怎麼畫</span>', '看我怎麼畫', () => replay()), btn('fb', ic.brush + '<span>再改一下</span>', '再改一下', () => { o.remove(); }), btn('fb', ic.next + '<span>畫別張</span>', '畫別張', async () => { const w = W; await leave(); if (w.free) return home(); if (w.id.startsWith('my-')) return mine(); const [t] = w.id.split('.'); gallery(ART.themes.find(q => q.id === t), 0); }), btn('fb', ic.home + '<span>回首頁</span>', '回首頁', home)); o.append(conf, fr, row); app.append(o); tada(); setTimeout(() => say(['好漂亮！', '你畫得真棒！', '哇，好可愛！'][Math.random() * 3 | 0]), 500);
  async function replay() { o.hidden = true; ui.root.classList.add('rp'); replaying = true; layout(); const stopB = btn('sq stop', ic.close, '關掉', () => { replaying = false; }); ui.root.append(stopB); const ms = Math.min(15000, Math.max(3000, eng.pos * 450)); await eng.replay(ms, () => !replaying); await wait(replaying ? 700 : 0); replaying = false; stopB.remove(); ui.root.classList.remove('rp'); layout(); o.hidden = false; }
}

/* ───── 作品牆 ───── */
async function wall(page = 0) {
  if (typeof page !== 'number') page = 0; const all = (await DB.all()).filter(w => w.thumb), per = 6, pages = Math.max(1, Math.ceil(all.length / per)), g = el('div', 'pics hang'); all.slice(page * per, page * per + per).forEach(w => { const n = nameOf(w), b = btn('pic', '', n, () => w.free ? openFree(w) : openPic(w.id)); const im = new Image(); im.src = w.thumb; im.alt = ''; b.append(im, el('span', 'nm', n)); if (w.done) b.append(el('span', 'badge', ic.done)); g.append(b); }); if (!all.length) g.append(el('p', 'empty', '還沒有作品，<br>先去畫一張吧！'));
  const nav = el('div', 'nav'); if (pages > 1) { const p = btn('sq', ic.prev, '上一頁', () => wall(page - 1)), q = btn('sq', ic.next, '下一頁', () => wall(page + 1)); p.disabled = !page; q.disabled = page >= pages - 1; const d = el('div', 'dots'); for (let i = 0; i < Math.min(pages, 12); i++) d.append(el('i', i === page ? 'on' : '')); nav.append(p, d, q); } show('gallery', bar(homeBtn(), '作品牆'), g, nav);
}

/* ───── 家長區 ───── */
function gate() { const a = 12 + (Math.random() * 37 | 0), b = 13 + (Math.random() * 36 | 0); let v = ''; const out = el('div', 'ans', '？'), pad = el('div', 'pad'); let o; const upd = () => { out.textContent = v || '？'; if (v.length === String(a + b).length) { if (+v === a + b) { o.shut(); parents(); } else { out.classList.add('no'); setTimeout(() => { v = ''; out.classList.remove('no'); upd(); }, 500); } } }; for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '清除', '0', '取消']) pad.append(btn('key', k, k, () => { if (k === '取消') return o.shut(); if (k === '清除') v = ''; else if (v.length < 3) v += k; upd(); }, false)); o = sheet('gate', [el('h2', '', '家長請作答'), el('p', 'q', `${a} ＋ ${b} ＝`), out, pad]); }
async function parents() {
  const p = el('div', 'par'); const seg = (label, opts, get, put) => { const r = el('div', 'line'); r.append(el('span', '', label)); const s = el('div', 'seg'); opts.forEach(([v, n]) => { const b = btn(get() === v ? 'on' : '', n, label + n, () => { put(v); keep(); s.querySelectorAll('.b').forEach(q => q.classList.toggle('on', q === b)); }, false); s.append(b); }); r.append(s); return r; };
  const box1 = el('section', '', '<h3>設定</h3>'); box1.append(seg('休息提醒', [[0, '不提醒'], [15, '15 分'], [20, '20 分'], [30, '30 分']], () => set.rest, v => { set.rest = v; used = 0; }), seg('語音與音效', [[true, '開'], [false, '關']], () => set.voice, v => set.voice = v), seg('慣用手', [[false, '右手'], [true, '左手']], () => set.left, v => set.left = v));
  const box2 = el('section', '', '<h3>讓孩子不會滑出遊戲</h3><ol><li>到 iPad 或 iPhone 的「設定 → 輔助使用 → 引導使用模式」，打開並設定密碼。</li><li>回到這個遊戲，連按三下側邊按鈕（iPhone）、頂端按鈕（iPad）或 Home 鍵（舊機種），再點「開始」。</li><li>結束時再連按三下，輸入密碼。iOS 18 以前的版本是連按兩下。</li></ol>');
  const box3 = el('section', '', '<h3>作品</h3><p>作品和匯入的圖片只存在這台裝置，不會上傳。移除主畫面的圖示會一併刪除，請記得匯出喜歡的作品。</p>'), g = el('div', 'works'); box3.append(g); for (const w of await DB.all()) { if (!w.thumb) continue; const c = el('div', 'wk'), im = new Image(); im.src = w.thumb; im.alt = ''; let arm = 0; const d = btn('txt', '刪除', '刪除', async () => { if (Date.now() - arm > 3000) { arm = Date.now(); d.textContent = '再按一次'; setTimeout(() => d.textContent = '刪除', 3000); return; } await DB.del(w.id); if (W && W.id === w.id) W = null; c.remove(); }, false); c.append(im, el('span', '', nameOf(w)), btn('txt go', '匯出', '匯出', (e, b) => exportWork(w, b), false), d); g.append(c); } if (!g.children.length) g.append(el('p', '', '目前沒有作品。'));
  p.append(box1, box2, box3, el('p', 'ver', '彩彩畫畫屋 ' + VERSION + '・不收集任何資料')); show('parents', bar(homeBtn(), '家長區'), p);
}
async function exportWork(w, b) { b.textContent = '處理中'; await wait(30); const host = el('div'); const e = new Engine(host, 1920); await loadInto(e, w.id, w); await e.restore(w); const c = e.flat(1920, w.free ? (x, a, d) => bgPaint(w.bg, x, a, d) : null); const blob = await new Promise(r => c.toBlob(r, 'image/png')); for (const k of ['color', 'line', 'base', 'sc', 'tmp', 'mask']) e[k].width = 0; for (const s of e.snaps) s.c.width = 0; const name = nameOf(w) + '.png'; b.textContent = '儲存圖片'; const go = async () => { const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (q) { if (q.name === 'NotAllowedError') return; } } else { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); } }; const n = b.cloneNode(true); b.replaceWith(n); n.addEventListener('click', go); }

/* ───── 休息提醒 ───── */
let used = 0, resting = false, act = 0; document.addEventListener('pointerdown', () => { act = Date.now(); }, true);
setInterval(() => { if (document.hidden || resting || !set.rest || Date.now() - act > 60000) return; used += 5; if (used >= set.rest * 60 && !(eng && eng.cur) && !replaying) rest(); }, 5000);
function rest() { resting = true; save(); const c = picCanvas('animal.2.1', 420, 'color', { fur: '#fff', belly: '#ffe3ea' }); const b = btn('wide', '家長長按繼續', '繼續', () => { }, false); const o = sheet('rest', [c, el('h2', '', '眼睛休息一下'), el('p', '', '看看窗外遠遠的地方。<br>你的畫已經存好了。'), b]); hold(b, 3000, () => { o.shut(); resting = false; used = 0; }, () => toast('請家長長按三秒')); say('眼睛休息一下，看看遠遠的地方'); }

/* ───── 避免誤觸造成的縮放、選字、選單 ───── */
for (const k of ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dragstart']) document.addEventListener(k, e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('.scroll,.par,.themes,input')) e.preventDefault(); }, { passive: false }); let lt = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (n - lt < 320 && !e.target.closest('button,input')) e.preventDefault(); lt = n; }, { passive: false });
new ResizeObserver(() => layout()).observe(document.documentElement); addEventListener('resize', () => { layout(); }); history.pushState(null, ''); addEventListener('popstate', () => { history.pushState(null, ''); if (!app.classList.contains('s-home')) home(); });

(async () => { await DB.open(); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { } await home(); if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const had = !!navigator.serviceWorker.controller; let fresh = false; const swap = () => { if (fresh && app.classList.contains('s-home') && !adding && !resting) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; swap(); } }); new MutationObserver(swap).observe(app, { attributes: true, attributeFilter: ['class'] });
  const reg = await navigator.serviceWorker.register('sw.js').catch(() => null); document.addEventListener('visibilitychange', () => { if (!document.hidden && reg) reg.update().catch(() => { }); });
} })();
window.__app = { addFiles, mine, get ui() { return ui; }, get eng() { return eng; }, get W() { return W; }, DB, set, openPic, home, save, get saving() { return saving; } };
})();
