// 처음 시점으로 (부드럽게 이동)
function homeView(now){
  if (!three) return;
  const g = viewGoal();
  three.ctl.maxDistance = g.pos.length() * 2.5;
  if (now || STILL) { three.cam.position.copy(g.pos); three.ctl.target.copy(g.tgt); three.goal = null; three.ctl.update(); }
  else three.goal = g;
}

function pick(e){
  const r = three.ren.domElement.getBoundingClientRect();
  three.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  three.ray.setFromCamera(three.ndc, three.cam);
}
function hitItem(e){
  pick(e);
  const hits = three.ray.intersectObjects(three.items.children, true);
  if (hits.length) {
    let o = hits[0].object, part = null;
    while (o && o.userData.uid == null) { part = part || o.userData.part || null; o = o.parent; }
    const it = o && S.placed.find(q => q.uid === o.userData.uid);
    if (it) return {it, part};
  }
  return nearest(e, 28);
}
// 끄는 대상: 여과기는 흡입구·샤워바 따로, 나머지는 상품 전체
const tgtOf = (it, part) => part === 'in' ? it.in : part === 'out' ? it.out : it;
// 끄는 면: 그냥 끌면 바닥과 나란한 면, Shift를 누르면 화면을 향한 세로 면(높이)
function anchor(e){
  const it = drag.it, o = tgtOf(it, drag.part), p = prod(it.pid), lift = drag.part === 'in' ? (p.strainer || 9) / 2 : 0;
  const base = S.tank.sand + o.y + lift, pos = new THREE.Vector3(o.x, base, o.z), pt = new THREE.Vector3();
  if (drag.mode === 'height') {
    const n = new THREE.Vector3().subVectors(three.cam.position, pos); n.y = 0;
    if (n.lengthSq() < 1e-6) n.set(0, 0, 1);
    drag.plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n.normalize(), pos);
  } else drag.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -base);
  pick(e);
  if (!three.ray.ray.intersectPlane(drag.plane, pt)) return false;
  drag.dx = o.x - pt.x; drag.dz = o.z - pt.z; drag.dy = S.tank.sand + o.y - pt.y;
  return true;
}
function onMove(e){
  if (!drag) return;
  const mode = e.shiftKey ? 'height' : 'floor';
  if (mode !== drag.mode) { drag.mode = mode; anchor(e); return; }
  pick(e);
  const pt = new THREE.Vector3(), it = drag.it, p = prod(it.pid), o = tgtOf(it, drag.part);
  if (!three.ray.ray.intersectPlane(drag.plane, pt)) return;
  if (drag.mode === 'height') {
    const k = drag.part || 'it', [lo, hi] = drag.part ? partRange(drag.part, p) : yRange(p);
    o.y = Math.round(Math.min(Math.max(pt.y + drag.dy - S.tank.sand, lo), hi) * 2) / 2;
    if (p.type === 'filter') clamp(it);
    if ($('h-range-' + k)) { $('h-range-' + k).value = o.y; $('h-num-' + k).value = o.y; }
  } else {
    o.x = pt.x + drag.dx; o.z = pt.z + drag.dz;
    if (p.wall) it.side = nearestWall(it.x, it.z).side;
    clamp(it);
    if (p.wall && $('r-val')) $('r-val').textContent = WNAME[it.side];
  }
  showLev(it, p);
  drag.moved = true; place(it); renderChecks();
}
function onUp(){
  window.removeEventListener('pointermove', onMove);
  if (three) { three.ctl.enabled = true; three.ren.domElement.style.cursor = ''; }
  if (!drag) return;
  if (drag.moved) { push(drag.before); save(); }
  drag = null;
}
// 상품에서 조금 빗나가도 가장 가까운 상품을 잡아요
function nearest(e, px){
  const r = three.ren.domElement.getBoundingClientRect(), v = new THREE.Vector3(), s = S.tank.sand;
  let best = null, bd = px;
  for (const it of S.placed) {
    const p = prod(it.pid); if (!p || p.type === 'bg') continue;
    const pts = p.type === 'filter' && it.in ? [['in', it.in.x, s + it.in.y + (p.strainer || 9) / 2, it.in.z], ['out', it.out.x, s + it.out.y, it.out.z]] : [[null, it.x, s + it.y + p.h / 2, it.z]];
    for (const [part, x, y, z] of pts) {
      v.set(x, y, z).project(three.cam);
      const d = Math.hypot((v.x + 1) / 2 * r.width + r.left - e.clientX, (1 - v.y) / 2 * r.height + r.top - e.clientY);
      if (d < bd) { bd = d; best = {it, part}; }
    }
  }
  return best;
}
function onDown(e){
  if (!three || e.target !== three.ren.domElement || e.button !== 0) return;
  const hit = hitItem(e);
  if (!hit) {
    const sx = e.clientX, sy = e.clientY;
    window.addEventListener('pointerup', ev => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6 && S.sel != null) { S.sel = null; selPart = null; highlight(); renderSel(); save(); }
    }, {once:true});
    return;
  }
  e.stopPropagation(); e.preventDefault();
  const it = hit.it, p = prod(it.pid), part = p.type === 'filter' ? (hit.part || 'out') : null;
  three.ctl.enabled = false;
  const changed = S.sel !== it.uid || selPart !== part;
  S.sel = it.uid; selPart = part;
  if (changed) { highlight(); renderSel(); save(); }
  if (part === 'can') { window.addEventListener('pointerup', () => { if (three) three.ctl.enabled = true; }, {once:true}); return; }
  drag = {it, part, mode:e.shiftKey ? 'height' : 'floor', before:JSON.stringify(S.placed), moved:false};
  if (!anchor(e)) { drag = null; three.ctl.enabled = true; return; }
  three.ren.domElement.style.cursor = 'grabbing';
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp, {once:true});
  window.addEventListener('pointercancel', onUp, {once:true});
}
// 마우스를 상품에 올리면 손 모양 커서
let hoverReq = 0;
function onHover(e){
  if (drag || e.buttons || hoverReq || e.pointerType !== 'mouse') return;
  const x = e.clientX, y = e.clientY;
  hoverReq = requestAnimationFrame(() => { hoverReq = 0; if (three && !drag) { const h = hitItem({clientX:x, clientY:y}); three.ren.domElement.style.cursor = h ? (h.part === 'can' ? 'pointer' : 'grab') : ''; } });
}
function onKey(e){
  const t = e.target;
  if (t && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName)) return;
  if ($('buydlg').open) return;
  if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undo(); return; }
  const it = S.placed.find(o => o.uid === S.sel); if (!it) return;
  const k = e.key;
  if (k === 'r' || k === 'R' || k === 'e' || k === 'E') turn(it, 15, true);
  else if (k === 'q' || k === 'Q') turn(it, -15, true);
  else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); removeSelected(); }
  else if (k === 'Escape') { S.sel = null; selPart = null; highlight(); renderSel(); save(); }
  else if (k.startsWith('Arrow')) {
    const p = prod(it.pid), part = p.type === 'filter' ? (selPart === 'in' ? 'in' : selPart === 'can' ? null : 'out') : null;
    if (p.type === 'filter' && !part) return;
    const o = tgtOf(it, part);
    e.preventDefault(); push();
    if (e.shiftKey && (k === 'ArrowUp' || k === 'ArrowDown')) o.y += k === 'ArrowUp' ? 0.5 : -0.5;
    else { o.x += k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0; o.z += k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0; }
    clamp(it); place(it); renderChecks(); renderSel(); save();
  }
}

