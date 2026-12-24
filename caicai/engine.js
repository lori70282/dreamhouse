/* 畫布引擎：分區、填色、筆刷、上一步、重播 */
(function (root) {
'use strict';
let N = 1280, M = 1280; // 目前畫布寬、高（在引擎內切換）
const mk = (w, h, read) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; c.x = c.getContext('2d', read ? { willReadFrequently: true } : undefined); return c; };
let noise = null;
function crayonTile() { if (noise) return noise; const c = mk(128), d = c.x.createImageData(128, 128); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s / 2147483647; d.data[i + 3] = v < .2 ? 40 : v < .42 ? 150 : 255; } c.x.putImageData(d, 0, 0); return noise = c; }
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/* 由線稿找出每個封閉區塊；太小的碎片併入鄰居 */
function segment(pic) {
  N = M = 1280;
  const c = mk(N, N, true); c.x.fillStyle = '#fff'; c.x.fillRect(0, 0, N, N); root.ART.draw(c.x, pic, N, 'line');
  const px = c.x.getImageData(0, 0, N, N).data, T = N * N, lab = new Uint16Array(T), stack = new Int32Array(T); const reg = [null];
  const open = i => lab[i] === 0 && px[i * 4] > 150;
  for (let s = 0; s < T; s++) {
    if (!open(s)) continue; const id = reg.length; if (id > 65000) break; let sp = 0, area = 0, x0 = N, y0 = N, x1 = 0, y1 = 0; stack[sp++] = s; lab[s] = id;
    while (sp) { const i = stack[--sp], x = i % N, y = (i / N) | 0; area++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && open(i - 1)) { lab[i - 1] = id; stack[sp++] = i - 1; } if (x < N - 1 && open(i + 1)) { lab[i + 1] = id; stack[sp++] = i + 1; } if (y > 0 && open(i - N)) { lab[i - N] = id; stack[sp++] = i - N; } if (y < N - 1 && open(i + N)) { lab[i + N] = id; stack[sp++] = i + N; } }
    reg.push({ id, area, x0, y0, x1, y1, cnt: {} });
  }
  // 群組：看每區塊大多數像素屬於哪個部位
  c.x.fillStyle = '#000'; c.x.setTransform(1, 0, 0, 1, 0, 0); c.x.fillRect(0, 0, N, N); root.ART.draw(c.x, pic, N, 'group'); const gp = c.x.getImageData(0, 0, N, N).data;
  for (let i = 0; i < T; i += 3) { const r = reg[lab[i]]; if (r) { const g = gp[i * 4]; r.cnt[g] = (r.cnt[g] || 0) + 1; } }
  for (const r of reg) if (r) { let b = 0, g = 0; for (const k in r.cnt) if (r.cnt[k] > b) { b = r.cnt[k]; g = +k; } r.g = g; r.keep = r.area >= 110 && g !== 255; delete r.cnt; }
  // 把線條底下也歸給最近的區塊，填色才不會露白邊
  let head = 0, tail = 0; const q = stack;
  for (let i = 0; i < T; i++) { const r = reg[lab[i]]; if (r && !r.keep) lab[i] = 0; }
  for (let i = 0; i < T; i++) if (lab[i]) { const x = i % N; if ((x > 0 && !lab[i - 1]) || (x < N - 1 && !lab[i + 1]) || (i >= N && !lab[i - N]) || (i < T - N && !lab[i + N])) q[tail++] = i; }
  while (head < tail) { const i = q[head++], x = i % N, v = lab[i]; const go = j => { if (!lab[j]) { lab[j] = v; const r = reg[v], a = j % N, b = (j / N) | 0; if (a < r.x0) r.x0 = a; if (a > r.x1) r.x1 = a; if (b < r.y0) r.y0 = b; if (b > r.y1) r.y1 = b; q[tail++] = j; } }; if (x > 0) go(i - 1); if (x < N - 1) go(i + 1); if (i >= N) go(i - N); if (i < T - N) go(i + N); }
  c.width = 0; return { lab, reg, count: reg.filter(r => r && r.keep).length };
}

