// 가장 가까운 유리벽. 벽에 거는 물건(흡입관, 샤워바, 램프 집게)은 여기로 붙어요
function nearestWall(x, z){
  const T = S.tank, gt = glassT(T), hw = T.w / 2 - gt, hd = T.d / 2 - gt;
  const [dist, side] = [[z + hd, 'back'], [hd - z, 'front'], [x + hw, 'left'], [hw - x, 'right']].sort((a, b) => a[0] - b[0])[0];
  const n = WALL[side];
  return {side, dist, nx:n.nx, nz:n.nz, wx:n.nx ? n.nx * hw : Math.min(Math.max(x, -hw), hw), wz:n.nz ? n.nz * hd : Math.min(Math.max(z, -hd), hd)};
}
function partRange(k, p){
  const rim = S.tank.h - S.tank.sand;
  return k === 'in' ? [0.5, Math.max(rim - (p.strainer || 9) - 3, 1)] : [0.5, Math.max(rim - 1.5, 1)];
}
function initFilter(it, p){
  const T = S.tank;
  if (!it.in) it.in = {x:-T.w / 2, z:0, y:3};
  if (!it.out) it.out = {x:T.w * 0.22, z:-T.d / 2, y:it.y != null ? it.y : wa() - 2};
}
function snapPart(o, k, p){
  const T = S.tank, gt = glassT(T), hw = T.w / 2 - gt, hd = T.d / 2 - gt;
  const wl = nearestWall(o.x, o.z), off = k === 'in' ? 1.6 : 1.3, half = k === 'out' ? (p.bar || 25) / 2 + 1 : 2;
  const len = wl.nz ? hw : hd, a = Math.min(Math.max(wl.nz ? o.x : o.z, -len + half), len - half);
  if (wl.nz) { o.x = a; o.z = wl.nz * (hd - off); } else { o.z = a; o.x = wl.nx * (hw - off); }
  o.side = wl.side;
  const [lo, hi] = partRange(k, p);
  o.y = Math.round(Math.min(Math.max(o.y, lo), hi) * 2) / 2;
}
// 샤워바 양 끝과 물이 들어오는 쪽(모서리에 가까운 끝)
function barGeo(o, p){
  const T = S.tank, gt = glassT(T), n = WALL[o.side] || WALL.back, L = p.bar || 25, alongX = !!n.nz;
  const len = alongX ? T.w / 2 - gt : T.d / 2 - gt, a = alongX ? o.x : o.z, e0 = a - L / 2, e1 = a + L / 2;
  const fe = e0 + len < len - e1 ? e0 : e1, pt = v => alongX ? [v, o.z] : [o.x, v];
  const [ax, az] = pt(e0), [bx, bz] = pt(e1), [fx, fz] = pt(fe), [ex, ez] = pt(fe === e0 ? e1 : e0);
  return {ax, az, bx, bz, fx, fz, ex, ez, nx:n.nx, nz:n.nz, alongX};
}
function segDist(x, z, b){
  const dx = b.bx - b.ax, dz = b.bz - b.az, l2 = dx * dx + dz * dz || 1, t = Math.min(Math.max(((x - b.ax) * dx + (z - b.az) * dz) / l2, 0), 1);
  return Math.hypot(x - b.ax - dx * t, z - b.az - dz * t);
}
function canPos(p){
  const T = S.tank, cw = p.can.w ? p.can.w / 2 : p.can.r, cd = p.can.w ? p.can.d / 2 : p.can.r;
  return {x:Math.min(T.w * 0.2, T.w / 2 + 2 - cw - 1), y:-0.6 - CAB + 8, z:Math.max(-T.d * 0.08, -(T.d + 8) / 2 + 1.7 + cd)};
}
// 높이 범위: 베란다 육지는 걸이 길이만큼, 램프는 목 길이만큼
function yRange(p){
  const T = S.tank, rim = T.h - T.sand;
  if (p.hang) return [0, Math.max(rim - p.h - 1, 0)];
  if (p.type === 'lamp') return [Math.max(Math.min(wa() + 2, rim), 0), rim + (p.neck || 20) * 0.7];
  if (p.surface) return [wa(), wa()];
  if (p.type === 'bg') return [0, 0];
  return [0, Math.max(rim, 1)];
}
function clamp(it){
  const p = prod(it.pid), T = S.tank;
  if (!p) return;
  if (p.type === 'filter') {
    initFilter(it, p); it.x = 0; it.z = 0; it.rot = 0;
    snapPart(it.in, 'in', p); snapPart(it.out, 'out', p); it.y = it.out.y;
    return;
  }
  const hw = T.w / 2 - glassT(T), hd = T.d / 2 - glassT(T), wn = p.wall ? WALL[it.side] || WALL.back : null;
  if (wn) {
    if (!WALL[it.side]) it.side = 'back';
    it.rot = WROT[it.side];
    const off = p.d / 2 + 0.5;
    if (wn.nz) it.z = wn.nz * (hd - off); else it.x = wn.nx * (hw - off);
  }
  if (p.type === 'lamp') it.rot = 0;
  const e = extents(it);
  if (!wn || wn.nz) it.x = Math.min(Math.max(it.x, -hw - e.minX), hw - e.maxX);
  if (!wn || wn.nx) it.z = Math.min(Math.max(it.z, -hd - e.minZ), hd - e.maxZ);
  if (p.type === 'lamp') {
    const wl = nearestWall(it.x, it.z), reach = (p.neck || 20) * 0.8;
    if (wl.dist > reach) { if (wl.nz) it.z = wl.nz * (hd - reach); else it.x = wl.nx * (hw - reach); }
  }
  const [lo, hi] = yRange(p);
  it.y = Math.round(Math.min(Math.max(it.y, lo), hi) * 2) / 2;
}
const rampAng = (it, p) => p.rampFit ? Math.asin(Math.min(1, Math.max(0.05, (it.y + p.h) / (p.ramp || 1)))) : ANG;
function rampEnd(it, p){
  const A = rampAng(it, p), L = p.ramp || 0, r = it.rot * Math.PI / 180, run = L * Math.cos(A), side = p.rampSide === 'right';
  const lx = side ? p.w / 2 + run : 0, lz = side ? 0 : p.d / 2 + run;
  return {x: it.x + lx * Math.cos(r) + lz * Math.sin(r), z: it.z - lx * Math.sin(r) + lz * Math.cos(r), y: it.y + p.h - L * Math.sin(A)};
}
// 수면 기준 높이: 육지·은신처는 윗면, 여과기는 샤워바, 램프는 갓 아래
function level(it, p, k){
  const w = wa();
  if (p.type === 'filter' && it.in) {
    if ((k || selPart) === 'in') return ['흡입구 윗끝', it.in.y + (p.strainer || 9) - w];
    return ['샤워바', it.out.y - w];
  }
  if (p.type === 'lamp') return ['램프', it.y - w];
  return ['윗면', it.y + p.h - w];
}
const rel = d => Math.abs(d) < 0.25 ? '수면과 같은 높이' : d > 0 ? `수면 위 ${fmt(d)}cm` : `수면 아래 ${fmt(-d)}cm`;

