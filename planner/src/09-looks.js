// ---------- 다른 수조: 사진 따라 꾸미기 ----------
// fx: 왼쪽 벽 -1 ~ 오른쪽 벽 1, fz: 뒷벽 -1 ~ 앞 유리 1. top: 육지·선반 윗면이 수면보다 몇 cm 위인지. on: 다른 물건 위에 얹기. y: 바닥재 위 높이(cm). 여과기는 in(흡입구)과 out(샤워바) 자리를 따로 적어요
// 내 수조(my)는 app/content.ts에 사진을 넣어야 보여요. MY_TANK는 scripts/build-planner.mjs가 맨 앞에 붙여요
const LOOKS = [
  {id:'gold', name:'황금 모래 + 다리 육지', img:'p/look-gold-3d.webp', sand:5, subst:'g-goldsand', water:{k:1.2, min:5, max:9},
    items:[{pid:'g-screw-dock', fx:-0.62, fz:-0.5, top:5, rot:15}, {pid:'g-cactus', fx:-0.02, fz:-0.74}, {pid:'g-fern', fx:0.62, fz:-0.52, rot:20}, {pid:'g-cork', fx:0.3, fz:0.14, rot:-18}]},
  {id:'dark', name:'나무껍질 배경 + 물속 선반', img:'p/look-dark-3d.webp', sand:0, subst:null, water:{f:0.5},
    items:[{pid:'g-bgbark'}, {pid:'g-screw-shelf', fx:-0.1, fz:-0.3, top:-9}, {pid:'g-drift', fx:-0.14, fz:-0.3, rot:6, on:1}, {pid:'g-pothos', fx:0.1, fz:-0.55}, {pid:'g-sponge', fx:0.8, fz:0.45, role:'filter'}]},
  ...(MY_TANK ? [{id:'my', name:'내 수조', img:MY_TANK.photo, photo:true, tank:MY_TANK.size, sand:1, subst:'c-htn-white-sand', water:{min:20, max:20},
    items:[{pid:'c-peyto-veranda-l', fx:1, fz:-0.5, top:4.5}, {pid:'c-estar-lamp', fx:0.75, fz:-0.5, y:41.5}, {pid:'c-mobydick-mc55', fx:-1, fz:0.5, y:1.5, rot:90}, {pid:'c-qq-bc1500', role:'filter', in:{fx:-1, fz:0.13, y:1}, out:{fx:-0.06, fz:-1, y:10.5}}, {pid:'c-g0959-cave', fx:-0.3, fz:0.24}, {pid:'c-dl-moss-log', fx:0.3, fz:-0.47, rot:15}]}] : [])
];
const okLookImg = lk => okImg(lk.img) || !!lk.photo;
const lookAlt = lk => lk.name + (lk.photo ? ' 사진' : ' 수조 3D 예시');
const GEAR = ['filter', 'heater', 'lamp', 'sponge'];
const NEED = {mine:'있음', shop:'사야 함', find:'찾아야 함'};
const jong = w => { const c = String(w).trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? c % 28 : 0; };
// 받침 따라 '으로'/'로', '은'/'는'을 골라요 (ㄹ 받침은 '로')
const ro = w => { const j = jong(w); return j && j !== 8 ? '으로' : '로'; };
const eun = w => jong(w) ? '은' : '는';
const eul = w => jong(w) ? '을' : '를';
const ieyo = w => jong(w) ? '이에요' : '예요';
const allLooks = () => [...ULOOKS, ...LOOKS];
const lookOf = id => allLooks().find(l => l.id === id);
const GEARNAME = {filter:'여과기', heater:'히터', lamp:'램프', sponge:'스펀지 여과기', sand:'바닥재'};
const shortName = p => p.short || GEARNAME[p.type] || p.name;
const statusOf = p => isMine(p) ? 'mine' : p.find || p.tpl ? 'find' : 'shop';
const uniq = list => [...new Map(list.map(p => [p.id, p])).values()];
function lookDepth(lk){
  const T = S.tank, rim = T.h - T.sand, w = lk.water || {};
  const d = w.f != null ? w.f * rim : Math.min(Math.max(Math.round(T.shell * (w.k || 1.5)), w.min || 3), w.max || 99);
  return Math.round(Math.min(Math.max(d, 3), Math.max(rim - 4, 3)) * 2) / 2;
}
// 사진대로 S를 바꿔요 (그리기·저장은 부르는 쪽에서)
function placeLook(lk){
  const T = S.tank, used = [], notes = [], placed = [], at = [];
  T.sand = Math.round(Math.min(Math.max(lk.sand ?? T.sand, 0), T.h / 4) * 2) / 2;
  S.subst = lk.subst && ensureProd(lk.subst) ? lk.subst : null;
  if (S.subst) used.push(prod(S.subst));
  const depth = lookDepth(lk); T.water = T.sand + depth;
  const hasFilter = S.lib.some(p => isMine(p) && p.type === 'filter');
  const put = (s, i, base) => {
    const p = ensureProd(s.pid); if (!p || p.type === 'sand') return;
    const it = {uid:S.next++, pid:p.id, x:(s.fx || 0) * T.w / 2, z:(s.fz || 0) * T.d / 2, y:0, rot:((Math.round(s.rot || 0) % 360) + 360) % 360};
    if (s.top != null && (p.type === 'dock' || p.type === 'shelf')) it.y = Math.max(depth + s.top - p.h, 0);
    if (s.y != null) it.y = s.y;
    if (base && prod(base.pid)) it.y = base.y + prod(base.pid).h;
    if (p.wall) it.side = nearestWall(it.x, it.z).side;
    if (p.type === 'filter') {
      if (!s.in || !s.out) return;
      for (const k of ['in', 'out']) it[k] = {x:s[k].fx * T.w / 2, z:s[k].fz * T.d / 2, y:s[k].y};
    }
    clamp(it); placed.push(it); at[i] = it; used.push(p);
  };
  const list = lk.items || [];
  list.forEach((s, i) => {
    if (s.on != null) return;
    if (s.role === 'filter' && hasFilter && !OWNED.has(s.pid)) { const d = DECOR.find(q => q.id === s.pid); notes.push(`사진 속 ${d ? d.short : '여과기'} 대신 내 외부여과기를 그대로 썼어요`); return; }
    put(s, i);
  });
  list.forEach((s, i) => { if (s.on != null) put(s, i, at[s.on]); });
  const gear = placeGear(placed);
  S.placed = placed;
  return {depth, used:uniq(used), gear, notes};
}
// 내 여과기·히터·램프는 사진에 없어도 그대로 써요. 육지 반대쪽에 흡입구, 뒷벽에 샤워바, 육지 위에 램프
function placeGear(placed){
  const T = S.tank, w = wa(), got = [];
  const mine = type => placed.some(o => prod(o.pid).type === type) ? null : S.lib.find(p => isMine(p) && p.type === type);
  const tops = placed.map(o => ({o, p:prod(o.pid)})).filter(x => x.p && !GEAR.includes(x.p.type) && x.p.type !== 'bg' && !x.p.surface).sort((a, b) => (b.o.y + b.p.h) - (a.o.y + a.p.h));
  const land = tops.find(x => x.p.type === 'dock' && x.o.y + x.p.h > w);
  const side = land && land.o.x > 0 ? -1 : 1;
  const f = mine('filter');
  if (f) {
    const it = {uid:S.next++, pid:f.id, x:0, z:0, y:0, rot:0, in:{x:side * 300, z:T.d * 0.22, y:2}, out:{x:-side * T.w * 0.08, z:-300, y:Math.max(w - 2, 0.5)}};
    clamp(it); placed.push(it); got.push(f);
  }
  const ht = mine('heater');
  if (ht) {
    const it = {uid:S.next++, pid:ht.id, x:side * T.w * 0.3, z:-300, y:1, rot:0};
    clamp(it);
    if (crowded(it, placed)) { it.x = side * 300; it.z = -T.d * 0.18; it.rot = side > 0 ? 270 : 90; clamp(it); }
    placed.push(it); got.push(ht);
  }
  const L = mine('lamp');
  if (L) {
    const t = land || tops[0];
    const it = {uid:S.next++, pid:L.id, x:t ? t.o.x : -T.w / 4, z:t ? t.o.z : -T.d / 4, y:t ? Math.max(t.o.y + t.p.h + 20, w + 8) : w + 18, rot:0};
    clamp(it); placed.push(it); got.push(L);
  }
  return got;
}
function crowded(it, placed){
  return placed.some(o => {
    const q = prod(o.pid); if (!q || q.type === 'bg' || q.type === 'filter') return false;
    const b = extents(o);
    return it.x > o.x + b.minX - 5 && it.x < o.x + b.maxX + 5 && it.z > o.z + b.minZ - 5 && it.z < o.z + b.maxZ + 5;
  });
}
const findLink = (name, url) => `<a class="find" href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`;
function needLines(r, lk){
  const mine = uniq([...r.used.filter(p => statusOf(p) === 'mine'), ...r.gear]), find = r.used.filter(p => statusOf(p) === 'find'), shop = r.used.filter(p => statusOf(p) === 'shop');
  const miss = (lk.missing || []).map(m => findLink(m.name, coupang(m.search || m.name)));
  const out = [];
  if (mine.length) out.push(`<li>${NEED.mine} · <b>${mine.map(p => esc(shortName(p))).join(', ')}</b></li>`);
  if (find.length || miss.length) out.push(`<li>${NEED.find} · ${[...find.map(p => findLink(shortName(p), p.link)), ...miss].join(', ')}</li>`);
  if (shop.length) out.push(`<li>${NEED.shop} · ${shop.map(p => okLink(p.link) ? findLink(shortName(p), p.link) : esc(shortName(p))).join(', ')}</li>`);
  return out.join('');
}
const lookMeta = r => [`물깊이 ${fmt(r.depth)}cm`, S.tank.sand ? `${S.subst && prod(S.subst) ? shortName(prod(S.subst)) : '바닥재'} ${fmt(S.tank.sand)}cm` : '맨바닥'].join(' · ');
function renderLooks(){
  const real = S;
  $('look-list').innerHTML = allLooks().map(lk => {
    S = JSON.parse(JSON.stringify(real));
    let r = null, meta = '', need = '';
    try { r = placeLook(lk); meta = lookMeta(r); need = needLines(r, lk); } catch (e) { r = null; } finally { S = real; }
    const on = S.look === lk.id;
    return `<li class="look${on ? ' on' : ''}">${okLookImg(lk) ? `<img src="${esc(lk.img)}" alt="${esc(lookAlt(lk))}" loading="lazy">` : ''}<div class="lbody"><div class="lname">${esc(lk.name)}${on ? '<span class="lon">지금 수조</span>' : ''}${lk.user ? `<button type="button" class="ldel" data-ldel="${esc(lk.id)}">지우기</button>` : ''}</div>${meta ? `<div class="lmeta">${meta}</div>` : ''}${need ? `<ul class="lneed">${need}</ul>` : ''}<button type="button" class="primary" data-look="${esc(lk.id)}">이렇게 꾸미기</button></div></li>`;
  }).join('');
  lookCap();
}
function applyLook(id){
  const lk = lookOf(id); if (!lk) return;
  keepPrev(); push();
  const r = placeLook(lk);
  S.look = lk.id; S.refHide = false;
  afterChange(); renderRef();
  const T = S.tank, sp = S.subst && prod(S.subst);
  const issues = checks().filter(c => c[0] !== 'ok').slice(0, 4);
  const buy = uniq([...r.used.filter(p => statusOf(p) !== 'mine')]);
  const gear = r.gear.map(shortName), body = `물깊이 ${fmt(r.depth)}cm, ${T.sand ? `${sp ? shortName(sp) : '바닥재'} ${fmt(T.sand)}cm` : '맨바닥'}${ro(T.sand ? 'cm' : '맨바닥')} 맞췄어요${gear.length ? `. 내 ${gear.join('·')}${eun(gear[gear.length - 1])} 그대로 두고 자리만 옮겼어요` : ''}`;
  const out = $('look-out');
  out.innerHTML = `<div class="result"><h3>${esc(lk.name)}${ro(lk.name)} 꾸몄어요</h3><p>${esc(body)}</p>${r.notes.map(n => `<p>${esc(n)}</p>`).join('')}`
    + (issues.length ? `<h3 style="margin-top:16px">점검에서 볼 것</h3><ul>${issues.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
    + (buy.length || (lk.missing || []).length ? `<h3 style="margin-top:16px">아직 없는 것</h3><ul>${buy.map(p => `<li><b>${esc(p.name)}</b><span>${p.find || p.tpl ? '' : '판매 페이지 · '}${findLink(p.find || p.tpl ? '쿠팡에서 찾기' : '쿠팡에서 보기', p.link)}</span></li>`).join('')}${(lk.missing || []).map(m => `<li><b>${esc(m.name)}</b><span>3D로는 아직 없어요 · ${findLink('쿠팡에서 찾기', coupang(m.search || m.name))}</span></li>`).join('')}</ul>` : '')
    + `<div class="frow"><button type="button" data-undo>꾸미기 전으로</button></div></div>`;
  out.hidden = false; renderLooks();
  const st = $('stage').getBoundingClientRect(); if (st.top < 0 || st.top > innerHeight * 0.5) $('stage').scrollIntoView({behavior:STILL ? 'auto' : 'smooth'});
}
function renderRef(){
  const box = $('ref'), lk = S.look && !S.refHide ? lookOf(S.look) : null;
  box.hidden = !lk || !okLookImg(lk);
  if (box.hidden) return;
  const img = box.querySelector('img');
  if (img.getAttribute('src') !== lk.img) img.src = lk.img;
  img.alt = lookAlt(lk);
}
// ---------- 찾은 수조 사진 → AI가 물건과 자리를 읽어요 ----------
let SAMPLE_P = null, LOOKJOB = null;
const getSample = () => SAMPLE_P || (SAMPLE_P = (window.claude && window.claude.use ? Promise.resolve(window.claude.use('sample')) : Promise.resolve(null)).catch(() => null));
let LOOKOK = null;
// claude.use()는 쓸 수 없는 화면에서 1분 넘게 걸릴 수 있어서 12초까지만 기다려요
const sampleSoon = () => Promise.race([getSample(), new Promise(r => setTimeout(() => r('late'), 12000))]);
const busy = (lab, inp, stop, on) => { $(lab).classList.toggle('busy', on); if (on) $(lab).setAttribute('aria-disabled', 'true'); else $(lab).removeAttribute('aria-disabled'); $(inp).disabled = on; $(stop).hidden = !on; };
async function lookCap(){
  if (LOOKOK !== null) { showCap(); return; }
  const s = await getSample();
  let ok = false;
  if (s && s.limits) { try { ok = !!(await s.limits()).images; } catch (e) { ok = false; } }
  LOOKOK = ok; showCap();
}
function showCap(){
  const msg = $('look-msg');
  if (LOOKOK === false && !LOOKJOB && !msg.textContent) msg.textContent = window.claude ? '이 화면에서는 AI에게 사진을 보낼 수 없어요' : '';
}
function lookCatalog(){
  const seen = new Set(), out = [];
  for (const p of [...S.lib, ...DECOR, ...SAMPLES]) {
    if (seen.has(p.id) || GEAR.includes(p.type) || p.tpl) continue;
    seen.add(p.id); out.push(p);
  }
  return out;
}
function lookPrompt(){
  const line = p => `- ${p.id} | ${p.name} | ${TYPES[p.type] || '기타'}${p.type === 'sand' || p.type === 'bg' ? '' : ` | ${fmt(p.w)}×${fmt(p.d)}×${fmt(p.h)}cm`}${p.hint ? ' | ' + p.hint : p.wall ? ' | 유리벽에 거는 육지' : ''}${isMine(p) ? ' | 내 물건' : ''}`;
  const cat = lookCatalog();
  return [
    '이 사진은 거북이나 물고기를 키우는 수조야. 3D 수조 플래너에서 이 수조를 그대로 따라 꾸밀 수 있게, 사진 속 물건을 아래 목록에서 골라 자리를 정해 줘.',
    '[물건 목록] id | 이름 | 종류 | 크기(가로×앞뒤×높이) | 모습', ...cat.filter(p => p.type !== 'sand' && p.type !== 'bg').map(line),
    '[바닥재 목록]', ...cat.filter(p => p.type === 'sand').map(line),
    '[배경 목록]', ...cat.filter(p => p.type === 'bg').map(line),
    '[좌표] 수조를 앞에서 본다고 생각해. fx는 왼쪽 벽 -1 ~ 오른쪽 벽 1, fz는 뒷벽 -1 ~ 앞 유리 1, 물건의 가운데 점이야. rot는 위에서 본 각도로 0이면 계단이나 입구가 앞을 보고 90이면 오른쪽을 봐.',
    '[규칙]',
    '- 사진에 보이는 물건만 골라. 같은 물건이 여러 개면 여러 번 넣어.',
    '- 비슷한 게 목록에 없으면 items에 넣지 말고 missing에 이름과 쿠팡 검색어를 적어.',
    '- "내 물건"이 사진 속 물건과 비슷하면 그걸 먼저 골라.',
    '- 여과기, 히터, 램프, 에어펌프, 온도계는 고르지도 missing에 적지도 마. 사용자의 장비는 따로 놓아.',
    '- 육지와 선반은 top에 윗면이 수면보다 몇 cm 위인지 적어. 물에 잠겨 있으면 음수야.',
    '- 다른 물건 위에 얹혀 있으면 on에 그 물건의 items 순번(0부터)을 적어.',
    '- water는 바닥재 윗면부터 수조 윗면까지 높이 중에 물이 차지하는 비율이야(0.1~0.9).',
    '- sand는 바닥재 두께(cm)와 바닥재 id. 맨바닥이면 {"cm":0,"id":null}. bg는 배경 id나 null.',
    '- name은 이 수조를 부를 12자 이내의 이름이야. 예: 황금 모래 + 다리 육지',
    '[답 형식] JSON 하나만 써. 예:',
    '{"name":"황금 모래 + 다리 육지","water":0.2,"sand":{"cm":5,"id":"g-goldsand"},"bg":null,"items":[{"id":"g-screw-dock","fx":-0.6,"fz":-0.5,"rot":15,"top":5},{"id":"g-cork","fx":0.3,"fz":0.1,"rot":-20}],"missing":[{"name":"물건 이름","search":"쿠팡 검색어"}]}'
  ].join('\n');
}
// AI 답을 믿지 않고 하나씩 확인해서 카드로 만들어요
function readLook(r, img){
  if (!r || typeof r !== 'object') throw {code:'invalid_json'};
  const cat = lookCatalog(), byId = id => cat.find(p => p.id === String(id || ''));
  const raw = (Array.isArray(r.items) ? r.items : []).slice(0, 14).map(a => {
    const p = a && typeof a === 'object' ? byId(a.id) : null;
    if (!p || p.type === 'sand' || p.type === 'bg') return null;
    const s = {pid:p.id, fx:num(a.fx, -1, 1, 0), fz:num(a.fz, -1, 1, 0), rot:Math.round(num(a.rot, -360, 360, 0))};
    if ((p.type === 'dock' || p.type === 'shelf') && a.top != null) s.top = num(a.top, -30, 30, 3);
    if (Number.isInteger(a.on)) s.on = a.on;
    return s;
  });
  const idx = []; let k = 0; raw.forEach((s, i) => { idx[i] = s ? k++ : -1; });
  const items = raw.filter(Boolean).map((s, i) => { if (s.on != null) { const j = idx[s.on]; if (j >= 0 && j !== i) s.on = j; else delete s.on; } return s; });
  const bg = byId(r.bg); if (bg && bg.type === 'bg') items.unshift({pid:bg.id});
  if (bg && bg.type === 'bg') items.forEach(s => { if (s.on != null) s.on += 1; });
  const sd = byId(r.sand && r.sand.id), cm = num(r.sand && r.sand.cm, 0, 10, 2);
  const missing = (Array.isArray(r.missing) ? r.missing : []).slice(0, 6).filter(m => m && typeof m === 'object' && m.name).map(m => ({name:clip(m.name, 30), search:clip(m.search || m.name, 40)}));
  return {id:'u' + Date.now().toString(36), user:true, name:clip(r.name, 20).trim() || '찾은 수조', img, sand:sd && sd.type === 'sand' ? cm : (cm > 0 && !sd ? cm : 0), subst:sd && sd.type === 'sand' ? sd.id : null, water:{f:num(r.water, 0.08, 0.9, 0.4)}, items, missing};
}
function photoPair(file){
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const draw = max => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; };
      const big = draw(1280), small = draw(640).toDataURL('image/jpeg', 0.78);
      URL.revokeObjectURL(u);
      big.toBlob(b => b ? res({blob:b, url:small}) : rej(new Error('blob')), 'image/jpeg', 0.85);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    im.src = u;
  });
}
async function lookFromPhoto(file){
  const msg = $('look-msg');
  msg.textContent = '사진을 여는 중이에요';
  const sample = await sampleSoon();
  if (sample === 'late') { msg.textContent = 'AI 연결이 늦어요. 잠시 뒤 다시 올려 봐요'; return; }
  if (!sample) { LOOKOK = false; msg.textContent = ''; showCap(); return; }
  let pair;
  try { pair = await photoPair(file); } catch (e) { msg.textContent = '사진을 읽지 못했어요. 다른 사진으로 해 봐요'; return; }
  const ac = new AbortController(), t0 = Date.now(); LOOKJOB = ac; busy('b-look', 'look-file', 'look-stop', true);
  const tick = () => { msg.textContent = `AI가 사진 속 물건과 자리를 읽는 중이에요 · ${Math.round((Date.now() - t0) / 1000)}초`; };
  tick(); const timer = setInterval(tick, 1000);
  try {
    const r = await sample.json(lookPrompt(), {images:[pair.blob], signal:ac.signal, modelTier:'default'});
    const lk = readLook(r, pair.url);
    if (!lk.items.length) { msg.textContent = '사진에서 따라 놓을 물건을 찾지 못했어요. 수조가 잘 보이는 사진으로 해 봐요'; return; }
    ULOOKS = [lk, ...ULOOKS].slice(0, 8); saveLooks(); renderLooks();
    msg.textContent = `"${lk.name}" 카드를 만들었어요. 맨 위에서 눌러 꾸며 보세요`;
  } catch (e) {
    const c = e && e.code;
    msg.textContent = c === 'cancelled' || ac.signal.aborted ? '멈췄어요' : c === 'not_granted' ? 'AI를 쓰려면 허용이 필요해요' : c === 'rate_limited' ? '지금은 너무 많이 썼어요. 잠시 뒤에 다시 해 봐요' : c === 'invalid_json' ? 'AI 답을 읽지 못했어요. 한 번 더 올려 봐요' : 'AI 답을 받지 못했어요. 잠시 뒤 다시 해 봐요';
  } finally {
    clearInterval(timer); LOOKJOB = null; busy('b-look', 'look-file', 'look-stop', false);
  }
}