/* 匯入的圖：由存好的分區圖建立區塊資料 */
function segFromLab(lab, w, h, grp, solo) { const reg = [null]; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const v = lab[i]; if (!v) continue; const r = reg[v] || (reg[v] = { id: v, area: 0, x0: w, y0: h, x1: 0, y1: 0, g: solo ? -v : grp[v], keep: true }); r.area++; if (x < r.x0) r.x0 = x; if (x > r.x1) r.x1 = x; if (y < r.y0) r.y0 = y; if (y > r.y1) r.y1 = y; } return { lab, reg, count: reg.filter(Boolean).length }; }

class Engine {
  constructor(host, lineRes) { this.host = host; this.LN = lineRes; this.w = this.h = 1280; this.color = mk(1280); this.line = mk(8); this.base = mk(1280); this.sc = mk(1280); this.tmp = mk(1280); this.mask = mk(1280); this.pool = []; this.seg = null; this.src = null; this.reset(); this.color.className = 'lay'; this.line.className = 'lay'; host.append(this.color, this.line); }
  reset() { this.ops = []; this.pos = 0; for (const s of this.snaps || []) this.pool.push(s.c); this.snaps = []; this.pin = null; this.cur = null; this.color.x.clearRect(0, 0, N, M); }
  size(w, h) { N = w; M = h; if (this.w === w && this.h === h) return; this.w = w; this.h = h; for (const k of ['color', 'base', 'sc', 'tmp', 'mask']) { this[k].width = w; this[k].height = h; } for (const c of this.pool) c.width = 0; this.pool = []; this.pat = null; }
  use() { N = this.w; M = this.h; }
  /* 自由畫 */
  blank(w, h) { this.size(w, h); this.reset(); this.pic = null; this.seg = null; this.src = null; this.line.width = this.line.height = 8; }
  /* 匯入的圖 */
  loadImport(d) { this.size(d.w, d.h); this.reset(); this.pic = d; this.maskId = 0; this.src = d.src; this.line.width = d.line.width; this.line.height = d.line.height; this.line.x.drawImage(d.line, 0, 0); this.seg = segFromLab(d.lab, d.w, d.h, d.grp, d.solo); }
  load(pic) {
    this.size(1280, 1280); this.reset(); this.pic = pic; this.src = null; const L = this.line, x = L.x; L.width = L.height = this.LN;
    // 線稿層：白底黑線轉成透明底黑線，永遠在最上面
    const t = mk(this.LN, this.LN, true); t.x.fillStyle = '#fff'; t.x.fillRect(0, 0, this.LN, this.LN); root.ART.draw(t.x, pic, this.LN, 'line'); const d = t.x.getImageData(0, 0, this.LN, this.LN), a = d.data; for (let i = 0; i < a.length; i += 4) { a[i + 3] = 255 - a[i]; a[i] = 43; a[i + 1] = 42; a[i + 2] = 51; } x.putImageData(d, 0, 0); root.ART.draw(x, pic, this.LN, 'shine'); t.width = 0;
    this.seg = segment(pic);
  }
  at(x, y) { x = Math.max(0, Math.min(N - 1, x | 0)); y = Math.max(0, Math.min(M - 1, y | 0)); return this.seg ? this.seg.lab[y * N + x] : 0; }
  /* ── 填色 ── */
  regionMask(cv, test, r, rgb) { const w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1, im = cv.x.createImageData(w, h), d = im.data, lab = this.seg.lab; for (let y = 0; y < h; y++) { let i = (y + r.y0) * N + r.x0, o = y * w * 4; for (let x = 0; x < w; x++, i++, o += 4) if (test(lab[i])) { d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255; } } cv.x.clearRect(0, 0, N, M); cv.x.putImageData(im, r.x0, r.y0); }
  fill(op) {
    this.use();
    if (!this.seg) return this.flood(op); const id = this.at(op.x, op.y); if (!id) return false; const rg = this.seg.reg; let set = null, b = Object.assign({}, rg[id]);
    if (op.g) { const g = rg[id].g; set = new Uint8Array(rg.length); for (const r of rg) if (r && r.keep && r.g === g) { set[r.id] = 1; b.x0 = Math.min(b.x0, r.x0); b.y0 = Math.min(b.y0, r.y0); b.x1 = Math.max(b.x1, r.x1); b.y1 = Math.max(b.y1, r.y1); } }
    const own = op.c === 'src' && this.src; this.regionMask(this.tmp, set ? v => set[v] : v => v === id, b, own ? [0, 0, 0] : hex(op.c === 'src' ? '#ffffff' : op.c)); if (own) { const t = this.tmp.x; t.save(); t.globalCompositeOperation = 'source-in'; t.drawImage(this.src, 0, 0, N, M); t.restore(); } this.color.x.drawImage(this.tmp, 0, 0); return true;
  }
  flood(op) { // 自由畫：沒有分區圖，邊界外擴 3px 補起小縫
    const c = mk(N, M, true); c.x.drawImage(this.color, 0, 0); const px = new Uint32Array(c.x.getImageData(0, 0, N, M).data.buffer), T = N * M, sx = Math.max(0, Math.min(N - 1, op.x | 0)), sy = Math.max(0, Math.min(M - 1, op.y | 0)), S = px[sy * N + sx], sa = S >>> 24, empty = sa < 40; const G = 3;
    const same = v => { const a = v >>> 24; if (empty) return a < 90; if (a < 90) return false; return Math.abs((v & 255) - (S & 255)) + Math.abs((v >> 8 & 255) - (S >> 8 & 255)) + Math.abs((v >> 16 & 255) - (S >> 16 & 255)) < 70; };
    const wall = new Uint8Array(T), t2 = new Uint8Array(T); for (let i = 0; i < T; i++) if (!same(px[i])) wall[i] = 1;
    const dil = (src, dst, r) => { const m = new Uint8Array(T); for (let y = 0; y < M; y++) { let last = -99; const o = y * N; for (let x = 0; x < N; x++) { if (src[o + x]) last = x; if (x - last <= r) m[o + x] = 1; } last = 9999; for (let x = N - 1; x >= 0; x--) { if (src[o + x]) last = x; if (last - x <= r) m[o + x] = 1; } } for (let x = 0; x < N; x++) { let last = -99; for (let y = 0; y < M; y++) { if (m[y * N + x]) last = y; if (y - last <= r) dst[y * N + x] = 1; } last = 9999; for (let y = M - 1; y >= 0; y--) { if (m[y * N + x]) last = y; if (last - y <= r) dst[y * N + x] = 1; } } };
    dil(wall, t2, G); let seed = sy * N + sx; let W = t2; if (W[seed]) W = wall; const out = new Uint8Array(T), st = new Int32Array(T); let sp = 0; st[sp++] = seed; out[seed] = 1; while (sp) { const i = st[--sp], x = i % N; if (x > 0 && !W[i - 1] && !out[i - 1]) { out[i - 1] = 1; st[sp++] = i - 1; } if (x < N - 1 && !W[i + 1] && !out[i + 1]) { out[i + 1] = 1; st[sp++] = i + 1; } if (i >= N && !W[i - N] && !out[i - N]) { out[i - N] = 1; st[sp++] = i - N; } if (i < T - N && !W[i + N] && !out[i + N]) { out[i + N] = 1; st[sp++] = i + N; } }
    const fin = new Uint8Array(T); dil(out, fin, W === t2 ? G + (empty ? 2 : 1) : 1); const im = c.x.createImageData(N, M), d = new Uint32Array(im.data.buffer), [r, g, b] = hex(op.c), V = (255 << 24 | b << 16 | g << 8 | r) >>> 0; for (let i = 0; i < T; i++) if (fin[i]) d[i] = V; c.x.putImageData(im, 0, 0);
    const X = this.color.x; X.save(); X.globalCompositeOperation = empty ? 'destination-over' : 'source-over'; X.drawImage(c, 0, 0); X.restore(); c.width = 0; return true;
  }
  /* ── 筆刷 ── */
  begin(op) { this.use(); this.cur = op; this.k = 0; this.base.x.clearRect(0, 0, N, M); this.base.x.drawImage(this.color, 0, 0); this.sc.x.clearRect(0, 0, N, M); this.useMask = false; if (op.m && this.seg) { const id = this.at(op.p[0], op.p[1]); if (id) { this.useMask = true; if (this.maskId !== id || this.maskPic !== this.pic) { this.regionMask(this.mask, v => v === id, this.seg.reg[id], [0, 0, 0]); this.maskId = id; this.maskPic = this.pic; } } } this.dist = 0; this.dot(op.p[0], op.p[1]); }
  dot(x, y) { const o = this.cur, s = this.sc.x; s.fillStyle = this.ink(); s.beginPath(); s.arc(x, y, o.w / 2, 0, 7); s.fill(); this.comp(x - o.w, y - o.w, x + o.w, y + o.w); }
  ink() { const o = this.cur; return o.b === 'r' ? `hsl(${(this.dist * .45) % 360} 95% 62%)` : o.b === 'e' || o.c === 'src' ? '#000' : o.c; }
  grow(last) { // 畫出新增的線段（二次曲線平滑）
    const o = this.cur, p = o.p, n = p.length / 2, s = this.sc.x; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; s.lineCap = s.lineJoin = 'round'; s.lineWidth = o.w;
    const ex = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    for (; this.k < n - 2; this.k++) { const i = this.k * 2, ax = this.k ? (p[i] + p[i + 2]) / 2 : p[0], ay = this.k ? (p[i + 1] + p[i + 3]) / 2 : p[1], bx = (p[i + 2] + p[i + 4]) / 2, by = (p[i + 3] + p[i + 5]) / 2; this.dist += Math.hypot(bx - ax, by - ay); s.strokeStyle = this.ink(); s.beginPath(); s.moveTo(ax, ay); s.quadraticCurveTo(p[i + 2], p[i + 3], bx, by); s.stroke(); ex(ax, ay); ex(bx, by); ex(p[i + 2], p[i + 3]); }
    if (last && n > 1) { const i = (n - 2) * 2, ax = n > 2 ? (p[i] + p[i + 2]) / 2 : p[0], ay = n > 2 ? (p[i + 1] + p[i + 3]) / 2 : p[1]; s.strokeStyle = this.ink(); s.beginPath(); s.moveTo(ax, ay); s.lineTo(p[i + 2], p[i + 3]); s.stroke(); ex(ax, ay); ex(p[i + 2], p[i + 3]); }
    if (x1 >= x0) this.comp(x0 - o.w, y0 - o.w, x1 + o.w, y1 + o.w);
  }
  comp(x0, y0, x1, y1) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(N, Math.ceil(x1)); y1 = Math.min(M, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return; const o = this.cur, X = this.color.x, t = this.tmp.x;
    t.save(); t.beginPath(); t.rect(x0, y0, w, h); t.clip(); t.clearRect(x0, y0, w, h); t.drawImage(this.sc, x0, y0, w, h, x0, y0, w, h); t.globalCompositeOperation = 'destination-in'; if (this.useMask) t.drawImage(this.mask, x0, y0, w, h, x0, y0, w, h); if (o.b === 'c') { t.fillStyle = this.pat || (this.pat = t.createPattern(crayonTile(), 'repeat')); t.fillRect(x0, y0, w, h); } if (o.c === 'src' && this.src && o.b !== 'e' && o.b !== 'r') { t.globalCompositeOperation = 'source-in'; t.drawImage(this.src, 0, 0, N, M); } t.restore();
    X.save(); X.clearRect(x0, y0, w, h); X.drawImage(this.base, x0, y0, w, h, x0, y0, w, h); if (o.b === 'e') X.globalCompositeOperation = 'destination-out'; if (o.b === 'w') X.globalAlpha = .42; X.drawImage(this.tmp, x0, y0, w, h, x0, y0, w, h); X.restore();
  }
  end() { this.grow(true); const o = this.cur; this.cur = null; return o; }
  cancel() { this.color.x.clearRect(0, 0, N, M); this.color.x.drawImage(this.base, 0, 0); this.cur = null; }
  /* ── 紀錄 ── */
  apply(op) { this.use(); if (op.t === 'f') return this.fill(op); if (op.t === 'x') { this.color.x.clearRect(0, 0, N, M); return true; } this.begin(op); this.end(); return true; }
  push(op) { this.ops.length = this.pos; for (; this.snaps.length && this.snaps[this.snaps.length - 1].i > this.pos;) this.pool.push(this.snaps.pop().c); if (this.pin && this.pin.i > this.pos) this.pin = null; this.ops.push(op); this.pos++; if (this.pos % 10 === 0) this.snap(); }
  snap() { if (this.snaps.some(s => s.i === this.pos)) return; const c = this.pool.pop() || mk(N, M); c.x.clearRect(0, 0, N, M); c.x.drawImage(this.color, 0, 0); this.snaps.push({ i: this.pos, c }); this.snaps.sort((a, b) => a.i - b.i); if (this.snaps.length > 6) this.pool.push(this.snaps.shift().c); }
  go(to) { this.use(); let s = null; for (const k of this.snaps) if (k.i <= to) s = k; if (this.pin && this.pin.i <= to && (!s || this.pin.i > s.i)) s = this.pin; this.color.x.clearRect(0, 0, N, M); if (s) this.color.x.drawImage(s.c, 0, 0); for (let i = s ? s.i : 0; i < to; i++) { this.apply(this.ops[i]); this.pos = i + 1; if (this.pos % 10 === 0 && to - this.pos < 40) this.snap(); } this.pos = to; }
  undo() { if (!this.pos) return false; this.go(this.pos - 1); return true; }
  redo() { if (this.pos >= this.ops.length) return false; this.apply(this.ops[this.pos]); this.pos++; if (this.pos % 10 === 0) this.snap(); return true; }
  async restore(rec) { this.ops = rec.ops || []; const to = rec.pos || 0; if (rec.blob && rec.cp > 0 && rec.cp <= to) { try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = rec.blob; }); const c = mk(N, M); c.x.drawImage(im, 0, 0); this.pin = { i: rec.cp, c }; } catch (e) { this.pin = null; } } this.go(to); }
  /* 完成圖 */
