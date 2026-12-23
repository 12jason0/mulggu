// ---------- 구매 목록: 이 수조에 놓은 것 중 아직 없는 것 ----------
const shopOf = l => {
  let h = '';
  try { h = new URL(l).hostname; } catch (e) { return ''; }
  return /(^|\.)coupang\.com$/.test(h) ? '쿠팡' : /naver\.com$/.test(h) ? '네이버' : /(^|\.)amazon\./.test(h) ? '아마존' : /11st\.co\.kr$/.test(h) ? '11번가' : /gmarket\.co\.kr$/.test(h) ? 'G마켓' : /auction\.co\.kr$/.test(h) ? '옥션' : h.replace(/^www\./, '');
};
const buyLabel = p => p.tpl || p.find ? '쿠팡에서 찾기' : shopOf(p.link) === '쿠팡' ? '쿠팡에서 보기' : '판매 페이지 보기';
function buyList(){
  const m = new Map();
  for (const o of S.placed) {
    const p = prod(o.pid); if (!p || isMine(p)) continue;
    const e = m.get(p.id) || {p, n:0}; e.n = p.type === 'bg' ? 1 : e.n + 1; m.set(p.id, e);
  }
  const sp = S.subst && prod(S.subst);
  if (sp && !isMine(sp) && !m.has(sp.id)) m.set(sp.id, {p:sp, n:1});
  return [...m.values()];
}
let BUYUNDO = null;
function renderBuy(){
  const list = buyList(), btn = $('b-buy');
  btn.textContent = list.length ? `구매 목록 ${list.length}` : '구매 목록';
  btn.classList.toggle('has', list.length > 0);
  const dlg = $('buydlg');
  if (!dlg.open) return;
  const known = list.filter(e => e.p.price > 0), unk = list.length - known.length, sum = known.reduce((a, e) => a + e.p.price * e.n, 0);
  $('buy-sub').textContent = `"${curName()}"에 놓은 것 중 아직 없는 것`;
  $('buy-list').innerHTML = list.map(({p, n}) => {
    const meta = [p.price ? won(p.price) + (n > 1 ? ` × ${n}` : '') : '가격은 판매 페이지에서 확인', shopOf(p.link)].filter(Boolean).join(' · ');
    const go = okLink(p.link) ? `<a class="buy" href="${esc(p.link)}" target="_blank" rel="noopener sponsored">${p.tpl || p.find ? '찾으러 가기' : '사러 가기'}</a>` : '';
    return `<li>${thumbHTML(p, 'thumb')}<div class="info"><span class="pname">${esc(p.name)}</span><span class="pmeta">${esc(meta)}</span></div><div class="bact">${go}<button type="button" class="linkbtn" data-own="${esc(p.id)}">샀어요</button></div></li>`;
  }).join('');
  $('buy-empty').hidden = list.length > 0;
  $('buy-sum').innerHTML = list.length ? `<span>합계</span><span>${sum ? won(sum) : '가격 모름'}</span>` : '';
  $('buy-note').textContent = list.length ? (unk ? `가격을 모르는 ${unk}개는 합계에서 빠졌어요. ` : '') + '가격은 넣을 때 기준이라 사기 전에 판매 페이지에서 다시 확인해요' : '';
  $('buy-disc').hidden = !list.some(e => /link\.coupang\.com/i.test(e.p.link || ''));
}
function openBuy(){
  const d = $('buydlg');
  BUYUNDO = null; $('buy-msg').textContent = '';
  if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  renderBuy();
}
function closeBuy(){ const d = $('buydlg'); if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); }
function ownToggle(pid, on){
  if (on) OWNED.add(pid); else OWNED.delete(pid);
  saveOwned(); renderBuy(); renderLib();
  if (!$('pn-gal').hidden) renderLooks();
}
function fillDraft(){
  for (const [id, val] of Object.entries(S.draft || {})) { const el = $(id); if (el && el.type !== 'file') el.value = val; }
}

