// 이끼 덩어리: 울퉁불퉁한 작은 구
function mossGeo(seed){
  const geo = new THREE.IcosahedronGeometry(1, 2), pos = geo.attributes.position, r = rnd(seed), v = new THREE.Vector3();
  const f = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const k = 1 + 0.18 * Math.sin(v.x * 7 + f[0]) * Math.sin(v.y * 6 + f[1]) + 0.12 * Math.sin(v.z * 9 + f[2]); pos.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  geo.computeVertexNormals(); return geo;
}
// 이끼나무 은신처: 속이 빈 반원 통나무 + 나무껍질 사진 + 이끼
function mossLog(g, p){
  const T3 = THREE, tex = TEX.resin, r = rnd(hash(p.id));
  const shell = (k, mat) => {
    const geo = new T3.CylinderGeometry(1, 1, 1, 64, 14, true, 0, Math.PI); geo.rotateZ(Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv, v = new T3.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const a = Math.atan2(v.y, v.z), q = k * (1 + 0.045 * Math.sin(v.x * 9 + a * 3) + 0.025 * Math.sin(a * 11 + v.x * 23));
      pos.setXYZ(i, v.x * p.w, v.y * p.h * q, v.z * p.d / 2 * q);
      uv.setXY(i, v.x + 0.5, a / Math.PI);
    }
    geo.computeVertexNormals();
    const m = new T3.Mesh(geo, mat); g.add(m); return m;
  };
  shell(1, M({color:0xffffff, map:tex, bumpMap:tex, bumpScale:0.9, roughness:0.9}));
  shell(0.84, M({color:0x2e2216, roughness:1, side:T3.BackSide}));
  const ringM = M({color:0x6a4c2c, roughness:0.95, side:T3.DoubleSide});
  for (const sx of [-1, 1]) {
    const rg = new T3.RingGeometry(0.84, 1, 40, 1, 0, Math.PI); rg.rotateY(Math.PI / 2);
    const ring = new T3.Mesh(rg, ringM); ring.scale.set(1, p.h, p.d / 2); ring.position.x = sx * p.w / 2; g.add(ring);
  }
  const mossA = M({color:0x3d6420, roughness:1}), mossB = M({color:0x557d2b, roughness:1}), lump = mossGeo(hash(p.id));
  for (let i = 0; i < 6; i++) {
    const x = (r() - 0.5) * p.w * 0.8, a = 0.75 + r() * 1.6, sz = 1.1 + r() * 1.3;
    for (let j = 0; j < 7; j++) {
      const m = new T3.Mesh(lump, r() < 0.55 ? mossA : mossB), k = sz * (0.45 + r() * 0.55), aa = a + (r() - 0.5) * 0.4;
      m.position.set(x + (r() - 0.5) * sz * 2, Math.sin(aa) * p.h * 0.98, Math.cos(aa) * p.d / 2 * 0.98);
      m.scale.set(k, k * 0.6, k); m.rotation.set(Math.cos(aa) * 0.9, r() * 3, 0); g.add(m);
    }
  }
}
// 다리 달린 육지: 나뭇결 판 + 나사 다리 4개 + 바닥까지 내려가는 줄무늬 계단
function screwDock(g, p){
  const T3 = THREE, pt = TEX.plate.clone(); pt.needsUpdate = true; pt.repeat.set(1 / p.w, 1 / p.d); pt.offset.set(0.5, 0.5);
  const wood = M({color:0xffffff, map:pt, roughness:0.6}), legM = M({color:0xffffff, map:TEX.thread, bumpMap:TEX.thread, bumpScale:0.4, roughness:0.55});
  const rod = len => { const geo = new T3.CylinderGeometry(1.1, 1.1, len, 20), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * len / 2.8); return geo; };
  g.add(new T3.Mesh(slab(rrect(p.w, p.d, 2), p.h, 0.3), wood));
  const ring = rrect(p.w, p.d, 2); ring.holes.push(rrect(p.w - 2.4, p.d - 2.4, 1.2));
  const rim = new T3.Mesh(slab(ring, 1, 0.25), M({color:0xbf9558, roughness:0.6})); rim.position.y = p.h; g.add(rim);
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * (p.w / 2 - 2.2), b * (p.d / 2 - 2.2)]);
  const capM = M({color:0x6e5236, roughness:0.6}), stepM = M({color:0xb08a50, roughness:0.75}), ribM = M({color:0xa47f47, roughness:0.65}), rw = Math.min(10, p.w * 0.45), rx = p.w * 0.18;
  let parts = [];
  g.userData.fit = it => {
    parts.forEach(m => { g.remove(m); m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }); parts = [];
    const len = Math.max(it.y, 0.1), upL = p.tall ? Math.max(wa() - it.y - p.h + 6, 4.5) : 4.5;
    for (const [x, z] of corners) {
      const leg = new T3.Mesh(rod(len), legM); leg.position.set(x, -len / 2, z);
      const up = new T3.Mesh(rod(upL), legM); up.position.set(x, p.h + upL / 2, z);
      const cap = new T3.Mesh(new T3.CylinderGeometry(1.5, 1.5, 0.8, 20), capM); cap.position.set(x, p.h + upL + 0.4, z);
      for (const m of [leg, up, cap]) { m.castShadow = true; m.receiveShadow = true; g.add(m); parts.push(m); }
    }
    const A = rampAng(it, p), L = p.ramp || 0;
    if (L > 0) {
      const hinge = new T3.Group(); hinge.position.set(rx, p.h, p.d / 2 - 0.3); hinge.rotation.x = A;
      const pl = new T3.Mesh(new T3.BoxGeometry(rw, 0.7, L), stepM); pl.position.set(0, -0.35, L / 2); hinge.add(pl);
      for (let z = 0.9; z < L - 0.4; z += 1.25) { const rg = new T3.CylinderGeometry(0.45, 0.45, rw * 0.97, 12); rg.rotateZ(Math.PI / 2); const rb = new T3.Mesh(rg, ribM); rb.position.set(0, 0.02, z); hinge.add(rb); }
      hinge.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.add(hinge); parts.push(hinge);
    }
  };
}
function rockBase(g, w, d, h, seed){
  const m = pebble(w, h, d, seed, M({color:0x26282a, roughness:0.85})); g.add(m); return m;
}
// 선인장 조화: 줄진 기둥 여러 개 + 검은 바위 받침
function cactusPlant(g, p){
  const T3 = THREE, r = rnd(hash(p.id)), mat = M({color:0xffffff, map:TEX.cactus, bumpMap:TEX.cactus, bumpScale:0.25, roughness:0.55});
  rockBase(g, p.w * 0.95, p.d * 0.85, 3, 5);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const hh = p.h * (0.5 + r() * 0.5), rb = 0.8 + r() * 0.3, geo = new T3.CylinderGeometry(rb * 0.62, rb, hh, 24, 18), pos = geo.attributes.position, v = new T3.Vector3();
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k);
      const a = Math.atan2(v.z, v.x), t = (v.y + hh / 2) / hh, rib = 1 - 0.24 * Math.pow(0.5 + 0.5 * Math.cos(a * 6), 2), tip = t > 0.9 ? Math.sqrt(Math.max(0.02, 1 - (t - 0.9) / 0.1)) : 1;
      pos.setXYZ(k, v.x * rib * tip, v.y, v.z * rib * tip);
    }
    geo.computeVertexNormals(); geo.rotateY(r() * 6); geo.translate(0, hh / 2, 0);
    const c = new T3.Mesh(geo, mat), a = i / n * 6.28 + r() * 0.5, d = 0.4 + r() * 1.6, lean = 0.06 + r() * 0.2;
    c.position.set(Math.cos(a) * d, 1.8, Math.sin(a) * d); c.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean); g.add(c);
  }
}
// 고사리 조화: 휘어진 잎 여러 장
function fernPlant(g, p){
  const T3 = THREE, r = rnd(hash(p.id)), mat = M({color:0xffffff, map:TEX.frond, alphaTest:0.45, side:T3.DoubleSide, roughness:0.6});
  rockBase(g, 7, 6, 2.4, 9);
  for (let i = 0; i < 18; i++) {
    const L = p.h * (0.7 + r() * 0.5), geo = new T3.PlaneGeometry(5.4, L, 1, 12), pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) + L / 2, t = y / L; pos.setXYZ(k, pos.getX(k), y * Math.cos(t * 1.1), -y * Math.sin(t * 1.1) * 0.9); }
    geo.computeVertexNormals();
    const f = new T3.Mesh(geo, mat), yaw = i / 18 * 6.28 + r() * 0.4; f.userData.noShadow = true;
    f.position.y = 1.5; f.rotation.set(0, yaw, 0); f.rotateX(-(0.15 + r() * 0.5)); g.add(f);
  }
}
// 코르크 바크: 가운데가 솟은 납작한 껍질 덩어리, 결은 가로로
function corkBark(g, p){
  const T3 = THREE, r = rnd(hash(p.id)), geo = new T3.SphereGeometry(1, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2), pos = geo.attributes.position, uv = geo.attributes.uv, v = new T3.Vector3();
  const f = [r() * 6, r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const a = Math.atan2(v.z, v.x), edge = 1 + 0.1 * Math.sin(3 * a + f[0]) + 0.06 * Math.sin(7 * a + f[1]) + 0.03 * Math.sin(13 * a + f[3]);
    const furrow = 1 - 0.1 * Math.pow(Math.abs(Math.sin(v.z * 8 + Math.sin(v.x * 3 + f[2]) * 1.4)), 3);
    pos.setXYZ(i, v.x * edge * p.w / 2, Math.pow(Math.max(v.y, 0), 0.65) * p.h * furrow, v.z * edge * p.d / 2);
    uv.setXY(i, v.x * 0.5 + 0.5, v.z * 0.5 + 0.5);
  }
  geo.computeVertexNormals();
  TEX.cork.repeat.set(1.4, 1);
  g.add(new T3.Mesh(geo, M({color:0xffffff, map:TEX.cork, bumpMap:TEX.cork, bumpScale:1.2, roughness:0.95})));
}
// 끝으로 갈수록 가늘어지고 마디가 울퉁불퉁한 관
function taperTube(curve, segs, r0, r1, radial, seed){
  const fr = curve.computeFrenetFrames(segs, false), pos = [], nor = [], uv = [], idx = [], P = new THREE.Vector3(), N = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, c = curve.getPointAt(t), n = fr.normals[i], b = fr.binormals[i];
    const rr = (r0 + (r1 - r0) * t) * (1 + 0.14 * Math.sin(t * 23 + seed * 9) * Math.sin(t * 7 + seed));
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, s = Math.sin(a), co = -Math.cos(a);
      N.set(co * n.x + s * b.x, co * n.y + s * b.y, co * n.z + s * b.z).normalize();
      P.copy(c).addScaledVector(N, rr * (1 + 0.06 * Math.sin(a * 3 + t * 11)));
      pos.push(P.x, P.y, P.z); nor.push(N.x, N.y, N.z); uv.push(t * 4, j / radial);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  return geo;
}
function driftWood(g, p){
  const T3 = THREE, r = rnd(hash(p.id)), mat = M({color:0xffffff, map:TEX.drift, bumpMap:TEX.drift, bumpScale:0.7, roughness:0.82}), V = (x, y, z) => new T3.Vector3(x, y, z), W = p.w / 2, H = p.h;
  const br = (pts, r0, r1) => {
    g.add(new T3.Mesh(taperTube(new T3.CatmullRomCurve3(pts), 56, r0, r1, 12, r()), mat));
    for (const [q, rr] of [[pts[0], r0], [pts[pts.length - 1], r1]]) { const s = new T3.Mesh(new T3.SphereGeometry(rr, 10, 8), mat); s.position.copy(q); g.add(s); }
  };
  br([V(-W, 2, 0.8), V(-W * 0.5, 2.5, -0.6), V(0, 2.2, 0.6), V(W * 0.55, 2.8, -0.4), V(W, 3.6, 0.4)], 2.2, 0.8);
  br([V(-W * 0.55, 2.4, -0.5), V(-W * 0.45, H * 0.5, -2.2), V(-W * 0.2, H * 0.78, -3.6), V(-W * 0.05, H, -4.4)], 1.4, 0.3);
  br([V(-W * 0.1, 2.4, 0.4), V(W * 0.05, H * 0.5, 2.2), V(W * 0.25, H * 0.72, 3.4)], 1.2, 0.25);
  br([V(W * 0.35, 2.6, 0), V(W * 0.45, H * 0.52, -1.8), V(W * 0.7, H * 0.8, -2.6), V(W * 0.8, H - 0.5, -2.4)], 1.1, 0.22);
  br([V(W * 0.6, 2.4, 0.2), V(W * 0.85, H * 0.4, 2.4), V(W, H * 0.45, 4)], 0.5, 0.14);
  br([V(-W * 0.8, 1.6, 0.6), V(-W * 0.95, H * 0.33, 2.6), V(-W, H * 0.52, 3.8)], 0.55, 0.15);
}
// 스킨답서스: 물 위 하트 잎 + 물속 뿌리 (그룹 바닥이 수면)
function pothosPlant(g, p){
  const T3 = THREE, r = rnd(hash(p.id)), leafM = [M({color:0x7fbe2c, roughness:0.4, side:T3.DoubleSide}), M({color:0x6aa826, roughness:0.4, side:T3.DoubleSide})];
  const stemM = M({color:0x6f9e3a, roughness:0.6}), rootM = M({color:0xe9e2cf, roughness:0.8}), V = (x, y, z) => new T3.Vector3(x, y, z);
  const heart = new T3.Shape(); heart.moveTo(0, 0); heart.bezierCurveTo(-3.2, 1.4, -3.6, 5.2, -1.2, 6.4); heart.bezierCurveTo(-0.4, 6.8, 0, 6.2, 0, 5.6); heart.bezierCurveTo(0, 6.2, 0.4, 6.8, 1.2, 6.4); heart.bezierCurveTo(3.6, 5.2, 3.2, 1.4, 0, 0);
  for (let i = 0; i < 10; i++) {
    const a = r() * 6.28, d = 1 + r() * p.w * 0.3, top = V(Math.cos(a) * d, 4 + r() * (p.h - 6), Math.sin(a) * d * 0.7);
    const stem = new T3.CatmullRomCurve3([V((r() - 0.5) * 2, -1, (r() - 0.5) * 2), V(top.x * 0.4, top.y * 0.6, top.z * 0.4), top]);
    g.add(new T3.Mesh(new T3.TubeGeometry(stem, 16, 0.16, 6), stemM));
    const s = 0.8 + r() * 0.6, leaf = new T3.Mesh(new T3.ShapeGeometry(heart, 12), leafM[i % 2]);
    leaf.scale.set(s, s, s); leaf.position.copy(top); leaf.rotation.set(-0.6 - r() * 0.6, a + Math.PI / 2, (r() - 0.5) * 0.6); g.add(leaf);
  }
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, c = new T3.CatmullRomCurve3([V(0, -0.5, 0), V(Math.cos(a) * 1.5, -4, Math.sin(a) * 1.5), V(Math.cos(a) * 2.5, -7 - r() * 5, Math.sin(a) * 2.5)]); g.add(new T3.Mesh(new T3.TubeGeometry(c, 12, 0.12, 5), rootM)); }
}
// 스펀지 여과기: 받침 + 스펀지 + 수면까지 올라가는 관 + 공기 방울
function spongeFilter(g, p){
  const T3 = THREE, base = new T3.Mesh(new T3.CylinderGeometry(p.w / 2, p.w / 2, 0.5, 32), acrylic(0.45)); base.position.y = 0.25; base.userData.noShadow = true; g.add(base);
  const white = new T3.Mesh(new T3.CylinderGeometry(3.6, 3.7, 3, 32), M({color:0xeae7de, roughness:0.95})); white.position.y = 2; g.add(white);
  const top = new T3.Mesh(new T3.CylinderGeometry(3.2, 3.6, 3.4, 32), M({color:0xffffff, map:TEX.sponge, bumpMap:TEX.sponge, bumpScale:0.6, roughness:1})); top.position.y = 5.2; g.add(top);
  const tube = new T3.Mesh(new T3.CylinderGeometry(0.8, 0.8, 1, 16), acrylic(0.5)); tube.userData.noShadow = true; g.add(tube);
  const N = 40, pos = new Float32Array(N * 3), life = new Float32Array(N), pgeo = new T3.BufferGeometry(); pgeo.setAttribute('position', new T3.BufferAttribute(pos, 3));
  const pts = new T3.Points(pgeo, new T3.PointsMaterial({color:0xffffff, size:0.5, transparent:true, opacity:0.8, depthWrite:false})); pts.frustumCulled = false; pts.raycast = () => {}; g.add(pts);
  let top2 = 10;
  g.userData.fit = it => { top2 = Math.max(wa() - it.y - 0.8, 7.5); tube.scale.set(1, top2 - 6.9, 1); tube.position.y = 6.9 + (top2 - 6.9) / 2; };
  g.userData.tick = dt => {
    for (let i = 0; i < N; i++) { const j = i * 3; if ((life[i] -= dt) <= 0 || pos[j + 1] > top2) { pos[j] = (Math.random() - 0.5) * 0.8; pos[j + 1] = 7 + Math.random() * 2; pos[j + 2] = (Math.random() - 0.5) * 0.8; life[i] = 0.5 + Math.random() * 1.5; } else pos[j + 1] += dt * (9 + Math.random() * 4); }
    pgeo.attributes.position.needsUpdate = true;
  };
}
// 나무껍질 백스크린: 뒤 유리 안쪽 전체를 덮어요
function barkBackground(g, p){
  const T3 = THREE, mat = M({color:0xffffff, map:TEX.barkBg, bumpMap:TEX.barkBg, bumpScale:1.2, roughness:1});
  const mesh = new T3.Mesh(new T3.BufferGeometry(), mat); mesh.receiveShadow = true; mesh.raycast = () => {}; g.add(mesh);
  g.userData.fixed = true;
  g.userData.fit = () => {
    const T = S.tank, gt = glassT(T), W = T.w - 2 * gt - 0.2, H = T.h - Math.max(T.sand, gt) - 0.6, geo = new T3.PlaneGeometry(W, H, 64, 48), pos = geo.attributes.position, r = rnd(31);
    const f = Array.from({length:6}, () => [r() * 6, 0.1 + r() * 0.5]);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); let z = 0.6; for (const [ph, k] of f) z += 0.25 * Math.sin(x * k + ph) * Math.sin(y * k * 0.3 + ph * 2); pos.setZ(i, Math.max(z, 0)); }
    geo.computeVertexNormals(); TEX.barkBg.repeat.set(W / 40, H / 40);
    mesh.geometry.dispose(); mesh.geometry = geo; mesh.position.set(0, Math.max(T.sand, gt) + H / 2, -T.d / 2 + gt + 0.1);
  };
}
const MODELS = {photo:photoStandee, screw:screwDock, cactus:cactusPlant, fern:fernPlant, cork:corkBark, drift:driftWood, pothos:pothosPlant, sponge:spongeFilter, bgbark:barkBackground, turf:turfStep, cave:rockCave, pill:pillHeater, canister:canisterFilter, veranda:verandaLand, lamp:clampLamp, stones:stoneCave, log:mossLog};
function meshFor(p){
  const T3 = THREE, g = new T3.Group(), fn = MODELS[p.model] || (p.type === 'lamp' ? clampLamp : p.type === 'filter' && p.can ? canisterFilter : null);
  if (fn) { fn(g, p); return shadowAll(g); }
  if (p.type === 'dock') {
    const b = 0.5, mat = M({color:0xffffff, map:TEX.grain, bumpMap:TEX.grain, bumpScale:0.05, roughness:0.85});
    g.add(new T3.Mesh(slab(rrect(Math.max(p.w - 2 * b, 0.5), Math.max(p.d - 2 * b, 0.5), 2), p.h, b), mat));
    if (p.ramp > 0) {
      const L = p.ramp, rw = Math.max(Math.min(p.w * 0.45, 12), 3), rg = new T3.Group();
      const plate = new T3.Mesh(slab(rrect(Math.max(rw - 0.4, 0.5), Math.max(L - 0.4, 0.5), 1), 0.6, 0.2), mat);
      plate.position.z = L / 2; rg.add(plate);
      const ribM = M({color:0xbfae8a, roughness:0.9});
      for (let z = 1.5; z < L - 0.5; z += 1.8) { const rib = new T3.Mesh(new T3.BoxGeometry(rw * 0.84, 0.35, 0.35), ribM); rib.position.set(0, 0.75, z); rg.add(rib); }
      rg.position.set(0, Math.max(p.h - 0.6, 0), p.d / 2 - 0.4); rg.rotation.x = ANG; g.add(rg);
    }
    cups(g, [[-p.w / 3, p.h / 2, -p.d / 2 - 0.45], [p.w / 3, p.h / 2, -p.d / 2 - 0.45]]);
  } else if (p.type === 'hide') {
    const unit = new T3.Group();
    const og = new T3.CylinderGeometry(1, 1, 1, 48, 1, true, -Math.PI / 2, Math.PI); og.rotateX(-Math.PI / 2);
    const ig = new T3.CylinderGeometry(0.86, 0.86, 1, 48, 1, true, -Math.PI / 2, Math.PI); ig.rotateX(-Math.PI / 2);
    unit.add(new T3.Mesh(og, M({color:0xffffff, map:TEX.bark, bumpMap:TEX.bark, bumpScale:0.08, roughness:0.95})));
    unit.add(new T3.Mesh(ig, M({color:0x3a2a1a, roughness:1, side:T3.BackSide})));
    const ringM = M({color:0x8a6a44, roughness:0.9, side:T3.DoubleSide});
    for (const z of [-0.5, 0.5]) { const ring = new T3.Mesh(new T3.RingGeometry(0.86, 1, 48, 1, 0, Math.PI), ringM); ring.position.z = z; unit.add(ring); }
    unit.scale.set(p.w / 2, p.h, p.d); g.add(unit);
  } else if (p.type === 'heater') {
    const r = Math.max(p.w / 2, 0.6), len = Math.max(p.h - 2 * r, 0.1), body = M({color:0x14181b, roughness:0.3, metalness:0.25});
    const cyl = new T3.Mesh(new T3.CylinderGeometry(r, r, len, 32), body); cyl.position.y = r + len / 2; g.add(cyl);
    const top = new T3.Mesh(new T3.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), body); top.position.y = r + len; g.add(top);
    const bot = new T3.Mesh(new T3.SphereGeometry(r, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), body); bot.position.y = r; g.add(bot);
    const dh = Math.min(r * 0.9, len * 0.25);
    const disp = new T3.Mesh(new T3.CylinderGeometry(r + 0.03, r + 0.03, dh, 16, 1, true, -0.65, 1.3), new T3.MeshBasicMaterial({map:TEX.display, toneMapped:false}));
    disp.position.y = r + len * 0.72; g.add(disp);
    const curve = new T3.CatmullRomCurve3([new T3.Vector3(0, p.h - 0.2, 0), new T3.Vector3(0, p.h + 4, -0.6), new T3.Vector3(0, p.h + 8, -3)]);
    g.add(new T3.Mesh(new T3.TubeGeometry(curve, 20, Math.min(0.25, r * 0.3), 8), M({color:0x0d0f10, roughness:0.6})));
    cups(g, [[0, r + len * 0.2, -r - 0.4], [0, r + len * 0.8, -r - 0.4]]);
  } else if (p.type === 'stone' && p.top) {
    const side = M({color:0x3a4046, roughness:0.9}), face = new T3.MeshStandardMaterial({map:photoTex(p.top), roughness:0.85});
    const geo = new T3.BoxGeometry(p.w, p.h, p.d); geo.translate(0, p.h / 2, 0);
    g.add(new T3.Mesh(geo, [side, side, face, side, side, side]));
  } else if (p.type === 'stone') {
    const rr = rnd(hash(p.id)), pts = [], N = 9;
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = 0.8 + rr() * 0.2; pts.push(new T3.Vector2(Math.cos(a) * Math.max(p.w / 2 - 0.3, 0.3) * k, Math.sin(a) * Math.max(p.d / 2 - 0.3, 0.3) * k)); }
    g.add(new T3.Mesh(slab(new T3.Shape(pts), p.h, 0.3), M({color:0xffffff, map:TEX.slate, bumpMap:TEX.slate, bumpScale:0.05, roughness:0.92})));
  } else {
    const b = Math.min(0.6, p.h / 3);
    g.add(new T3.Mesh(slab(rrect(Math.max(p.w - 2 * b, 0.3), Math.max(p.d - 2 * b, 0.3), 1.5), p.h, b), M({color:0xb9ad93, roughness:0.8})));
  }
  return shadowAll(g);
}
function turtleModel(L){
  const T3 = THREE, g = new T3.Group();
  const skin = M({color:0x4f4431, roughness:0.75});
  const cara = new T3.Mesh(new T3.SphereGeometry(0.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M({color:0xffffff, map:TEX.shell, roughness:0.5}));
  cara.scale.set(1, 0.42, 0.72); cara.position.y = 0.1; g.add(cara);
  const plas = new T3.Mesh(new T3.SphereGeometry(0.5, 32, 12), M({color:0x3a2b1d, roughness:0.8}));
  plas.scale.set(0.98, 0.1, 0.7); plas.position.y = 0.1; g.add(plas);
  const head = new T3.Mesh(new T3.SphereGeometry(0.5, 24, 16), M({color:0xffffff, map:TEX.head, roughness:0.7}));
  head.scale.set(0.28, 0.18, 0.2); head.position.set(0.6, 0.12, 0); g.add(head);
  const neck = new T3.Mesh(new T3.CylinderGeometry(0.07, 0.08, 0.16, 12), skin); neck.rotation.z = Math.PI / 2; neck.position.set(0.47, 0.11, 0); g.add(neck);
  const eye = M({color:0x080808, roughness:0.15});
  for (const s of [-1, 1]) { const e = new T3.Mesh(new T3.SphereGeometry(0.022, 10, 8), eye); e.position.set(0.69, 0.16, s * 0.066); g.add(e); }
  for (const [x, z] of [[0.28, 0.33], [0.28, -0.33], [-0.3, 0.3], [-0.3, -0.3]]) {
    const leg = new T3.Mesh(new T3.SphereGeometry(0.5, 16, 10), skin);
    leg.scale.set(0.2, 0.07, 0.12); leg.position.set(x, 0.05, z); leg.rotation.y = Math.sign(z) * (x > 0 ? -0.6 : 0.6); g.add(leg);
  }
  const tail = new T3.Mesh(new T3.ConeGeometry(0.04, 0.14, 8), skin); tail.rotation.z = Math.PI / 2; tail.position.set(-0.56, 0.08, 0); g.add(tail);
  g.scale.setScalar(L);
  return shadowAll(g);
}
function updateOutline(){
  if (!three) return;
  const o = three.outline, it = S.placed.find(q => q.uid === S.sel);
  if (!it || !prod(it.pid) || prod(it.pid).type === 'filter') { o.visible = false; return; }
  const e = extents(it), y = S.tank.sand + 0.25, a = o.geometry.attributes.position;
  const x0 = it.x + e.minX, x1 = it.x + e.maxX, z0 = it.z + e.minZ, z1 = it.z + e.maxZ;
  a.setXYZ(0, x0, y, z0); a.setXYZ(1, x1, y, z0); a.setXYZ(2, x1, y, z1); a.setXYZ(3, x0, y, z1);
  a.needsUpdate = true; o.geometry.computeBoundingSphere(); o.visible = true;
}
function place(it){
  if (!three) return;
  const g = three.groups.get(it.uid); if (!g) return;
  const f = g.userData.fit, t = g.userData.fixed ? {x:0, y:0, z:0, r:0} : {x:it.x, y:S.tank.sand + (g.userData.ground ? 0 : it.y), z:it.z, r:it.rot * Math.PI / 180};
  if (!g.userData.t || STILL) { g.position.set(t.x, t.y, t.z); g.rotation.y = t.r; }
  g.userData.t = t;
  const bl = g.userData.blob;
  if (bl) { bl.position.y = -it.y + 0.32; bl.material.opacity = 0.3 * Math.max(0, 1 - it.y / 8); bl.visible = it.y < 8; }
  if (f) f(it);
  if (it.uid === S.sel) updateOutline();
}
function highlight(){
  if (!three) return;
    updateOutline();
}