function initThree(){
  const st = $('stage');
  if (!window.THREE || !THREE.OrbitControls) { $('help').textContent = '3D 화면을 불러오지 못했어요. 새로고침해 보세요'; return; }
  try {
    const ren = new THREE.WebGLRenderer({antialias:true});
    ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    ren.outputEncoding = THREE.sRGBEncoding;
    ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1;
    ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
    st.prepend(ren.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 1, 1, 2000);
    cam.position.set(58, 62, 92);
    const ctl = new THREE.OrbitControls(cam, ren.domElement);
    ctl.enableDamping = true; ctl.dampingFactor = 0.12; ctl.screenSpacePanning = true;
    ctl.minDistance = 15; ctl.maxDistance = 300; ctl.maxPolarAngle = Math.PI / 2 - 0.02;
    ctl.mouseButtons = {LEFT:THREE.MOUSE.ROTATE, MIDDLE:THREE.MOUSE.DOLLY, RIGHT:THREE.MOUSE.PAN};
    ctl.touches = {ONE:THREE.TOUCH.ROTATE, TWO:THREE.TOUCH.DOLLY_PAN};
    three = {ren, scene, cam, ctl, goal:null, tank:new THREE.Group(), items:new THREE.Group(), groups:new Map(), ray:new THREE.Raycaster(), ndc:new THREE.Vector2(), aniso:ren.capabilities.getMaxAnisotropy()};
    ctl.addEventListener('start', () => { three.goal = null; });
    makeTextures();
    const setBg = () => { const bg = ctex(bgCanvas(!!PL.dark), true); bg.wrapS = bg.wrapT = THREE.ClampToEdgeWrapping; if (scene.background) scene.background.dispose(); scene.background = bg; };
    three.setBg = setBg; setBg();
    if (DARK && DARK.addEventListener) DARK.addEventListener('change', setBg);
    if (THREE.RoomEnvironment) { const pm = new THREE.PMREMGenerator(ren); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture; pm.dispose(); }
    else scene.environment = makeEnv(ren);
    ren.toneMappingExposure = 0.95;
    three.hemi = new THREE.HemisphereLight(0xf3f6ff, 0x5a4a3c, 0.18); scene.add(three.hemi);
    const key = new THREE.DirectionalLight(0xfff1e0, 1.25);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
    const fill = new THREE.DirectionalLight(0xe6f1ff, 0.18);
    scene.add(key, key.target, fill);
    three.key = key; three.fill = fill;
    const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(new Array(12).fill(0), 3));
    three.outline = new THREE.LineLoop(og, new THREE.LineBasicMaterial({color:0x5ed0d8, depthTest:false, transparent:true}));
    three.outline.renderOrder = 9; three.outline.visible = false;
    const sb = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({color:0x5ed0d8, depthTest:false, transparent:true, opacity:0.6}));
    sb.renderOrder = 9; sb.visible = false;
    scene.add(three.tank, three.items, three.outline, sb);
    const fit = () => {
      const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return;
      ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(fit); ro.observe(st); fit();
    st.addEventListener('pointerdown', onDown, {capture:true});
    ren.domElement.addEventListener('pointermove', onHover);
    ren.domElement.addEventListener('contextmenu', e => e.preventDefault());
    const tag = $('tag'), v = new THREE.Vector3();
    const short = s => s.length > 16 ? s.slice(0, 15) + '…' : s;
    const clock = new THREE.Clock(); let time = 0;
    const loop = () => {
      requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!STILL) {
        time += dt;
        TEX.wnorm.offset.x += dt * 0.012; TEX.wnorm.offset.y += dt * 0.007;
        if (three.surf) waveSurf(time);
        if (three.caus) three.caus.material.uniforms.t.value = time * 0.5;
        three.groups.forEach(g => { if (g.userData.tick) g.userData.tick(dt); });
      }
      three.groups.forEach(g => {
        const t = g.userData.t, q = g.position; if (!t) return;
        q.x += (t.x - q.x) * 0.3; q.y += (t.y - q.y) * 0.3; q.z += (t.z - q.z) * 0.3;
        const d = t.r - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * 0.25;
      });
      if (three.goal) {
        cam.position.lerp(three.goal.pos, 0.12); ctl.target.lerp(three.goal.tgt, 0.12);
        if (cam.position.distanceTo(three.goal.pos) < 0.3) three.goal = null;
      }
      ctl.update();
      const it = S.placed.find(o => o.uid === S.sel), g = it && three.groups.get(it.uid), p = it && prod(it.pid);
      if (g && p) {
        const bb = selBox(it, p, g);
        sb.visible = true; sb.scale.set(bb.sx, bb.sy, bb.sz); sb.rotation.y = bb.ry; sb.position.set(bb.x, bb.y, bb.z);
        v.set(bb.x, bb.top, bb.z).project(cam);
        if (v.z < 1) {
          tag.style.display = 'block';
          tag.style.left = (v.x + 1) / 2 * st.clientWidth + 'px'; tag.style.top = (1 - v.y) / 2 * st.clientHeight + 'px';
          const txt = tagHTML(it, p, short);
          if (tag.dataset.t !== txt) { tag.innerHTML = txt; tag.dataset.t = txt; }
        } else tag.style.display = 'none';
      } else { sb.visible = false; tag.style.display = 'none'; }
      ren.render(scene, cam);
    };
    loop();
  } catch (err) {
    three = null;
    $('help').textContent = '이 기기에서는 3D 화면을 띄울 수 없어요. 점검과 목록은 그대로 쓸 수 있어요';
  }
}