function checks(){
  const T = S.tank, w = wa(), out = [];
  if (w <= 0) out.push(['bad', '물높이가 바닥재보다 낮아요']);
  else {
    const k = w / T.shell;
    out.push(k <= 2.5
      ? ['ok', `모래 위 물깊이 ${fmt(w)}cm, 등껍질의 ${fmt(k)}배예요. 바닥에서 숨 쉬러 올라가기 쉬워요`]
      : ['warn', `모래 위 물깊이 ${fmt(w)}cm, 등껍질의 ${fmt(k)}배로 깊은 편이에요. 수면까지 이어지는 돌이나 경사로가 있으면 좋아요`]);
  }
  for (const it of S.placed) {
    const p = prod(it.pid); if (!p) continue;
    const n = p.name;
    if (p.type === 'dock') {
      const top = it.y + p.h - w;
      if (top <= 0) out.push(['bad', `${n}: 윗면이 물에 ${fmt(-top)}cm 잠겨요`]);
      else out.push([top >= 0.5 ? 'ok' : 'warn', `${n}: 윗면이 물 위로 ${fmt(top)}cm 나와요`]);
      if (p.ramp > 0 && p.hang) {
        const e = rampEnd(it, p);
        if (e.y < w) out.push(['ok', `${n}: 계단 끝이 수면 아래 ${fmt(w - e.y)}cm라 물에서 바로 올라올 수 있어요`]);
        else out.push(['bad', `${n}: 계단 끝이 수면 위 ${fmt(e.y - w)}cm라 물에서 닿지 않아요. 육지를 ${fmt(e.y - w + 1)}cm 내려요`]);
      } else if (p.ramp > 0) {
        const e = rampEnd(it, p);
        if (e.y <= 1) out.push(['ok', `${n}: 경사로 끝이 바닥에 닿아요`]);
        else {
          const st = S.placed.find(o => {
            const q = prod(o.pid);
            if (!q || o === it || (q.type !== 'stone' && q.type !== 'box')) return false;
            const b = extents(o);
            const inside = e.x >= o.x + b.minX - 2 && e.x <= o.x + b.maxX + 2 && e.z >= o.z + b.minZ - 2 && e.z <= o.z + b.maxZ + 2;
            return inside && Math.abs(o.y + q.h - e.y) <= 2;
          });
          if (st) out.push(['ok', `${n}: 경사로 끝이 ${prod(st.pid).name} 위에 닿아요`]);
          else out.push(['warn', `${n}: 경사로 끝이 바닥에서 ${fmt(e.y)}cm 떠 있어요. 판석을 쌓거나 육지를 내려요`]);
        }
      }
    }
    if (p.type === 'shelf') {
      const top = it.y + p.h - w;
      out.push(['ok', top < 0 ? `${n}: 수면 아래 ${fmt(-top)}cm에 있는 물속 쉼터예요` : `${n}: 윗면이 물 위로 ${fmt(top)}cm 나와요`]);
    }
    if (p.type === 'heater') {
      const top = it.y + p.h - w;
      if (top > 0) out.push(['warn', `${n}: 물 밖으로 ${fmt(top)}cm 나와요. 설명서의 최소 수위선을 확인해요`]);
      else out.push(['ok', `${n}: 물에 다 잠겨요`]);
    }
    if (p.type === 'filter' && it.in && it.out) {
      const st = it.in.y + (p.strainer || 9), s = it.out.y - w, dd = segDist(it.in.x, it.in.z, barGeo(it.out, p));
      out.push(st > w ? ['warn', `${n}: 흡입구 위쪽 ${fmt(st - w)}cm가 물 밖으로 나와요. 흡입구를 내리거나 물을 더 채워요`] : ['ok', `${n}: 흡입구가 물에 다 잠겨요`]);
      if (dd < 20) out.push(['warn', `${n}: 흡입구와 샤워바 사이가 ${fmt(dd)}cm로 가까워요. 멀리 떨어뜨릴수록 물이 수조 전체를 돌아요`]);
      out.push(s > 0 ? ['warn', `${n}: 샤워바가 수면 위 ${fmt(s)}cm라 물이 떨어지면서 튀고 소리가 나요`] : ['ok', `${n}: 샤워바가 수면 아래 ${fmt(-s)}cm에 있어요`]);
    }
    if (p.type === 'lamp') {
      const dk = S.placed.find(o => {
        const q = prod(o.pid); if (!q || q.type !== 'dock') return false;
        const b = extents(o);
        return it.x >= o.x + b.minX - 3 && it.x <= o.x + b.maxX + 3 && it.z >= o.z + b.minZ - 3 && it.z <= o.z + b.maxZ + 3;
      });
      if (!dk) out.push(['warn', `${n}: 램프 아래에 육지가 없어요. 육지 위로 옮겨요`]);
      else {
        const gap = it.y - (dk.y + prod(dk.pid).h);
        out.push(gap < 15 ? ['warn', `${n}: 육지 윗면까지 ${fmt(gap)}cm로 가까워요. 등이 너무 뜨거워지지 않게 램프를 조금 올려요`] : ['ok', `${n}: 육지 윗면까지 ${fmt(gap)}cm예요. 윗면 온도를 온도계로 재서 맞춰요`]);
      }
      if (it.y - w < 5) out.push(['warn', `${n}: 수면에서 ${fmt(it.y - w)}cm라 물이 튀면 뜨거운 전구가 깨질 수 있어요`]);
    }
    if (p.cap && (p.type === 'heater' || p.type === 'filter')) {
      const L = Math.round(vol());
      out.push(L > p.cap ? ['warn', `${n}: 물 양이 약 ${L}L인데 판매 페이지 기준 ${p.cap}L 이하용이에요`] : ['ok', `${n}: 물 양 약 ${L}L, 판매 페이지 기준 ${p.cap}L 이하 안이에요`]);
    }
    if (p.type !== 'lamp' && !p.surface && it.y + p.h > T.h - T.sand) out.push(['warn', `${n}: 수조 높이를 넘어요`]);
  }
  return out;
}
const LBL = {ok:'괜찮아요', warn:'확인 필요', bad:'문제'};
function renderChecks(){
  const cs = checks(), bad = cs.filter(c => c[0] === 'bad').length, warn = cs.filter(c => c[0] === 'warn').length;
  $('checks').innerHTML = cs.map(([s, t]) => `<li><i class="${s}" aria-label="${LBL[s]}"></i><span>${esc(t)}</span></li>`).join('');
  $('ck-sum').textContent = bad || warn ? [bad ? `문제 ${bad}` : '', warn ? `확인 ${warn}` : ''].filter(Boolean).join(' · ') : '모두 괜찮아요';
}
function renderStats(){
  const T = S.tank, ps = presetOf(T);
  $('stats').textContent = `${ps ? ps[0] + ' ' : ''}${fmt(T.w)}×${fmt(T.d)}×${fmt(T.h)}cm · 모래 위 물깊이 ${fmt(wa())}cm · 물 약 ${Math.round(vol())}L`;
}
function renderPresets(){
  const T = S.tank;
  $('presets').innerHTML = PRESETS.map(([n, w, d, h], i) => `<button type="button" data-pi="${i}" aria-pressed="${T.w === w && T.d === d && T.h === h}" title="${w}×${d}×${h}cm">${n}</button>`).join('');
}
function thumbHTML(p, cls){
  return okImg(p.img) ? `<img class="${cls}" src="${esc(p.img)}" alt="">` : `<span class="swatch" style="background:${COLORS[p.type] || COLORS.box}"></span>`;
}
const sizeText = p => p.type === 'sand' ? '바닥재' : p.type === 'bg' ? '뒷벽 배경' : p.type === 'filter' && p.can && p.can.w ? `본체 ${fmt(p.can.w)}×${fmt(p.can.d)}×${fmt(p.can.h)}cm` : `${fmt(p.w)}×${fmt(p.d)}×${fmt(p.h)}cm`;
function renderLib(){
  const cnt = {};
  S.placed.forEach(o => { cnt[o.pid] = (cnt[o.pid] || 0) + 1; });
  const row = p => {
    const sand = p.type === 'sand', on = sand && S.subst === p.id, bg = p.type === 'bg', bgOn = bg && !!cnt[p.id];
    const meta = [sizeText(p), won(p.price), cnt[p.id] && !bg ? `수조에 ${cnt[p.id]}개` : '', on ? '깔려 있어요' : bgOn ? '붙어 있어요' : ''].filter(Boolean).join(' · ') + (!isMine(p) && okLink(p.link) ? ` · <a class="find" href="${esc(p.link)}" target="_blank" rel="noopener">${buyLabel(p)}</a>` : '');
    const btn = sand ? (on ? '' : `<button type="button" class="add" data-id="${esc(p.id)}">깔기</button>`) : bg ? (bgOn ? `<button type="button" class="add" data-unbg="${esc(p.id)}">떼기</button>` : `<button type="button" class="add" data-id="${esc(p.id)}">붙이기</button>`) : `<button type="button" class="add" data-id="${esc(p.id)}">넣기</button>`;
    return `<li${sand || bg ? '' : ` draggable="true" data-drag="${esc(p.id)}"`}>${thumbHTML(p, 'thumb')}<div class="info"><span class="pname">${esc(p.name)}</span><span class="pmeta">${meta}</span></div>${btn}<button type="button" class="del" data-del="${esc(p.id)}" aria-label="${esc(p.name)} 목록에서 삭제">×</button></li>`;
  };
  const mine = S.lib.filter(isMine), find = S.lib.filter(p => !isMine(p) && (p.tpl || p.find)), other = S.lib.filter(p => !isMine(p) && !p.tpl && !p.find);
  $('lib').innerHTML = (mine.length ? `<p class="grp">내 물건</p><ul>${mine.map(row).join('')}</ul>` : '') + (find.length ? `<p class="grp">검색해서 찾을 상품</p><ul>${find.map(row).join('')}</ul>` : '') + (other.length ? `<p class="grp">살 수 있는 상품</p><ul>${other.map(row).join('')}</ul>` : '');
  $('disc').hidden = !S.lib.some(p => /link\.coupang\.com/i.test(p.link || ''));
}
function renderSubst(){
  const p = S.subst && prod(S.subst), box = $('subst');
  if (!p) { box.innerHTML = '<p class="note">바닥재는 기본 모래색으로 그렸어요. 상품 목록에서 바닥재를 깔면 바뀌어요</p>'; return; }
  box.innerHTML = `${thumbHTML(p, 'thumb')}<div class="info"><div class="selname">${esc(p.name)}</div><div class="selmeta">깔린 바닥재${p.price ? ' · ' + won(p.price) : ''}</div><div class="frow">${okLink(p.link) ? `<a class="buy" href="${esc(p.link)}" target="_blank" rel="noopener sponsored">쿠팡에서 보기</a>` : ''}<button type="button" class="linkbtn" id="b-unsand">기본 모래로</button></div></div>`;
}
function renderSel(){
  const it = S.placed.find(o => o.uid === S.sel), p = it && prod(it.pid), box = $('sel');
  if (!p) { box.innerHTML = '<p class="note">수조에서 상품을 누르면 높이와 방향을 바꾸거나 뺄 수 있어요</p>'; return; }
  const fil = p.type === 'filter';
  if (fil) clamp(it);
  const fields = fil ? [['in', '흡입구 높이 (스트레이너 아래 끝)', it.in], ['out', '샤워바 높이', it.out]] : [['it', p.type === 'lamp' ? '램프 갓 높이' : '바닥에서 높이', it]];
  const rng = k => k === 'it' ? yRange(p) : partRange(k, p);
  const field = ([k, lab, o]) => {
    const [lo, hi] = rng(k), [ll, d] = level(it, p, k === 'it' ? null : k);
    return `<div class="field"><label for="h-num-${k}">${lab} (cm)</label><div class="frow"><input id="h-range-${k}" type="range" min="${lo}" max="${hi}" step="0.5" value="${o.y}" aria-label="${lab}"><input id="h-num-${k}" type="number" inputmode="decimal" min="${lo}" max="${hi}" step="0.5" value="${o.y}"></div><div class="lev" id="lev-${k}">${ll} <b>${rel(d)}</b></div></div>`;
  };
  box.innerHTML = `<div class="selrow">${thumbHTML(p, 'thumb')}<div><div class="selname">${esc(p.name)}</div><div class="selmeta">${esc(TYPES[p.type] || '기타')} · ${sizeText(p)}${p.price ? ' · ' + won(p.price) : ''}</div>${p.note ? `<div class="selmeta">${esc(p.note)}</div>` : ''}</div></div>
  ${okLink(p.link) ? `<a class="buy" href="${esc(p.link)}" target="_blank" rel="noopener sponsored">${buyLabel(p)}</a>` : ''}
  ${fields.map(field).join('')}
  ${p.type === 'lamp' || fil ? '' : p.wall ? `<div class="field"><label>거는 벽 <b id="r-val">${WNAME[it.side || 'back']}</b></label><div class="frow"><button id="r-l" type="button" aria-label="시계 반대 방향 다음 벽으로">↺ 90°</button><button id="r-r" type="button" aria-label="시계 방향 다음 벽으로">↻ 90°</button></div></div>` : `<div class="field"><label for="r-range">방향 <b id="r-val">${it.rot}°</b></label><div class="frow"><button id="r-l" type="button" aria-label="시계 반대 방향으로 15도 돌리기">↺ 15°</button><input id="r-range" type="range" min="0" max="345" step="15" value="${it.rot - it.rot % 15}"><button id="r-r" type="button" aria-label="시계 방향으로 15도 돌리기">↻ 15°</button></div></div>`}
  ${p.type === 'lamp' ? '<p class="note" style="margin-top:12px">갓을 끌면 집게가 가장 가까운 테두리로 따라가요</p>' : ''}
  <button id="b-del" type="button">수조에서 빼기</button>`;
  let before = null;
  const snap = () => { before = before ?? JSON.stringify(S.placed); };
  const commit = () => { if (before) { push(before); before = null; save(); } };
  for (const [k, , o] of fields) {
    const hr = $('h-range-' + k), hn = $('h-num-' + k), [lo, hi] = rng(k);
    const setY = v => { o.y = Math.min(Math.max(v, lo), hi); if (fil) { selPart = k; clamp(it); } place(it); renderChecks(); showLev(it, p); };
    hr.addEventListener('pointerdown', snap); hr.addEventListener('focus', snap);
    hr.addEventListener('input', () => { setY(+hr.value); hn.value = o.y; });
    hr.addEventListener('change', commit);
    hn.addEventListener('focus', snap);
    hn.addEventListener('input', () => { const v = parseFloat(hn.value); if (!isNaN(v)) { setY(v); hr.value = o.y; } });
    hn.addEventListener('change', () => { hn.value = o.y; commit(); });
  }
  const rr = $('r-range');
  if (rr) {
    rr.addEventListener('pointerdown', snap); rr.addEventListener('focus', snap);
    rr.addEventListener('input', () => turn(it, +rr.value - it.rot, false));
    rr.addEventListener('change', commit);
  }
  if ($('r-l')) {
    $('r-l').addEventListener('click', () => turn(it, p.wall ? 90 : 15, true));
    $('r-r').addEventListener('click', () => turn(it, p.wall ? -90 : -15, true));
  }
  $('b-del').addEventListener('click', removeSelected);
}
function showLev(it, p){
  if (!p || S.sel !== it.uid) return;
  for (const k of ['it', 'in', 'out']) {
    const el = $('lev-' + k); if (!el) continue;
    const [lab, d] = level(it, p, k === 'it' ? null : k); el.innerHTML = `${lab} <b>${rel(d)}</b>`;
  }
}
// 방향 바꾸기: 패널·키보드에서 같이 써요
function turn(it, deg, record){
  const p = prod(it.pid);
  if (record) push();
  if (p && p.wall) it.side = WORDER[(WORDER.indexOf(it.side || 'back') + (deg > 0 ? 1 : 3)) % 4];
  else it.rot = ((Math.round(it.rot + deg) % 360) + 360) % 360;
  clamp(it); place(it); renderChecks();
  if ($('r-val') && S.sel === it.uid) { $('r-val').textContent = p && p.wall ? WNAME[it.side] : it.rot + '°'; if ($('r-range')) $('r-range').value = it.rot - it.rot % 15; }
  showLev(it, prod(it.pid));
  if (record) save();
}
function removeSelected(){
  if (S.sel == null) return;
  push(); S.placed = S.placed.filter(o => o.uid !== S.sel); S.sel = null;
  rebuild(); refresh(); save();
}
function refresh(){ renderStats(); renderPresets(); renderChecks(); renderSel(); renderLib(); renderSubst(); renderBuy(); }

