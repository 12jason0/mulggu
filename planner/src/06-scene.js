// 방 불: 끄면 주변광과 반사를 줄이고 램프만 밝게 비춰요
function applyRoom(){
  const dk = !!PL.dark, b = $('lights');
  b.textContent = dk ? '불 켜기' : '불 끄기'; b.setAttribute('aria-pressed', dk);
  if (!three) return;
  three.hemi.intensity = dk ? 0.016 : 0.18; three.fill.intensity = dk ? 0.006 : 0.18;
  three.key.intensity = dk ? 0.035 : 1.25; three.key.color.set(dk ? 0x9fb3e0 : 0xfff1e0);
  three.scene.traverse(o => {
    if (!o.material) return;
    [].concat(o.material).forEach(m => {
      if (m.envMapIntensity !== undefined) {
        if (m.userData.env0 === undefined) m.userData.env0 = m.envMapIntensity;
        m.envMapIntensity = m.userData.env0 * (dk ? (m.transparent ? 0.05 : 0.024) : 1);
      }
      if (o.userData.dim && m.color) {
        if (!m.userData.col0) m.userData.col0 = m.color.clone();
        m.color.copy(m.userData.col0).multiplyScalar(dk ? 0.3 : 1);
      }
    });
  });
  if (three.rul) three.rul.material.opacity = dk ? 0.45 : 1;
  if (three.caus) three.caus.material.uniforms.k.value = dk ? 0.05 : 0.24;
  if (three.wline) three.wline.material.opacity = dk ? 0.35 : 0.9;
  three.groups.forEach(g => { if (g.userData.room) g.userData.room(dk); });
  if (three.setBg && three.dark !== dk) { three.dark = dk; three.setBg(); }
}
function rebuild(){
  if (!three) return;
  const host = three.items;
  while (host.children.length) {
    const g = host.children.pop();
    g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); });
  }
  three.groups.clear(); three.flow = null;
  for (const it of S.placed) {
    const p = prod(it.pid); if (!p) continue;
    const g = meshFor(p); g.userData.uid = it.uid;
    if (!g.userData.fixed && !p.hang && p.type !== 'lamp') {
      const bl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({color:0x000000, alphaMap:TEX.blob, transparent:true, opacity:0.4, depthWrite:false}));
      bl.rotation.x = -Math.PI / 2; bl.scale.set(p.w * 1.12 + 1.5, p.d * 1.12 + 1.5, 1); bl.raycast = () => {}; bl.userData.noShadow = true; bl.userData.blob = true;
      g.add(bl); g.userData.blob = bl;
    }
    host.add(g); three.groups.set(it.uid, g); place(it);
  }
  highlight(); applyRoom();
}
// 물 표면: 잔물결 + 샤워바 근처 물살
function waveSurf(t){
  const pos = three.surf.geometry.attributes.position, f = three.flow;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    let y = 0.1 * Math.sin(x * 0.32 + t * 1.5) + 0.07 * Math.sin(z * 0.45 - t * 1.1 + x * 0.08) + 0.04 * Math.sin((x + z) * 0.85 + t * 2.4);
    if (f && f.near) { const d = segDist(x, z, f); y += 0.32 * Math.exp(-d * 0.1) * Math.sin(d * 0.9 - t * 7); }
    pos.setY(i, y);
  }
  pos.needsUpdate = true; three.surf.geometry.computeVertexNormals();
}
// 바닥에 일렁이는 빛
function causticMat(){
  return new THREE.ShaderMaterial({
    uniforms:{t:{value:0}, k:{value:0.24}},
    vertexShader:'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader:'uniform float t; uniform float k; varying vec2 vP;' +
      'float ca(vec2 uv){ vec2 p = mod(uv * 6.28318, 6.28318) - 250.0; vec2 i = p; float c = 1.0; float s = 0.005;' +
      'for (int n = 0; n < 5; n++) { float tt = t * (1.0 - (3.5 / float(n + 1))); i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));' +
      'c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / s), p.y / (cos(i.y + tt) / s))); }' +
      'c /= 5.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0); }' +
      'void main(){ gl_FragColor = vec4(vec3(0.85, 1.0, 0.97) * ca(vP / 15.0) * k, 1.0); }',
    transparent:true, blending:THREE.AdditiveBlending, depthWrite:false
  });
}
// 앞유리 왼쪽 모서리의 cm 눈금자. 0은 모래 위, 수면 높이를 같이 표시해요
function ruler(T, w){
  const span = T.h - T.sand; if (span <= 0) return null;
  const ppc = Math.min(16, 2000 / span), W = 200, H = Math.ceil(span * ppc) + 40, c = cv(W, H), g = c.getContext('2d'), y0 = H - 20;
  g.font = '600 30px "Pretendard Variable", system-ui, sans-serif'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowOffsetY = 1; g.shadowBlur = 2;
  g.fillStyle = 'rgba(255,255,255,0.9)';
  for (let cm = 0; cm <= span + 1e-6; cm++) {
    const y = Math.round(y0 - cm * ppc) + 0.5, len = cm % 10 === 0 ? 26 : cm % 5 === 0 ? 16 : 9;
    if (ppc < 7 && cm % 5) continue;
    g.fillRect(0, y - 1, len, 2);
    if (cm % 10 === 0 && cm > 0) g.fillText(String(cm), 32, y);
  }
  if (w > 0 && w <= span) {
    const y = Math.round(y0 - w * ppc);
    g.fillStyle = '#5ed0d8'; g.fillRect(0, y - 2, W, 4);
    g.fillText(`수면 ${fmt(w)}`, 32, y - 22);
  }
  const t = ctex(c, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W / ppc, H / ppc), new THREE.MeshBasicMaterial({map:t, transparent:true, depthWrite:false, toneMapped:false}));
  m.position.set(-T.w / 2 + W / ppc / 2 + 0.3, T.sand + (H / 2 - 20) / ppc, T.d / 2 + 0.08); m.renderOrder = 4;
  return m;
}
function buildTank(){
  if (!three) return;
  const T3 = THREE, g = three.tank, T = S.tank;
  while (g.children.length) {
    const c = g.children.pop();
    c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }
  const gt = Math.min(Math.max(T.w / 100, 0.4), 1.2), iw = T.w - 2 * gt, id = T.d - 2 * gt;
  TEX.walnut.repeat.set(1 / 40, 1 / 40);
  const wood = M({color:0xffffff, map:TEX.walnut, roughness:0.55, metalness:0}), inner = M({color:0x9a9289, roughness:0.85}), CW = T.w + 8, CD = T.d + 8, yb = -0.6 - CAB, sy = (yb + 6 - 3.1) / 2, sh2 = CAB - 2.5 - 6;
  const panel = (w, h, d, x, y, z, m, cast, recv) => { const b = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = recv; g.add(b); return b; };
  const topP = new T3.Mesh(slab(rrect(CW, CD, 1.2), 2.5, 0.5), wood); topP.position.y = -3.1; topP.receiveShadow = true; g.add(topP);
  panel(CW - 4, 2, CD - 2, 0, yb + 6 + 1, -0.5, inner, true, false);
  panel(2, sh2, CD, -CW / 2 + 1, sy, 0, wood, true, true); panel(2, sh2, CD, CW / 2 - 1, sy, 0, wood, true, true);
  panel(CW - 4, sh2, 1.2, 0, sy, -CD / 2 + 0.6, inner, true, false);
  panel(CW, 6, CD - 3, 0, yb + 3, -1.5, M({color:0x241912, roughness:0.7}), true, true);
  TEX.floor.repeat.set(4, 4);
  const room = new T3.Group();
  const floorM = M({color:0xffffff, map:TEX.floor, roughness:0.62}), fl = new T3.Mesh(new T3.PlaneGeometry(320, 320), floorM);
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, yb, 60); fl.receiveShadow = true; room.add(fl);
  const wz = -CD / 2 - 22, wall = new T3.Mesh(new T3.PlaneGeometry(320, 260), M({color:0xe9e5de, roughness:0.95}));
  wall.position.set(0, yb + 130, wz); wall.receiveShadow = true; room.add(wall);
  const skirt = new T3.Mesh(new T3.BoxGeometry(320, 8, 1.2), M({color:0xf4f2ee, roughness:0.6})); skirt.position.set(0, yb + 4, wz + 0.6); skirt.receiveShadow = true; room.add(skirt);
  g.add(room);
  g.children.forEach(o => o.traverse(m => { if (m.isMesh) m.userData.dim = true; }));
  const mat = new T3.Mesh(new T3.BoxGeometry(T.w + 0.6, 0.6, T.d + 0.6), M({color:0x111214, roughness:0.9}));
  mat.position.y = -0.3; mat.receiveShadow = true; g.add(mat);
  const sh = Math.max(T.sand - gt, 0.1);
  const sp = S.subst && prod(S.subst), stex = sp && sp.white ? TEX.sandW : sp && sp.gold ? TEX.sandGold : TEX.sand;
  stex.repeat.set(iw / 12, id / 12);
  const sandM = M({color:sp && sp.white ? 0xf6f5f2 : sp && sp.gold ? 0xffffff : 0xcbbfa8, map:stex, bumpMap:stex, bumpScale:0.12, roughness:0.97});
  const bare = T.sand < 0.3;
  const body = new T3.Mesh(new T3.BoxGeometry(iw, sh, id), sandM); body.position.y = gt + sh / 2; body.receiveShadow = true; if (!bare) g.add(body);
  const top = new T3.PlaneGeometry(iw, id, 64, 48); top.rotateX(-Math.PI / 2);
  const tp = top.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = tp.getZ(i);
    tp.setY(i, Math.max(T.sand, gt) + 0.1 + 0.1 * Math.sin(x * 0.45 + 0.3 * Math.sin(z * 0.2)) + 0.07 * Math.sin(z * 0.7 + x * 0.1));
  }
  top.computeVertexNormals();
  const sandTop = new T3.Mesh(top, sandM); sandTop.receiveShadow = true; if (!bare) g.add(sandTop);
  const w = wa();
  three.surf = three.caus = three.wline = null;
  if (w > 0) {
    const wg = new T3.BoxGeometry(iw - 0.05, w, id - 0.05), wp = wg.attributes.position, wc = new Float32Array(wp.count * 3);
    for (let i = 0; i < wp.count; i++) { const k = wp.getY(i) > 0 ? 1 : 0; wc[i * 3] = 0.02 + 0.12 * k; wc[i * 3 + 1] = 0.26 + 0.24 * k; wc[i * 3 + 2] = 0.32 + 0.24 * k; }
    wg.setAttribute('color', new T3.BufferAttribute(wc, 3));
    const water = new T3.Mesh(wg, new T3.MeshPhysicalMaterial({color:0xffffff, vertexColors:true, roughness:0.1, transparent:true, opacity:0.4, depthWrite:false}));
    water.position.y = T.sand + w / 2; water.renderOrder = 1; g.add(water);
    TEX.wnorm.repeat.set(iw / 25, id / 25);
    const sg = new T3.PlaneGeometry(iw, id, 60, 44); sg.rotateX(-Math.PI / 2);
    const surf = new T3.Mesh(sg, new T3.MeshPhysicalMaterial({color:new T3.Color(0xa8dcdb).convertSRGBToLinear(), roughness:0.03, metalness:0.05, transparent:true, opacity:0.36, normalMap:TEX.wnorm, normalScale:new T3.Vector2(1.4, 1.4), clearcoat:1, clearcoatRoughness:0.03, envMapIntensity:1.3, depthWrite:false, side:T3.DoubleSide}));
    surf.position.y = T.water; surf.renderOrder = 2; g.add(surf); three.surf = surf;
    const cg = new T3.PlaneGeometry(iw, id); cg.rotateX(-Math.PI / 2);
    const caus = new T3.Mesh(cg, causticMat()); caus.position.y = Math.max(T.sand, gt) + 0.42; g.add(caus); three.caus = caus;
    const line = new T3.LineLoop(new T3.BufferGeometry().setFromPoints([new T3.Vector3(-iw / 2, T.water, -id / 2), new T3.Vector3(iw / 2, T.water, -id / 2), new T3.Vector3(iw / 2, T.water, id / 2), new T3.Vector3(-iw / 2, T.water, id / 2)]), new T3.LineBasicMaterial({color:0x7fd8de, transparent:true, opacity:0.9}));
    g.add(line); three.wline = line;
  }
  const glassM = new T3.MeshPhysicalMaterial({color:new T3.Color(0xdff2ec).convertSRGBToLinear(), roughness:0.02, metalness:0, transparent:true, opacity:0.06, clearcoat:1, clearcoatRoughness:0.02, envMapIntensity:1.4, depthWrite:false, side:T3.DoubleSide});
  for (const [a, b, c, x, y, z] of [[T.w, T.h, gt, 0, T.h / 2, T.d / 2 - gt / 2], [T.w, T.h, gt, 0, T.h / 2, -T.d / 2 + gt / 2], [gt, T.h, id, T.w / 2 - gt / 2, T.h / 2, 0], [gt, T.h, id, -T.w / 2 + gt / 2, T.h / 2, 0], [iw, gt, id, 0, gt / 2, 0]]) {
    const pane = new T3.Mesh(new T3.BoxGeometry(a, b, c), glassM); pane.position.set(x, y, z); pane.renderOrder = 3; g.add(pane);
  }
  // 유리 단면은 초록빛, 모서리 안쪽은 검은 실리콘
  const edgeM = new T3.MeshPhysicalMaterial({color:new T3.Color(0x8fcfbd).convertSRGBToLinear(), roughness:0.05, transparent:true, opacity:0.55, clearcoat:1, depthWrite:false});
  const sil = M({color:0x1d2120, roughness:0.6, transparent:true, opacity:0.6});
  const bar = (a, b, c, x, y, z, m) => { const e = new T3.Mesh(new T3.BoxGeometry(a, b, c), m); e.position.set(x, y, z); e.renderOrder = 3; e.userData.noShadow = true; g.add(e); };
  const ex = T.w / 2 - gt / 2, ez = T.d / 2 - gt / 2, sx = T.w / 2 - gt - 0.25, sz = T.d / 2 - gt - 0.25;
  for (const [x, z] of [[-ex, -ez], [ex, -ez], [-ex, ez], [ex, ez]]) bar(gt + 0.05, T.h, gt + 0.05, x, T.h / 2, z, edgeM);
  for (const y of [T.h - gt / 2, gt / 2]) { for (const z of [-ez, ez]) bar(T.w, gt + 0.05, gt + 0.05, 0, y, z, edgeM); for (const x of [-ex, ex]) bar(gt + 0.05, gt + 0.05, T.d - 2 * gt, x, y, 0, edgeM); }
  for (const [x, z] of [[-sx, -sz], [sx, -sz], [-sx, sz], [sx, sz]]) bar(0.35, T.h - gt, 0.35, x, (T.h + gt) / 2, z, sil);
  const rl = ruler(T, w); if (rl) { g.add(rl); three.rul = rl; } else three.rul = null;
  const tt = turtleModel(T.shell);
  tt.position.set(T.w * 0.04, T.sand + 0.12, T.d / 2 - T.shell * 1.3); tt.rotation.y = 0.9; g.add(tt);
  const key = three.key, s = Math.max(T.w, T.d) * 1.15;
  key.position.set(T.w * 0.22, T.h * 2.8, T.d * 0.9);
  Object.assign(key.shadow.camera, {left:-s, right:s, top:s, bottom:-s, near:1, far:T.h * 7 + CAB * 2});
  key.shadow.camera.updateProjectionMatrix();
  three.fill.position.set(0, T.h + 2, 0);
  const dims = `${T.w}x${T.d}x${T.h}x${T.water}`;
  if (three.dims !== dims) { homeView(!three.dims); three.dims = dims; }
  applyRoom();
}
// 선택 표시 상자: 여과기는 고른 부분(흡입구, 샤워바, 본체)만 감싸요
function selBox(it, p, g){
  const T = S.tank, s = T.sand;
  if (p.type === 'filter' && it.in) {
    if (selPart === 'in') { const y0 = s + it.in.y, y1 = T.h + 1.5; return {x:it.in.x, y:(y0 + y1) / 2, z:it.in.z, sx:3.2, sy:y1 - y0, sz:3.2, ry:0, top:y1}; }
    if (selPart === 'can') { const c = canPos(p), cw = p.can.w || p.can.r * 2, cd = p.can.d || p.can.r * 2; return {x:c.x, y:c.y + p.can.h / 2, z:c.z, sx:cw + 1, sy:p.can.h + 1, sz:cd + 1, ry:0, top:c.y + p.can.h + 1}; }
    const b = barGeo(it.out, p), L = (p.bar || 25) + 1.4;
    return {x:it.out.x, y:s + it.out.y, z:it.out.z, sx:b.alongX ? L : 2.8, sy:2.8, sz:b.alongX ? 2.8 : L, ry:0, top:s + it.out.y + 1.4};
  }
  return {x:g.position.x, y:g.position.y + p.h / 2, z:g.position.z, sx:p.w, sy:p.h, sz:p.d, ry:g.rotation.y, top:g.position.y + p.h};
}
function tagHTML(it, p, short){
  if (p.type === 'filter') {
    if (selPart === 'can') return '여과기 본체 · 수조 아래 받침장';
    const [lab, d] = level(it, p); return `${selPart === 'in' ? '흡입구' : '샤워바'} · ${lab === '샤워바' ? '' : '윗끝 '}<b>${rel(d)}</b>`;
  }
  const [lab, d] = level(it, p); return `${esc(short(p.name))} · ${lab} <b>${rel(d)}</b>`;
}
function viewGoal(){
  const T = S.tank, V = THREE.Vector3, a = three.cam.aspect || 1;
  const top = Math.max(T.h, ...S.placed.map(o => { const p = prod(o.pid); return p && p.type === 'lamp' ? T.sand + o.y + p.h + 9 : 0; }));
  const bot = S.placed.some(o => { const p = prod(o.pid); return p && p.type === 'filter'; }) ? -CAB * 0.58 : 0;
  const m = Math.max(T.w, T.d * 1.2, (top - bot) * 0.8) * Math.max(1, 1.12 / a), ty = (top + bot) * 0.5;
  return {pos:new V(m * 0.95, ty + m * 0.62, m * 1.5), tgt:new V(0, ty, 0)};
}