// 내 수조: 내가 쓰는 물건으로 한 번 꾸며 둬요 (되돌리기로 예전 배치로 돌아갈 수 있어요)
function mySetup(){
  const T = S.tank, rim = T.h - T.sand, out = [];
  const add = (pid, x, z, y, rot) => {
    if (!prod(pid)) return null;
    const it = {uid:S.next++, pid, x, z, y, rot}; clamp(it); out.push(it); return it;
  };
  add('c-qq-bc1500', T.w / 2, 0, wa() - 2, 0);
  const land = add('c-peyto-veranda-l', -T.w / 2, 0, rim, 0);
  if (land) { land.y = Math.max(wa() - 1, 0); clamp(land); add('c-estar-lamp', land.x - 2, land.z + 1, land.y + prod(land.pid).h + 17, 0); }
  add('c-g0959-cave', -T.w / 2 + 13.5, T.d / 2 - 9, 0, 0);
  add('c-dl-moss-log', T.w / 2 - 17, 0, 0, 0);
  add('c-mobydick-mc55', -T.w * 0.15, -T.d / 2, 1.5, 0);
  return out;
}
function prep(loaded){
  S = loaded && loaded.tank && Array.isArray(loaded.lib) && Array.isArray(loaded.placed) ? loaded : defaults();
  if (!S.draft) S.draft = {};
  S.placed.forEach(o => { if (OLD[o.pid]) o.pid = OLD[o.pid]; });
  S.lib = S.lib.map(hydrate).filter(p => p && p.name && p.type);
  if (S.prev && Array.isArray(S.prev.lib)) S.prev.lib = S.prev.lib.map(hydrate).filter(p => p && p.name && p.type);
  S.gone = S.gone || [];
  const fresh = SAMPLES.filter(s => !S.lib.some(p => p.id === s.id) && !S.gone.includes(s.id));
  fresh.forEach(s => S.lib.splice(SAMPLES.indexOf(s), 0, {...s}));
  UPRODS.forEach(u => { if (!S.lib.some(p => p.id === u.id) && !S.gone.includes(u.id)) S.lib.push({...u}); });
  if (!S.next) S.next = S.placed.reduce((m, o) => Math.max(m, o.uid), 0) + 1;
  S.placed = S.placed.filter(o => prod(o.pid));
  if (!S.mine) {
    const before = JSON.stringify(S.placed);
    S.mine = 1; S.placed = mySetup(); S.sel = null;
    if (prod('c-htn-white-sand')) S.subst = 'c-htn-white-sand';
    if (before !== '[]') hist.push(before);
  }
  if (!S.next) S.next = S.placed.reduce((m, o) => Math.max(m, o.uid), 0) + 1;
  S.placed.forEach(o => { const p = prod(o.pid); if (p && p.type === 'filter') clamp(o); });
  if (!S.land1) { S.land1 = 1; S.placed.forEach(o => { const p = prod(o.pid); if (p && p.hang) { o.y = Math.max(wa() - 1, 0); clamp(o); } }); }
  if (S.looks) { if (S.looks.length && !ULOOKS.length) { ULOOKS = S.looks; saveLooks(); } delete S.looks; }
}
// 주소의 ?tank=, ?look=. 이상한 값은 못 본 걸로 해요
function readUrl(){
  const m = /^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)$/i.exec(QS.get('tank') || ''), t = m && m.slice(1).map(Number);
  return {size:t && t.every(n => n >= 10 && n <= 300) ? t : null, look:lookOf(QS.get('look')) || null};
}
// 저장된 수조는 그대로 두고 새 수조로 열어요. 새로고침할 때 또 생기지 않게 주소에서 지워요
function openUrl(){
  const u = readUrl();
  if (u.size || u.look) newPlan(false, u);
  if (location.search) try { history.replaceState(null, '', location.pathname + location.hash); } catch(e) {}
}
// 기본 수조에 주소로 받은 크기를 넣어요
function urlTank(u){
  const T = defaults().tank, z = u.look && u.look.tank;
  return u.size ? fitTank(T, ...u.size) : z ? fitTank(T, z.w, z.d, z.h) : T;
}
function startEmbed(){
  const u = readUrl();
  S = defaults(); S.tank = urlTank(u); S.gone = [];
  if (u.look) placeLook(u.look);
  $('help').textContent = '끌면 돌아가고, 두 손가락으로 확대해요';
  initThree(); buildTank(); rebuild();
}
function start(d){
  if (EMBED) { startEmbed(); return; }
  PL = loadIdx(); ULOOKS = loadLooks(); UPRODS = loadProds(); OWNED = loadOwned();
  $('f-shape').innerHTML = shapeOpts();
  prep(d && d.tank ? d : load(PL.cur)); save(); openUrl();
  fillTank(); fillDraft(); fillTurtle(); renderLib(); bind(); renderRef(); renderPlans(); applyRoom(); initThree();
  buildTank(); rebuild(); refresh(); capCheck();
}
// ---------- 수조 여러 개 ----------
const curName = () => (PL.list.find(p => p.id === PL.cur) || {name:'내 수조'}).name;
function renderPlans(){
  $('plan-sel').innerHTML = PL.list.map(p => `<option value="${esc(p.id)}"${p.id === PL.cur ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  if (document.activeElement !== $('t-name')) $('t-name').value = curName();
  $('plan-del').disabled = PL.list.length < 2;
}
function afterSwitch(msg){
  hist.length = 0; drag = null; S.sel = null; selPart = null;
  for (const k of ['ai-out', 'look-out']) $(k).hidden = true;
  $('ai-msg').textContent = ''; $('look-msg').textContent = ''; $('plan-msg').textContent = msg || '';
  fillTank(); fillDraft(); fillTurtle(); buildTank(); rebuild(); refresh(); renderRef(); renderPlans(); homeView(true); save();
  if (!$('pn-gal').hidden) renderLooks();
}
function switchPlan(id){
  if (id === PL.cur || !PL.list.some(p => p.id === id)) return;
  save(); PL.cur = id; saveIdx();
  prep(load(id)); afterSwitch();
}
function newPlan(copy, url){
  save();
  const base = S, id = 'p' + Date.now().toString(36);
  let s;
  if (copy) { s = JSON.parse(JSON.stringify(base)); s.prev = null; s.look = null; }
  else {
    // 빈 수조: 크기와 거북이 정보, 내가 추가한 상품만 가져가요
    s = defaults(); s.mine = 1; s.land1 = 1; s.tank = url ? {...urlTank(url), shell:base.tank.shell} : {...base.tank}; s.gone = [...(base.gone || [])];
    s.lib = s.lib.filter(p => !s.gone.includes(p.id));
    if (base.turtle) s.turtle = {...base.turtle};
    s.lib.push(...base.lib.filter(p => !builtIn(p.id) && !p.tpl).map(p => ({...p})));
  }
  let n = PL.list.length + 1; while (PL.list.some(p => p.name === '수조 ' + n)) n++;
  const from = curName(), lk = url && url.look, name = copy ? (from + ' 복사').slice(0, 20) : lk && !PL.list.some(p => p.name === lk.name) ? lk.name.slice(0, 20) : '수조 ' + n;
  PL.list.push({id, name}); PL.cur = id; saveIdx();
  prep(s);
  if (lk) { placeLook(lk); S.look = lk.id; }
  afterSwitch(copy ? `"${from}"${eul(from)} 복사했어요. 지금 보는 건 "${name}"${ieyo(name)}` : `"${name}"${eul(name)} 만들었어요. 위에서 수조를 골라 오갈 수 있어요`);
}
function delPlan(){
  if (PL.list.length < 2) return;
  const gone = curName();
  try { localStorage.removeItem(keyOf(PL.cur)); } catch(e) {}
  PL.list = PL.list.filter(p => p.id !== PL.cur); PL.cur = PL.list[0].id; saveIdx();
  prep(load(PL.cur)); afterSwitch(`"${gone}"${eul(gone)} 지웠어요`);
}
const HOT = window.claude && window.claude.hot;
if (HOT && HOT.snapshot) HOT.snapshot(() => S);
if (HOT && HOT.ready) HOT.ready(start); else start(HOT ? HOT.data : null);
}