function fillTank(){
  const T = S.tank;
  [['t-w', T.w], ['t-d', T.d], ['t-h', T.h], ['t-s', T.sand], ['t-water', T.water], ['t-shell', T.shell]].forEach(([id, v]) => { $(id).value = v; });
}
function readTank(){
  const v = id => parseFloat($(id).value);
  const t = {w:v('t-w'), d:v('t-d'), h:v('t-h'), sand:v('t-s'), water:v('t-water'), shell:v('t-shell')};
  if (![t.w, t.d, t.h].every(n => n >= 10 && n <= 300)) return [null, '가로·앞뒤·높이는 10~300cm로 넣어 주세요'];
  if (!(t.sand >= 0 && t.sand < t.h)) return [null, '바닥재 두께는 0 이상, 수조 높이보다 작게 넣어 주세요'];
  if (!(t.water > t.sand && t.water <= t.h)) return [null, '물높이는 바닥재보다 높고 수조 높이 이하로 넣어 주세요'];
  if (!(t.shell >= 1 && t.shell <= 60)) return [null, '등껍질 길이는 1~60cm로 넣어 주세요'];
  return [t, ''];
}

function shrink(f){
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 240 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.8));
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    im.src = u;
  });
}

function setSubst(pid){
  S.subst = pid; buildTank(); refresh(); save();
}
function addToTank(pid, at){
  const p = prod(pid); if (!p) return;
  if (p.type === 'sand') { setSubst(pid); return; }
  if (p.type === 'bg' && S.placed.some(o => o.pid === pid)) return;
  push();
  const rim = S.tank.h - S.tank.sand;
  const y = p.hang ? Math.max(wa() - 1, 0) : p.type === 'lamp' ? rim + 8 : p.type === 'filter' ? Math.max(wa() - 2, 0) : p.type === 'dock' ? Math.max(wa() - p.h + 1, 0) : p.type === 'heater' ? 1 : 0;
  const spot = at || (p.type === 'lamp' || p.type === 'filter' || p.type === 'bg' || p.wall || p.hang ? {x:0, z:0} : freeSpot(p));
  const it = {uid:S.next++, pid, x:spot.x, z:spot.z, y, rot:0};
  if (p.wall && at) it.side = nearestWall(at.x, at.z).side;
  clamp(it); S.placed.push(it); S.sel = it.uid;
  rebuild(); refresh(); save();
  const r = $('stage').getBoundingClientRect();
  if (r.bottom < 80 || r.top > innerHeight - 80) $('stage').scrollIntoView({behavior: STILL ? 'auto' : 'smooth', block:'center'});
}
