// 새로 넣는 상품은 다른 물건과 겹치지 않는 자리부터 찾아요 (앞쪽 가운데부터)
function freeSpot(p){
  const T = S.tank, hw = p.w / 2, hd = p.d / 2;
  const boxes = S.placed.map(o => {
    const q = prod(o.pid);
    if (!q || q.type === 'bg' || q.type === 'lamp' || q.type === 'filter' || q.hang || q.surface) return null;
    const r = o.rot * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)), sw = (c * q.w + s * q.d) / 2, sd = (s * q.w + c * q.d) / 2;
    return [o.x - sw, o.x + sw, o.z - sd, o.z + sd];
  }).filter(Boolean);
  const mx = Math.max(T.w / 2 - hw - 1, 0), mz = Math.max(T.d / 2 - hd - 1, 0);
  for (let fz = 1; fz >= -1; fz -= 0.25) for (const fx of [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1, -1]) {
    const x = fx * mx, z = fz * mz;
    if (!boxes.some(([a, b, c, d]) => x + hw > a && x - hw < b && z + hd > c && z - hd < d)) return {x, z};
  }
  return {x:0, z:0};
}
function removeProduct(pid){
  push();
  S.placed = S.placed.filter(o => o.pid !== pid);
  S.lib = S.lib.filter(p => p.id !== pid);
  if (SAMPLES.some(s => s.id === pid)) { S.gone = S.gone || []; S.gone.push(pid); }
  // 캡처로 넣은 상품은 모든 수조가 같이 쓰는 거라 지우면 다른 수조에서도 빠져요
  if (UPRODS.some(s => s.id === pid)) { UPRODS = UPRODS.filter(s => s.id !== pid); saveProds(); OWNED.delete(pid); saveOwned(); }
  if (S.subst === pid) { S.subst = null; buildTank(); }
  if (!S.placed.some(o => o.uid === S.sel)) S.sel = null;
  rebuild(); refresh(); save();
}
function undo(){
  if (!hist.length) return;
  S.placed = JSON.parse(hist.pop());
  S.placed = S.placed.filter(o => prod(o.pid));
  if (!S.placed.some(o => o.uid === S.sel)) S.sel = null;
  rebuild(); refresh(); save();
}