flat(size, bg) { const f = size / Math.max(this.w, this.h), W = Math.round(this.w * f), H = Math.round(this.h * f), c = mk(W, H); c.x.fillStyle = '#fff'; c.x.fillRect(0, 0, W, H); if (bg) bg(c.x, W, H); c.x.imageSmoothingQuality = 'high'; c.x.drawImage(this.color, 0, 0, W, H); if (this.line.width > 8) c.x.drawImage(this.line, 0, 0, W, H); return c; }
  async replay(ms, stop) { this.use(); const total = this.ops.slice(0, this.pos), pts = total.reduce((a, o) => a + (o.p ? o.p.length / 2 + 3 : 14), 0), rate = Math.max(1, pts / (ms / 16.7)); const fr = () => new Promise(r => requestAnimationFrame(r)); this.color.x.clearRect(0, 0, N, M); let bud = 0; for (const o of total) { if (stop()) break; if (o.t !== 's') { this.apply(o); bud -= 14; while (bud < 0) { await fr(); if (stop()) break; bud += rate; } continue; } const full = o.p, live = Object.assign({}, o, { p: full.slice(0, 2) }); this.begin(live); let i = 2; while (i < full.length && !stop()) { const take = Math.max(2, Math.floor(bud) * 2); live.p.push(...full.slice(i, i + take)); i += take; this.grow(false); bud -= take / 2; while (bud < 1) { await fr(); if (stop()) break; bud += rate; } } this.end(); bud -= 3; } this.go(this.pos); }
}
root.ENGINE = { Engine, segment, mk };
})(window);
