// ---------- 탭 ----------
function showTab(id){
  for (const t of ['edit', 'ai', 'gal']) { const on = t === id; $('tab-' + t).setAttribute('aria-selected', on); $('pn-' + t).hidden = !on; }
  if (id === 'gal') renderLooks();
}
// ---------- 거북이 정보 ----------
const clip = (s, n) => String(s ?? '').slice(0, n);
const num = (v, lo, hi, d) => { const n = +v; return v !== null && v !== '' && Number.isFinite(n) ? Math.min(Math.max(n, lo), hi) : d; };
const coupang = q => 'https://www.coupang.com/np/search?q=' + encodeURIComponent(q);
function fillTurtle(){
  const t = S.turtle || {};
  $('t-sp').value = t.sp ?? '세줄머드터틀'; $('t-g').value = t.g ?? ''; $('t-age').value = t.age ?? ''; $('t-note').value = t.note ?? '';
}
function readTurtle(){ S.turtle = {sp:clip($('t-sp').value.trim(), 30), g:clip($('t-g').value, 8), age:clip($('t-age').value, 6), note:clip($('t-note').value.trim(), 400)}; save(); }
// ---------- 바꾸기 전으로 ----------
function keepPrev(){ S.prev = {tank:{...S.tank}, placed:JSON.parse(JSON.stringify(S.placed)), subst:S.subst || null, lib:S.lib.map(p => ({...p}))}; }
function restorePrev(){
  if (!S.prev) return;
  const p = S.prev; S.tank = p.tank; S.placed = p.placed; S.subst = p.subst; S.lib = p.lib; S.prev = null; S.look = null;
  afterChange(); renderRef();
  for (const id of ['ai-out', 'look-out']) $(id).hidden = true;
  if (!$('pn-gal').hidden) renderLooks();
  $('ai-msg').textContent = '';
}
function afterChange(){
  S.sel = null; selPart = null; S.placed.forEach(clamp);
  fillTank(); buildTank(); rebuild(); refresh(); save(); homeView();
}
const doneHTML = (title, body, items, buy) => `<div class="result"><h3>${esc(title)}</h3>${body ? `<p>${esc(body)}</p>` : ''}${items.length ? `<ul>${items.map(([n, w]) => `<li><b>${esc(n)}</b>${w ? `<span>${esc(w)}</span>` : ''}</li>`).join('')}</ul>` : ''}${buy.length ? `<h3 style="margin-top:16px">사면 좋은 것</h3><ul>${buy.map(([n, w, q]) => `<li><b>${esc(n)}</b><span>${w ? esc(w) + ' · ' : ''}<a class="find" href="${esc(coupang(q || n))}" target="_blank" rel="noopener">쿠팡에서 찾기</a></span></li>`).join('')}</ul>` : ''}<div class="frow"><button type="button" data-undo>꾸미기 전으로</button></div></div>`;
// ---------- AI 꾸미기 ----------
function libLines(){
  return S.lib.filter(p => p.type !== 'sand').map(p => {
    const t = p.type === 'filter' ? '외부여과기' : TYPES[p.type] || '기타';
    const size = p.type === 'filter' ? '본체는 수조 아래 받침장에 고정' : `${fmt(p.w)}×${fmt(p.d)}×${fmt(p.h)}cm`;
    const how = p.type === 'filter' ? `흡입구(스트레이너 ${p.strainer || 9}cm)와 샤워바(${p.bar || 25}cm)를 각각 아무 유리벽에 걸 수 있음`
      : p.wall ? `유리벽에 거는 육지라 side와 along으로 자리를 정하고 물 바로 위에 둠${p.ramp ? `, 오른쪽에 ${fmt(p.ramp)}cm 계단` : ''}`
      : p.type === 'lamp' ? '테두리에 무는 집게 램프. x, z는 갓이 비추는 곳, y는 갓 아래 끝 높이'
      : p.type === 'dock' && p.ramp ? `앞쪽에 ${fmt(p.ramp)}cm 경사로` : '';
    return `- ${p.id} | ${p.name} | ${t} | ${size}${how ? ' | ' + how : ''} | ${isMine(p) ? '내 물건' : '사야 하는 상품'}`;
  });
}
function layoutLines(){
  const out = [], along = o => WALL[o.side] && WALL[o.side].nz ? o.x : o.z;
  for (const it of S.placed) {
    const p = prod(it.pid); if (!p) continue;
    if (p.type === 'filter' && it.in) out.push(`- ${p.id}: intake ${it.in.side} along ${fmt(along(it.in))} y ${fmt(it.in.y)}, spray ${it.out.side} along ${fmt(along(it.out))} y ${fmt(it.out.y)}`);
    else if (p.wall) out.push(`- ${p.id}: side ${it.side || 'back'} along ${fmt(along(it))} y ${fmt(it.y)}`);
    else out.push(`- ${p.id}: x ${fmt(it.x)} z ${fmt(it.z)} y ${fmt(it.y)} rot ${it.rot}`);
  }
  return out.length ? out : ['- 아직 아무것도 없어요'];
}
function aiPrompt(extra){
  const T = S.tank, t = S.turtle || {}, sp = S.subst && prod(S.subst), hw = fmt(T.w / 2 - glassT(T)), hd = fmt(T.d / 2 - glassT(T));
  const who = [`종류 ${t.sp || '모름'}`, `등껍질 ${fmt(T.shell)}cm`, t.g ? `무게 ${t.g}g` : '', t.age ? `태어난 지 ${t.age}개월` : ''].filter(Boolean).join(', ');
  return [
    '너는 수생 거북이 사육 환경을 잘 아는 전문가야. 아래 수조를 이 거북이가 더 좋아하고 건강하게 지내도록 직접 다시 배치해 줘.',
    '', `[거북이] ${who}`, t.note ? `[요즘 모습] ${t.note}` : '',
    `[수조] 가로 ${fmt(T.w)} × 앞뒤 ${fmt(T.d)} × 높이 ${fmt(T.h)}cm, 바닥재 ${fmt(T.sand)}cm${sp ? ` (${sp.name})` : ''}, 지금 바닥재 위 물깊이 ${fmt(wa())}cm`,
    `[좌표] 단위 cm. x는 왼쪽 -${hw} ~ 오른쪽 ${hw} (가운데 0), z는 뒤 -${hd} ~ 앞 ${hd}, y는 바닥재 위 높이. 물건의 x, z는 가운데 점. rot는 위에서 본 각도(0이면 경사로와 입구가 앞을 봄, 90이면 오른쪽). side는 back, front, left, right 유리벽이고 along은 그 벽을 따라 가운데에서 떨어진 거리(back·front 벽은 왼쪽이 -, left·right 벽은 뒤쪽이 -).`,
    '[쓸 수 있는 물건] id | 이름 | 종류 | 크기 | 특징 | 내 물건 여부', ...libLines(),
    '[지금 배치]', ...layoutLines(),
    '[지금 점검 결과]', ...checks().map(([s, x]) => `- (${LBL[s]}) ${x}`),
    extra || '',
    '[꾸미는 원칙]',
    '- 내 물건을 먼저 써. "사야 하는 상품"은 꼭 필요할 때만 items에 넣고 buy에도 적어.',
    '- 이 종과 등껍질 길이에 맞는 물깊이를 depth(cm)로 정해. 바꿀 필요가 없으면 null.',
    '- 육지는 물에서 바로 올라갈 수 있게. 램프는 육지 위에 갓 아래 끝이 육지 윗면보다 15cm 이상 높게. 따뜻한 쪽(육지와 램프)과 시원한 쪽(은신처)을 수조 양 끝으로 나눠.',
    '- 흡입구와 샤워바는 서로 멀리, 히터는 물에 다 잠기게, 물건끼리 겹치지 않게.',
    '', '[답 형식] JSON 하나만 써. 예:',
    '{"summary":"한두 문장","depth":9,"items":[{"id":"<물건 id>","x":-12,"z":10,"y":0,"rot":0,"why":"한 문장"},{"id":"<벽에 거는 육지 id>","side":"back","along":-15,"why":"..."},{"id":"<램프 id>","x":-15,"z":-14,"y":24,"why":"..."},{"id":"<외부여과기 id>","intake":{"side":"left","along":0,"y":3},"spray":{"side":"back","along":12,"y":7},"why":"..."}],"remove":[],"buy":[{"name":"상품 종류","why":"한 문장","search":"쿠팡 검색어"}]}',
    '- items에 수조에 둘 물건을 모두 넣어. 지금 있는데 items에 없는 물건은 그 자리에 그대로 둬. 빼고 싶으면 remove에 id를 넣어.',
    '- summary와 why는 "~요"로 끝나는 짧은 한국어로 써.'
  ].filter(x => x !== '').join('\n');
}
function applyLayout(r){
  const T = S.tank, rim = T.h - T.sand, notes = [];
  if (r.depth !== null && r.depth !== undefined && Number.isFinite(+r.depth)) S.tank.water = Math.round((T.sand + Math.min(Math.max(+r.depth, 3), Math.max(rim - 6, 3))) * 2) / 2;
  const rm = new Set((Array.isArray(r.remove) ? r.remove : []).map(String));
  if (rm.size) S.placed = S.placed.filter(o => !rm.has(o.pid));
  const touched = new Set();
  const onWall = (o, s) => { const sd = WALL[s && s.side] ? s.side : (WALL[o.side] ? o.side : 'back'), n = WALL[sd], al = num(s && s.along, -300, 300, 0); o.side = sd; if (n.nz) { o.x = al; o.z = n.nz * 300; } else { o.z = al; o.x = n.nx * 300; } };
  for (const a of (Array.isArray(r.items) ? r.items : []).slice(0, 40)) {
    if (!a || typeof a !== 'object') continue;
    const p = prod(String(a.id || '')); if (!p || p.type === 'sand') continue;
    let it = S.placed.find(o => o.pid === p.id && !touched.has(o.uid));
    if (!it) { it = {uid:S.next++, pid:p.id, x:0, z:0, y:0, rot:0}; S.placed.push(it); }
    touched.add(it.uid);
    if (p.type === 'filter') {
      initFilter(it, p);
      if (a.intake && typeof a.intake === 'object') { onWall(it.in, a.intake); it.in.y = num(a.intake.y, 0, 300, it.in.y); }
      if (a.spray && typeof a.spray === 'object') { onWall(it.out, a.spray); it.out.y = num(a.spray.y, 0, 300, it.out.y); }
    } else if (p.wall) {
      const s = {side:a.side, along:a.along};
      it.side = WALL[a.side] ? a.side : it.side || 'back';
      const n = WALL[it.side]; if (n.nz) it.x = num(s.along, -300, 300, it.x); else it.z = num(s.along, -300, 300, it.z);
      it.y = num(a.y, 0, 300, wa() - 1);
    } else {
      it.x = num(a.x, -300, 300, it.x); it.z = num(a.z, -300, 300, it.z);
      it.y = num(a.y, 0, 300, p.type === 'lamp' ? rim + 5 : 0);
      it.rot = ((Math.round(num(a.rot, -720, 720, it.rot)) % 360) + 360) % 360;
    }
    clamp(it);
    notes.push([p.name, clip(a.why, 160)]);
  }
  const buy = (Array.isArray(r.buy) ? r.buy : []).slice(0, 5).filter(x => x && typeof x === 'object' && x.name).map(x => [clip(x.name, 60), clip(x.why, 160), clip(x.search || x.name, 60)]);
  return {notes, buy, summary:clip(r.summary, 300)};
}
let AIJOB = null;
async function aiDecorate(){
  if (AIJOB) { AIJOB.abort(); return; }
  readTurtle();
  const msg = $('ai-msg'), out = $('ai-out'), btn = $('b-ai');
  const sample = window.claude && window.claude.use ? await window.claude.use('sample') : null;
  if (!sample) { msg.textContent = 'AI 꾸미기는 곧 열려요'; return; }
  const ac = new AbortController(), t0 = Date.now(); AIJOB = ac;
  btn.textContent = '그만하기'; out.hidden = true;
  const tick = () => { msg.textContent = `AI가 수조를 살펴보고 물건을 옮기는 중이에요 · ${Math.round((Date.now() - t0) / 1000)}초`; };
  tick(); const timer = setInterval(tick, 1000);
  let done = null;
  try {
    const r1 = await sample.json(aiPrompt(), {signal:ac.signal, modelTier:'default'});
    if (!r1 || typeof r1 !== 'object') throw {code:'invalid_json'};
    keepPrev(); push();
    done = applyLayout(r1); afterChange();
    const bad = checks().filter(c => c[0] === 'bad');
    if (bad.length && !ac.signal.aborted) {
      const r2 = await sample.json(aiPrompt('[고쳐야 할 점] 방금 놓은 배치에서 아래 문제가 남았어. 이것부터 고쳐서 같은 형식으로 다시 줘.\n' + bad.map(c => '- ' + c[1]).join('\n')), {signal:ac.signal, modelTier:'default'});
      if (r2 && typeof r2 === 'object') { const d2 = applyLayout(r2); afterChange(); done = {notes:d2.notes.length ? d2.notes : done.notes, buy:d2.buy.length ? d2.buy : done.buy, summary:d2.summary || done.summary}; }
    }
    msg.textContent = '';
  } catch (e) {
    const c = e && e.code;
    msg.textContent = c === 'cancelled' || ac.signal.aborted ? (done ? '두 번째 손보기는 멈췄어요' : '멈췄어요') : c === 'not_granted' ? 'AI를 쓰려면 허용이 필요해요' : c === 'rate_limited' ? '지금은 너무 많이 썼어요. 잠시 뒤에 다시 해 봐요' : c === 'invalid_json' ? 'AI 답을 읽지 못했어요. 한 번 더 눌러 봐요' : 'AI 답을 받지 못했어요. 잠시 뒤 다시 해 봐요';
  } finally {
    clearInterval(timer); AIJOB = null; btn.textContent = 'AI가 꾸며 주기';
  }
  if (done) { out.innerHTML = doneHTML('AI가 바꾼 배치', done.summary, done.notes, done.buy); out.hidden = false; }
}