const TEX = {};
function cv(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rnd(seed){ let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
function hash(str){ let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function ctex(c, srgb){
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.encoding = THREE.sRGBEncoding;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = three.aniso;
  return t;
}
function M(o){
  const opts = Object.assign({}, o);
  if (typeof opts.color === 'number') opts.color = new THREE.Color(opts.color).convertSRGBToLinear();
  return new THREE.MeshStandardMaterial(opts);
}
function sandCanvas(){
  const n = 512, c = cv(n, n), g = c.getContext('2d'), r = rnd(7);
  g.fillStyle = '#e7dfcf'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 26000; i++) { const v = 196 + r() * 54 | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 18})`; g.fillRect(r() * n, r() * n, 1 + r() * 1.4, 1 + r() * 1.4); }
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.7 ? 'rgba(70,64,56,0.8)' : 'rgba(150,96,70,0.8)'; const s = 1 + r() * 1.5; g.fillRect(r() * n, r() * n, s, s); }
  return c;
}
function whiteSandCanvas(){
  const n = 512, c = cv(n, n), g = c.getContext('2d'), r = rnd(9);
  g.fillStyle = '#f1f0ec'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 30000; i++) { const v = 222 + r() * 33 | 0; g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(r() * n, r() * n, 1 + r() * 1.2, 1 + r() * 1.2); }
  for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(150,146,138,0.55)'; const s = 1 + r(); g.fillRect(r() * n, r() * n, s, s); }
  return c;
}
function resinBarkCanvas(){
  const w = 1024, h = 640, c = cv(w, h), g = c.getContext('2d'), r = rnd(23);
  g.fillStyle = '#2a1c10'; g.fillRect(0, 0, w, h);
  const ridge = (cols, n, wmin, wmax, a) => {
    for (let i = 0; i < n; i++) {
      g.strokeStyle = cols[r() * cols.length | 0]; g.globalAlpha = a; g.lineWidth = wmin + r() * (wmax - wmin); g.lineCap = 'round';
      let x = r() * w, y = r() * h; const len = 60 + r() * 260, ph = r() * 6; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < len; s += 12) { x += 12; y += Math.sin(s * 0.05 + ph) * 2.2 + (r() - 0.5) * 2; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  ridge(['#5a3d1f', '#6b4a24', '#4a3119'], 520, 6, 18, 0.9);
  ridge(['#a57a33', '#c4953f', '#8a6629', '#d8ae55'], 420, 2, 8, 0.85);
  ridge(['#140d07'], 300, 1, 3, 0.8);
  for (let i = 0; i < 46; i++) {
    const x = r() * w, y = r() * h, rad = 10 + r() * 34, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(78,112,40,0.85)'); gr.addColorStop(0.7, 'rgba(66,98,34,0.4)'); gr.addColorStop(1, 'rgba(66,98,34,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  return c;
}
function barkCanvas(){
  const w = 512, h = 256, c = cv(w, h), g = c.getContext('2d'), r = rnd(11);
  g.fillStyle = '#5e4329'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 280; i++) {
    g.strokeStyle = r() < 0.55 ? 'rgba(36,24,12,0.6)' : 'rgba(150,112,70,0.35)';
    g.lineWidth = 1 + r() * 3.5; g.beginPath();
    let x = r() * w, y = -4; g.moveTo(x, y);
    while (y < h + 4) { y += 6 + r() * 14; x += (r() - 0.5) * 7; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 30; i++) {
    const x = r() * w, y = r() * h, rad = 8 + r() * 36, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(116,146,58,0.9)'); gr.addColorStop(0.6, 'rgba(98,128,48,0.5)'); gr.addColorStop(1, 'rgba(98,128,48,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  return c;
}
function slateCanvas(){
  const n = 256, c = cv(n, n), g = c.getContext('2d'), r = rnd(5);
  g.fillStyle = '#4d555c'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 80; i++) { const v = 58 + r() * 44 | 0; g.fillStyle = `rgba(${v},${v + 6},${v + 12},0.5)`; g.fillRect(0, r() * n, n, 1 + r() * 6); }
  for (let i = 0; i < 3000; i++) { const v = 70 + r() * 70 | 0; g.fillStyle = `rgba(${v},${v},${v + 6},0.35)`; g.fillRect(r() * n, r() * n, 1, 1); }
  return c;
}
function grainCanvas(){
  const n = 256, c = cv(n, n), g = c.getContext('2d'), r = rnd(3);
  g.fillStyle = '#d6c4a0'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 12000; i++) { const a = r() * 0.2; g.fillStyle = r() < 0.5 ? `rgba(60,40,20,${a})` : `rgba(255,250,240,${a})`; g.fillRect(r() * n, r() * n, 1.5, 1.5); }
  return c;
}
function shellCanvas(){
  const w = 256, h = 128, c = cv(w, h), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4b3623'); gr.addColorStop(1, '#2d2016');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(160,124,78,0.55)'; g.lineWidth = 2;
  for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(i * w / 10, h * 0.22); g.lineTo(i * w / 10 + 5, h); g.stroke(); }
  for (const y of [h * 0.22, h * 0.58, h * 0.9]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  return c;
}
function headCanvas(){
  const c = cv(128, 64), g = c.getContext('2d');
  g.fillStyle = '#4a3f2c'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#e0bd3e'; g.fillRect(0, 24, 128, 4); g.fillRect(0, 34, 128, 3);
  return c;
}
function displayCanvas(txt){
  const c = cv(128, 48), g = c.getContext('2d');
  g.fillStyle = '#050505'; g.fillRect(0, 0, 128, 48);
  g.fillStyle = '#ff2b2b'; g.font = 'bold 30px ui-monospace, Menlo, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, 64, 26);
  return c;
}
function waterNormalCanvas(){
  const n = 256, c = cv(n, n), g = c.getContext('2d'), img = g.createImageData(n, n);
  const waves = [[3, 1, 0.6, 0.3], [1, 4, 0.5, 1.7], [5, 2, 0.25, 2.2], [2, 7, 0.15, 0.9], [7, 5, 0.1, 4.1]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * Math.PI * 2, v = y / n * Math.PI * 2;
    let dx = 0, dy = 0;
    for (const [fx, fy, a, ph] of waves) { const cs = Math.cos(fx * u + fy * v + ph) * a; dx += cs * fx; dy += cs * fy; }
    let nx = -dx * 0.08, ny = -dy * 0.08, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * n + x) * 4;
    img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const DARK = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function bgCanvas(night){
  const c = cv(8, 256), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256), dk = DARK && DARK.matches;
  const cs = night ? ['#0c0e13', '#090b0f', '#050608'] : dk ? ['#1d222b', '#161a22', '#101319'] : ['#eef0f3', '#dfe3e8', '#ccd2d9'];
  gr.addColorStop(0, cs[0]); gr.addColorStop(0.6, cs[1]); gr.addColorStop(1, cs[2]);
  g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  return c;
}
function floorCanvas(){
  const w = 1024, h = 1024, c = cv(w, h), g = c.getContext('2d'), r = rnd(31), pw = 128;
  for (let x = 0; x < w; x += pw) {
    let y = -r() * 400;
    while (y < h) {
      const len = 300 + r() * 420, t = 168 + r() * 34 | 0;
      g.fillStyle = `rgb(${t},${t - 30 | 0},${t - 66 | 0})`; g.fillRect(x, y, pw, len);
      for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${90 + r() * 40 | 0},${60 + r() * 30 | 0},${36},${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const gx = x + r() * pw; g.moveTo(gx, y); g.bezierCurveTo(gx + (r() - 0.5) * 18, y + len * 0.3, gx + (r() - 0.5) * 18, y + len * 0.7, gx + (r() - 0.5) * 10, y + len); g.stroke(); }
      g.fillStyle = 'rgba(60,40,24,0.55)'; g.fillRect(x, y, pw, 2);
      y += len;
    }
    g.fillStyle = 'rgba(60,40,24,0.6)'; g.fillRect(x, 0, 2, h);
  }
  return c;
}
function walnutCanvas(){
  const w = 512, h = 512, c = cv(w, h), g = c.getContext('2d'), r = rnd(41);
  g.fillStyle = '#3b2a1f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    g.strokeStyle = r() < 0.5 ? `rgba(24,15,9,${0.2 + r() * 0.3})` : `rgba(96,70,48,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 3;
    let y = r() * h; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= w; x += 16) { y += Math.sin(x * 0.012 + i) * 1.6 + (r() - 0.5) * 1.2; g.lineTo(x, y); }
    g.stroke();
  }
  return c;
}
function blobCanvas(){
  const n = 128, c = cv(n, n), g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.7)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, n, n); return c;
}
function ribCanvas(){
  const c = cv(64, 8), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 64, 8);
  for (let x = 0; x < 64; x += 8) { g.fillStyle = '#e0e0e0'; g.fillRect(x, 0, 4, 8); }
  return c;
}
function goldSandCanvas(){
  const n = 512, c = cv(n, n), g = c.getContext('2d'), r = rnd(13);
  g.fillStyle = '#b06c18'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 34000; i++) { const t = r(); g.fillStyle = `rgb(${180 + t * 55 | 0},${102 + t * 58 | 0},${14 + t * 30 | 0})`; g.fillRect(r() * n, r() * n, 1 + r() * 1.8, 1 + r() * 1.8); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.7 ? 'rgba(96,48,8,0.8)' : 'rgba(240,196,110,0.9)'; const s = 1 + r() * 1.6; g.fillRect(r() * n, r() * n, s, s); }
  return c;
}
function corkCanvas(){
  const w = 512, h = 512, c = cv(w, h), g = c.getContext('2d'), r = rnd(17);
  g.fillStyle = '#3a332b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) { const x = r() * w, y = r() * h, rw = 40 + r() * 140, rh = 8 + r() * 26, v = 62 + r() * 28 | 0; g.fillStyle = `rgba(${v + 10},${v},${v - 12},0.5)`; g.beginPath(); g.ellipse(x, y, rw / 2, rh / 2, (r() - 0.5) * 0.2, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(16,13,10,0.92)';
  for (let i = 0; i < 150; i++) { g.lineWidth = 1.5 + r() * 4; let x = r() * w - 40, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += 12 + r() * 34; y += (r() - 0.5) * 9; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(128,116,98,0.35)';
  for (let i = 0; i < 40; i++) { g.lineWidth = 1; let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += 10 + r() * 24; y += (r() - 0.5) * 5; g.lineTo(x, y); } g.stroke(); }
  return c;
}
function plateCanvas(){
  const n = 512, c = cv(n, n), g = c.getContext('2d'), r = rnd(19);
  g.fillStyle = '#bb8c4c'; g.fillRect(0, 0, n, n);
  g.strokeStyle = 'rgba(104,66,24,0.7)';
  for (let i = 0; i < 36; i++) { g.lineWidth = 1.2 + r() * 1.8; let x = r() * n, y = -8; g.beginPath(); g.moveTo(x, y); while (y < n + 8) { y += 14; x += (r() - 0.5) * 16; g.lineTo(x, y); } g.stroke(); }
  for (let k = 0; k < 3; k++) { const x = 80 + r() * 350, y = 80 + r() * 350; for (let q = 4; q < 40; q += 6) { g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, q * 1.5, q, 0.3, 0, 7); g.stroke(); } }
  return c;
}
function stripeCanvas(a, b, vertical){
  const c = cv(vertical ? 32 : 8, vertical ? 8 : 32), g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = b; for (let i = 0; i < 32; i += 8) vertical ? g.fillRect(i, 0, 4, 8) : g.fillRect(0, i, 8, 4);
  return c;
}
function cactusCanvas(){
  const n = 192, c = cv(n, n), g = c.getContext('2d');
  g.fillStyle = '#4f9036'; g.fillRect(0, 0, n, n);
  for (let k = 0; k < 6; k++) {
    const x0 = k * n / 6;
    g.fillStyle = '#356f25'; g.fillRect(x0 - 3, 0, 6, n);
    g.fillStyle = '#65a848'; g.fillRect(x0 + n / 12 - 4, 0, 8, n);
    for (let y = 4; y < n; y += 12) { g.fillStyle = '#e4efc8'; g.beginPath(); g.arc(x0 + n / 12, y, 1.8, 0, 7); g.fill(); }
  }
  return c;
}
function glowCanvas(){
  const n = 128, c = cv(n, n), g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.16, 'rgba(255,236,200,0.85)'); gr.addColorStop(0.45, 'rgba(255,196,120,0.25)'); gr.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, n, n);
  return c;
}