function bind(){
  $('undo').addEventListener('click', undo);
  $('home').addEventListener('click', () => homeView());
  $('cap-stop').addEventListener('click', () => { if (CAPJOB) CAPJOB.abort(); });
  $('cap-manual').addEventListener('click', () => { $('addbox').open = true; $('addbox').scrollIntoView({behavior:STILL ? 'auto' : 'smooth', block:'start'}); });
  $('b-cap').addEventListener('click', () => { if (CAPOK === false) { $('cap-msg').textContent = capWhyText(); return; } if (!CAPJOB) $('cap-msg').textContent = '사진 고르는 창이 열려요. 캡처를 고르면 바로 읽기 시작해요'; });
  $('cap-file').addEventListener('change', e => { const fs = [...(e.target.files || [])]; e.target.value = ''; if (fs.length) capFromFiles(fs); else $('cap-msg').textContent = '캡처를 고르지 않았어요. 다시 눌러 골라 주세요'; });
  $('cap-file').addEventListener('cancel', () => { if (!CAPJOB) $('cap-msg').textContent = '캡처를 고르지 않았어요. 다시 눌러 골라 주세요'; });
  $('b-look').addEventListener('click', () => { if (LOOKOK === false && !window.claude) { $('look-msg').textContent = '수조 사진 읽기는 곧 열려요'; return; } if (!LOOKJOB) $('look-msg').textContent = '사진 고르는 창이 열려요. 수조 사진을 고르면 바로 읽기 시작해요'; });
  $('look-file').addEventListener('cancel', () => { if (!LOOKJOB) $('look-msg').textContent = '사진을 고르지 않았어요. 다시 눌러 골라 주세요'; });
  const pics = list => [...(list || [])].filter(f => /^image\//.test(f.type || ''));
  const dropBox = (box, take) => {
    const el = document.querySelector(box);
    el.addEventListener('dragover', e => { if (![...(e.dataTransfer && e.dataTransfer.types || [])].includes('Files')) return; e.preventDefault(); el.classList.add('over'); });
    el.addEventListener('dragleave', e => { if (!el.contains(e.relatedTarget)) el.classList.remove('over'); });
    el.addEventListener('drop', e => { const fs = pics(e.dataTransfer && e.dataTransfer.files); el.classList.remove('over'); if (!fs.length) return; e.preventDefault(); take(fs); });
  };
  dropBox('.capbox', fs => { if (!CAPJOB) capFromFiles(fs); });
  dropBox('.ladd', fs => { if (!LOOKJOB) lookFromPhoto(fs[0]); });
  // 캡처를 붙여 넣으면 보고 있는 탭에 맞게 읽어요
  document.addEventListener('paste', e => {
    const fs = pics(e.clipboardData && e.clipboardData.files);
    if (!fs.length) return;
    e.preventDefault();
    if (!$('pn-gal').hidden) { if (!LOOKJOB) lookFromPhoto(fs[0]); return; }
    if ($('pn-edit').hidden) showTab('edit');
    if (!CAPJOB) { $('b-cap').scrollIntoView({behavior:STILL ? 'auto' : 'smooth', block:'center'}); capFromFiles(fs); }
  });
  $('f-shape').addEventListener('change', showCapPrev);
  $('b-buy').addEventListener('click', openBuy);
  $('buy-x').addEventListener('click', closeBuy);
  $('buydlg').addEventListener('click', e => {
    if (e.target === e.currentTarget) { closeBuy(); return; }
    const b = e.target.closest('[data-own]');
    if (b) {
      const p = prod(b.dataset.own); if (!p) return;
      BUYUNDO = p.id; ownToggle(p.id, true);
      const n = shortName(p);
      $('buy-msg').innerHTML = `"${esc(n)}"${eul(n)} 내 물건으로 옮겼어요 <button type="button" class="linkbtn" id="buy-undo">되돌리기</button>`;
      $('buy-undo').focus(); return;
    }
    if (e.target.closest('#buy-undo') && BUYUNDO) { ownToggle(BUYUNDO, false); BUYUNDO = null; $('buy-msg').textContent = '되돌렸어요'; }
  });
  window.addEventListener('keydown', onKey);
  $('lib').addEventListener('click', e => {
    const d = e.target.closest('[data-del]'); if (d) { removeProduct(d.dataset.del); return; }
    const u = e.target.closest('[data-unbg]'); if (u) { push(); S.placed = S.placed.filter(o => o.pid !== u.dataset.unbg); rebuild(); refresh(); save(); return; }
    const a = e.target.closest('[data-id]'); if (a) addToTank(a.dataset.id);
  });
  $('lib').addEventListener('dragstart', e => {
    const li = e.target.closest('[data-drag]'); if (!li) return;
    e.dataTransfer.setData('text/plain', li.dataset.drag); e.dataTransfer.effectAllowed = 'copy';
  });
  const stg = $('stage');
  stg.addEventListener('dragover', e => { if (!three) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; stg.classList.add('drop'); });
  stg.addEventListener('dragleave', e => { if (!stg.contains(e.relatedTarget)) stg.classList.remove('drop'); });
  stg.addEventListener('drop', e => {
    e.preventDefault(); stg.classList.remove('drop');
    const pid = e.dataTransfer.getData('text/plain'); if (!three || !prod(pid)) return;
    pick(e);
    const pt = new THREE.Vector3(), hit = three.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -S.tank.sand), pt);
    addToTank(pid, hit ? {x:pt.x, z:pt.z} : null);
  });
  const applyTank = () => {
    const [t, msg] = readTank();
    $('t-err').textContent = msg;
    if (!t) return;
    const offs = S.placed.map(o => { const p = prod(o.pid); return p && p.hang ? o.y - wa() : null; });
    S.tank = t;
    S.placed.forEach((o, i) => { if (offs[i] != null) o.y = wa() + offs[i]; });
    S.placed.forEach(clamp);
    buildTank(); rebuild(); refresh(); save();
  };
  $('tankf').addEventListener('input', applyTank);
  $('presets').addEventListener('click', e => {
    const b = e.target.closest('[data-pi]'); if (!b) return;
    const [, w, d, h] = PRESETS[+b.dataset.pi], T = S.tank;
    const sand = Math.min(T.sand, h / 4);
    let water = Math.min(T.water, h - 3);
    if (water <= sand) water = sand + Math.min(10, h - sand - 1);
    [['t-w', w], ['t-d', d], ['t-h', h], ['t-s', sand], ['t-water', water]].forEach(([id, v]) => { $(id).value = v; });
    applyTank();
  });
  const f = $('addf');
  f.addEventListener('input', e => {
    $('f-err').textContent = '';
    if (e.target.id && e.target.type !== 'file' && e.target.type !== 'checkbox') { S.draft[e.target.id] = e.target.value; save(); }
  });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const how = e.submitter && e.submitter.value === 'list' ? 'list' : 'place';
    const v = id => $(id).value.trim();
    const name = v('f-name'), sid = v('f-shape'), w = parseFloat(v('f-w')), d = parseFloat(v('f-d')), h = parseFloat(v('f-h'));
    const ramp = parseFloat(v('f-ramp')) || 0, price = parseFloat(v('f-price')) || 0, link = v('f-link'), own = $('f-own').checked;
    const err = $('f-err');
    if (!name) { err.textContent = '상품 이름을 넣어 주세요'; $('f-name').focus(); return; }
    if (!(w > 0 && d > 0 && h > 0)) { err.textContent = '가로·앞뒤·높이를 cm로 넣어 주세요'; $('f-w').focus(); return; }
    if (link && !okLink(link)) { err.textContent = '링크는 https://로 시작해야 해요'; $('f-link').focus(); return; }
    err.textContent = '';
    let img = CAPT ? CAPT.img : '', ar = CAPT ? CAPT.ar : 0, tex = CAPT ? CAPT.tex : '';
    const file = $('f-img').files[0];
    if (file) {
      try { const c = await readPic(file), o = cutout(c, [0, 0, 1, 1]); img = o.url; ar = o.ar; tex = texPatch(c, [0.3, 0.3, 0.7, 0.7]); }
      catch (x) { err.textContent = '사진을 읽지 못해서 사진 없이 넣었어요'; }
    }
    const note = CAPT ? (CAPT.guess ? '크기는 캡처에 없어서 사진으로 어림했어요' : `크기는 캡처에서 읽었어요 · ${CAPT.sizeFrom}`) : '판매 페이지를 보고 직접 적은 크기예요';
    const base = {id:'m' + Date.now().toString(36), name:clip(name, 60), w, d, h, ramp, price, img, ar, tex, cap:CAPT ? CAPT.cap : 0, surface:!!(CAPT && CAPT.surface), link:link || coupang(name), note};
    if (own) base.mine = true; else if (link) base.shop = true; else base.find = true;
    const np = shapeProduct(base, sid);
    UPRODS.push(np);
    if (!saveProds()) { UPRODS.pop(); err.textContent = '저장할 자리가 모자라서 넣지 못했어요. 안 쓰는 상품을 목록에서 지워 주세요'; return; }
    S.lib.push({...np});
    S.draft = {}; f.reset(); CAPT = null; showCapPrev();
    $('cap-msg').textContent = how === 'place' ? `"${name}"${eul(name)} 수조에 넣었어요. 끌어서 자리를 잡아 보세요` : `"${name}"${eul(name)} 목록에 넣었어요. 넣기를 누르면 수조에 들어가요`;
    if (how === 'place') addToTank(np.id); else { renderLib(); save(); }
  });
  $('subst').addEventListener('click', e => { if (e.target.closest('#b-unsand')) setSubst(null); });
  $('plan-sel').addEventListener('change', e => switchPlan(e.target.value));
  $('plan-new').addEventListener('click', () => newPlan(false));
  $('plan-copy').addEventListener('click', () => newPlan(true));
  $('t-name').addEventListener('input', e => { const p = PL.list.find(q => q.id === PL.cur); if (!p) return; p.name = e.target.value.trim().slice(0, 20) || '이름 없는 수조'; saveIdx(); renderPlans(); });
  let arm = 0;
  const disarm = () => { clearTimeout(arm); arm = 0; $('plan-del').textContent = '이 수조 지우기'; $('plan-del').classList.remove('arm'); };
  $('plan-del').addEventListener('click', () => {
    if (PL.list.length < 2) return;
    if (!arm) { $('plan-del').textContent = '한 번 더 누르면 지워져요'; $('plan-del').classList.add('arm'); arm = setTimeout(disarm, 6000); return; }
    disarm(); delPlan();
  });
  $('lights').addEventListener('click', () => { PL.dark = !PL.dark; saveIdx(); applyRoom(); });
  for (const t of ['edit', 'ai', 'gal']) $('tab-' + t).addEventListener('click', () => showTab(t));
  $('tf').addEventListener('input', readTurtle);
  $('tf').addEventListener('submit', e => e.preventDefault());
  $('b-ai').addEventListener('click', aiDecorate);
  $('look-list').addEventListener('click', e => {
    const d = e.target.closest('[data-ldel]');
    if (d) { ULOOKS = ULOOKS.filter(l => l.id !== d.dataset.ldel); saveLooks(); if (S.look === d.dataset.ldel) { S.look = null; renderRef(); save(); } renderLooks(); return; }
    const b = e.target.closest('[data-look]'); if (b) applyLook(b.dataset.look);
  });
  $('look-stop').addEventListener('click', () => { if (LOOKJOB) LOOKJOB.abort(); });
  $('look-file').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) lookFromPhoto(f); });
  $('ref').addEventListener('click', e => {
    if (e.target.closest('#ref-x')) { S.refHide = true; save(); renderRef(); return; }
    if (e.target.tagName === 'IMG') $('ref').classList.toggle('big');
  });
  for (const id of ['ai-out', 'look-out']) $(id).addEventListener('click', e => { if (e.target.closest('[data-undo]')) restorePrev(); });
  $('b-json').addEventListener('click', async () => {
    const txt = JSON.stringify(S.lib.map(({img, ...r}) => r), null, 2);
    try { await navigator.clipboard.writeText(txt); $('json-msg').textContent = '복사했어요. Next.js의 products.json에 그대로 붙여 쓸 수 있어요'; $('json-out').hidden = true; }
    catch (x) { const ta = $('json-out'); ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); $('json-msg').textContent = '자동 복사가 막혀서 아래에 띄웠어요. 전체 선택해서 복사해 주세요'; }
  });
}
