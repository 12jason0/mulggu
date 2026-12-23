// 램프 빛줄기: 갓 쪽이 밝고 끝과 가장자리로 갈수록 옅어져요
function beamMat(){
  return new THREE.ShaderMaterial({
    uniforms:{k:{value:0.16}, c:{value:new THREE.Color(0xffcf8f)}},
    vertexShader:'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader:'uniform float k; uniform vec3 c; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(vN, vV)), 1.4); float a = k * e * pow(vY, 1.5); gl_FragColor = vec4(c, a); }',
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide
  });
}
// 램프 바로 아래에서 가장 높은 물건 윗면 (빛줄기가 거기서 멈춰요)
function topUnder(it){
  let y = 0;
  for (const o of S.placed) {
    const q = prod(o.pid); if (o === it || !q || ['lamp', 'filter', 'bg', 'sand'].includes(q.type)) continue;
    const b = extents(o);
    if (it.x >= o.x + b.minX && it.x <= o.x + b.maxX && it.z >= o.z + b.minZ && it.z <= o.z + b.maxZ) y = Math.max(y, o.y + q.h);
  }
  return y;
}
function frondCanvas(){
  const w = 96, h = 320, c = cv(w, h), g = c.getContext('2d');
  g.strokeStyle = '#27501d'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 4); g.stroke();
  for (let y = h - 10; y > 6; y -= 6) {
    const t = y / h, len = 8 + 36 * Math.sin(Math.PI * Math.min(t, 0.96)) * (0.45 + 0.55 * t);
    for (const s of [-1, 1]) {
      g.fillStyle = s < 0 ? '#2f6a27' : '#3c7d30'; g.beginPath();
      g.ellipse(w / 2 + s * len / 2, y - 4, len / 2, 2.6, s * -0.55, 0, 7); g.fill();
    }
  }
  return c;
}
function barkBgCanvas(){
  const w = 512, h = 512, c = cv(w, h), g = c.getContext('2d'), r = rnd(29);
  g.fillStyle = '#34312d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 180; i++) { const x = r() * w, y = r() * h, v = 70 + r() * 60 | 0; g.fillStyle = `rgba(${v},${v - 3},${v - 7},0.6)`; g.fillRect(x, y, 6 + r() * 26, 20 + r() * 90); }
  g.strokeStyle = 'rgba(8,7,6,0.96)';
  for (let i = 0; i < 140; i++) { g.lineWidth = 1.5 + r() * 4; let x = r() * w, y = -10; g.beginPath(); g.moveTo(x, y); while (y < h + 10) { y += 8 + r() * 26; x += (r() - 0.5) * 12; g.lineTo(x, y); } g.stroke(); }
  return c;
}
function driftCanvas(){
  const w = 256, h = 256, c = cv(w, h), g = c.getContext('2d'), r = rnd(37);
  g.fillStyle = '#4a2618'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.strokeStyle = r() < 0.55 ? 'rgba(22,10,6,0.65)' : 'rgba(150,86,52,0.4)'; g.lineWidth = 1 + r() * 2.5; let y = r() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) { y += (r() - 0.5) * 4; g.lineTo(x, y); } g.stroke(); }
  return c;
}
function spongeCanvas(){
  const n = 128, c = cv(n, n), g = c.getContext('2d'), r = rnd(43);
  g.fillStyle = '#b8683c'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(80,36,16,0.7)' : 'rgba(220,150,100,0.6)'; g.beginPath(); g.arc(r() * n, r() * n, 0.6 + r() * 1.6, 0, 7); g.fill(); }
  return c;
}
function makeTextures(){
  TEX.sand = ctex(sandCanvas(), true);
  TEX.sandW = ctex(whiteSandCanvas(), true);
  TEX.bark = ctex(barkCanvas(), true);
  TEX.resin = ctex(resinBarkCanvas(), true);
  TEX.floor = ctex(floorCanvas(), true); TEX.walnut = ctex(walnutCanvas(), true);
  TEX.blob = ctex(blobCanvas(), false); TEX.blob.wrapS = TEX.blob.wrapT = THREE.ClampToEdgeWrapping;
  TEX.rib = ctex(ribCanvas(), false); TEX.rib.repeat.set(90, 1);
  TEX.glow = ctex(glowCanvas(), true); TEX.glow.wrapS = TEX.glow.wrapT = THREE.ClampToEdgeWrapping;
  TEX.sandGold = ctex(goldSandCanvas(), true); TEX.cork = ctex(corkCanvas(), true); TEX.plate = ctex(plateCanvas(), true);
  TEX.thread = ctex(stripeCanvas('#bba57c', '#8a7550', false), true); TEX.cactus = ctex(cactusCanvas(), true); TEX.cactus.repeat.set(1, 2);
  TEX.frond = ctex(frondCanvas(), true); TEX.frond.wrapS = TEX.frond.wrapT = THREE.ClampToEdgeWrapping;
  TEX.barkBg = ctex(barkBgCanvas(), true); TEX.drift = ctex(driftCanvas(), true); TEX.sponge = ctex(spongeCanvas(), true);
  TEX.slate = ctex(slateCanvas(), true); TEX.slate.repeat.set(0.08, 0.08);
  TEX.grain = ctex(grainCanvas(), true); TEX.grain.repeat.set(0.09, 0.09);
  TEX.shell = ctex(shellCanvas(), true);
  TEX.head = ctex(headCanvas(), true);
  TEX.display = ctex(displayCanvas('26.0'), true); TEX.display.wrapS = TEX.display.wrapT = THREE.ClampToEdgeWrapping;
  TEX.wnorm = ctex(waterNormalCanvas(), false);
  const sc = cv(64, 64), sg = sc.getContext('2d');
  sg.fillStyle = '#3a3f43'; sg.fillRect(0, 0, 64, 64); sg.fillStyle = '#0c0e0f';
  for (let x = 2; x < 64; x += 8) sg.fillRect(x, 6, 3, 52);
  TEX.slots = ctex(sc, true); TEX.slots.repeat.set(6, 1);
}
function makeEnv(ren){
  const pm = new THREE.PMREMGenerator(ren), es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.BoxGeometry(100, 60, 100), new THREE.MeshBasicMaterial({color:0x3c4c50, side:THREE.BackSide})));
  const panel = (x, y, z, w, h, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:col, side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  panel(0, 29, 0, 50, 26, 0xffffff); panel(-49, 6, 10, 30, 22, 0xcfe3e8); panel(49, 10, -20, 22, 22, 0xffe8c8);
  const rt = pm.fromScene(es, 0.04); pm.dispose();
  return rt.texture;
}
function rrect(w, h, r){
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.max(Math.min(r, w / 2, h / 2), 0.01);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function slab(shape, h, bev){
  const b = Math.min(bev, h / 3);
  const geo = new THREE.ExtrudeGeometry(shape, {depth:Math.max(h - 2 * b, 0.05), bevelEnabled:b > 0.01, bevelThickness:b, bevelSize:b, bevelSegments:3, curveSegments:10});
  geo.rotateX(-Math.PI / 2); geo.translate(0, b, 0);
  return geo;
}
function shadowAll(g){ g.traverse(o => { if (o.isMesh && !o.userData.blob) { o.castShadow = !o.userData.noShadow; o.receiveShadow = !o.userData.noReceive; } }); return g; }
function cups(g, list){
  const m = M({color:0xe9f3f2, roughness:0.25, transparent:true, opacity:0.55});
  for (const [x, y, z] of list) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.3, 0.9, 20), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); g.add(c); }
}

const PHOTO = {};
function photoTex(url, mirror){
  if (PHOTO[url]) return PHOTO[url];
  const t = new THREE.TextureLoader().load(url);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = three.aniso;
  if (mirror) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  return (PHOTO[url] = t);
}
// 아마존 거북이 계단: 인조잔디 윗판 + 꺾인 경사판 + 흰 흡착판
function turfStep(g, p){
  const t = 0.6, L = p.ramp || 0;
  const turf = new THREE.MeshStandardMaterial({map:photoTex(p.tex), roughness:1});
  const edge = M({color:0x15170f, roughness:0.9}), mats = [edge, edge, turf, edge, edge, edge];
  const top = new THREE.Mesh(new THREE.BoxGeometry(p.w, t, p.d), mats); top.position.set(0, p.h - t / 2, 0); g.add(top);
  if (L > 0) {
    const hinge = new THREE.Group(); hinge.position.set(0, p.h, p.d / 2); hinge.rotation.x = ANG;
    const sl = new THREE.Mesh(new THREE.BoxGeometry(p.w, t, L), mats); sl.position.set(0, -t / 2, L / 2);
    hinge.add(sl); g.add(hinge);
  }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, 0.3), M({color:0xf1f1ee, roughness:0.45}));
  plate.position.set(0, p.h / 2, -p.d / 2 - 0.15); g.add(plate);
  cups(g, [[-p.w / 3, p.h / 2, -p.d / 2 - 0.75], [p.w / 3, p.h / 2, -p.d / 2 - 0.75]]);
}
// 돌땡이 은신처: 울퉁불퉁한 돔에 앞쪽 동굴 입구
function rockCave(g, p){
  const geo = new THREE.SphereGeometry(1, 64, 28, 0, Math.PI * 2, 0, Math.PI / 2);
  const pos = geo.attributes.position, n = pos.count, r = rnd(hash(p.id)), v = new THREE.Vector3(), col = new Float32Array(n * 3);
  const bumps = Array.from({length:14}, () => [r() * 6.283, r() * 1.4, 0.03 + r() * 0.06, 2 + (r() * 5 | 0)]);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i);
    const az = Math.atan2(v.z, v.x), el = Math.asin(Math.min(1, Math.max(-1, v.y)));
    let k = 1;
    for (const [a, e, amp, f] of bumps) k += amp * Math.cos((az - a) * f) * Math.cos((el - e) * (f - 1));
    let x = v.x * k, y = v.y * k, z = v.z * k;
    const q = (x / 0.6) ** 2 + (y / 0.7) ** 2, m = z > 0 ? Math.max(0, Math.min(1, (1 - q) / 0.3)) : 0;
    z *= 1 - 1.6 * m; y *= 1 - 0.15 * m;
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 1 - 0.9 * Math.min(1, m * 1.6);
    pos.setXYZ(i, x * p.w / 2, y * p.h, z * p.d / 2);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const tex = photoTex(p.tex, true); tex.repeat.set(4, 2);
  g.add(new THREE.Mesh(geo, M({color:0x8d8d8a, map:tex, bumpMap:tex, bumpScale:0.5, roughness:1, vertexColors:true})));
}
// 페이토 반합 히터: 둥근 납작 몸통 + 실제 앞면 사진 + 전선
function pillHeater(g, p){
  const b = 0.35, geo = new THREE.ExtrudeGeometry(rrect(p.w, p.h, p.rad || p.w * 0.46), {depth:Math.max(p.d - 2 * b, 0.2), bevelEnabled:true, bevelThickness:b, bevelSize:b * 0.6, bevelSegments:3, curveSegments:16});
  geo.translate(0, p.h / 2, -p.d / 2 + b);
  g.add(new THREE.Mesh(geo, M({color:0x101214, roughness:0.35, metalness:0.15})));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(p.w * 0.96, p.h * 0.96), new THREE.MeshBasicMaterial({map:photoTex(p.tex), transparent:true, alphaTest:0.5, toneMapped:false}));
  face.position.set(0, p.h / 2, p.d / 2 + 0.03); face.userData.noShadow = true; g.add(face);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, p.h - 0.3, 0), new THREE.Vector3(0, p.h + 4, -0.5), new THREE.Vector3(0, p.h + 9, -3)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.28, 8), M({color:0x0d0f10, roughness:0.6})));
  cups(g, [[0, p.h * 0.3, -p.d / 2 - 0.45], [0, p.h * 0.7, -p.d / 2 - 0.45]]);
}
// 외부 여과기: 수조 밖 본체, 호스, 흡입관(스트레이너), 샤워바. 샤워바에서 물살이 나와요
function canisterFilter(g, p){
  const T3 = THREE, pipeM = new T3.MeshPhysicalMaterial({color:new T3.Color(0x4fae6a).convertSRGBToLinear(), roughness:0.06, clearcoat:1, clearcoatRoughness:0.04, transparent:true, opacity:0.72, envMapIntensity:1.4});
  const hoseM = new T3.MeshPhysicalMaterial({color:new T3.Color(0x8c6c40).convertSRGBToLinear(), roughness:0.2, clearcoat:0.8, transparent:true, opacity:0.86}), darkM = M({color:0x16191b, roughness:0.45, metalness:0.1});
  const tag = (m, k) => { m.userData.part = k; return m; }, unit = () => new T3.CylinderGeometry(1, 1, 1, 24);
  const intake = tag(new T3.Mesh(new T3.BufferGeometry(), pipeM), 'in'), strainer = tag(new T3.Mesh(unit(), M({color:0xffffff, map:TEX.slots, roughness:0.6})), 'in');
  const feed = tag(new T3.Mesh(new T3.BufferGeometry(), pipeM), 'out'), bar = tag(new T3.Mesh(unit(), pipeM), 'out');
  const holeM = M({color:0x0b1f12, roughness:0.8}), NH = Math.max(Math.floor((p.bar || 25) / 1.8) - 1, 1);
  const holes = tag(new T3.InstancedMesh(new T3.CylinderGeometry(0.2, 0.2, 0.3, 8), holeM, NH), 'out');
  const blueM = M({color:0x2f62b8, roughness:0.35}), greyM = M({color:0x9aa0a4, roughness:0.4, metalness:0.3});
  const valve = () => { const v = new T3.Group(); const b = new T3.Mesh(new T3.BoxGeometry(2.4, 3.2, 2.4), blueM); const l = new T3.Mesh(new T3.BoxGeometry(0.6, 0.6, 3.6), greyM); l.position.set(0, 1, 1.2); v.add(b, l); v.traverse(o => { if (o.isMesh) o.userData.noReceive = true; }); return v; };
  const valves = [valve(), valve()];
  const elbow = tag(new T3.Mesh(new T3.SphereGeometry(0.95, 14, 10), pipeM), 'out'), endc = tag(new T3.Mesh(new T3.SphereGeometry(0.85, 14, 10), pipeM), 'out');
  const can = new T3.Group(), cr = p.can.w ? p.can.w / 2 : p.can.r, ch = p.can.h;
  can.userData.part = 'can';
  if (p.can.w) {
    const bh = ch * 0.78, hh = ch - bh;
    can.add(new T3.Mesh(slab(rrect(p.can.w * 0.96, p.can.d * 0.96, 3), bh, 0.6), new T3.MeshPhysicalMaterial({color:new T3.Color(0x3b2a22).convertSRGBToLinear(), roughness:0.25, clearcoat:0.6, transparent:true, opacity:0.95})));
    const head = new T3.Mesh(slab(rrect(p.can.w, p.can.d, 3.5), hh, 1), darkM); head.position.y = bh; can.add(head);
    const blue = M({color:0x2d5fb3, roughness:0.35});
    for (const [x, z] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
      const c = new T3.Mesh(new T3.BoxGeometry(x ? 1.2 : 3.4, hh * 1.6, z ? 1.2 : 3.4), blue);
      c.position.set(x * (p.can.w / 2 + 0.3), bh - hh * 0.1, z * (p.can.d / 2 + 0.3)); can.add(c);
    }
    const btn = new T3.Mesh(new T3.CylinderGeometry(2, 2, 0.6, 24), blue); btn.position.set(p.can.w * 0.22, ch + 0.2, -p.can.d * 0.18); can.add(btn);
  } else {
    const body = new T3.Mesh(new T3.CylinderGeometry(cr, cr * 0.97, ch * 0.8, 40), darkM); body.position.y = ch * 0.4; can.add(body);
    const head = new T3.Mesh(new T3.CylinderGeometry(cr * 1.05, cr * 1.05, ch * 0.16, 40), M({color:0x30363a, roughness:0.4})); head.position.y = ch * 0.88; can.add(head);
  }
  for (const sx of [-1, 1]) { const port = new T3.Mesh(new T3.CylinderGeometry(1.1, 1.1, 3, 16), darkM); port.position.set(sx * cr * 0.45, ch + 1.2, cr * 0.25); can.add(port); }
  can.traverse(o => { if (o.isMesh) o.userData.noReceive = true; });
  g.add(intake, strainer, feed, bar, elbow, endc, can, holes, ...valves);
  g.userData.fixed = true;
  const N = 90, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), life = new Float32Array(N);
  const pgeo = new T3.BufferGeometry(); pgeo.setAttribute('position', new T3.BufferAttribute(pos, 3));
  const pts = new T3.Points(pgeo, new T3.PointsMaterial({color:0xffffff, size:0.42, transparent:true, opacity:0.75, depthWrite:false}));
  pts.frustumCulled = false; pts.raycast = () => {}; g.add(pts);
  let hoses = [], em = null;
  const tube = (m, x, y0, y1, z, r) => { m.scale.set(r, Math.max(y1 - y0, 0.1), r); m.position.set(x, (y0 + y1) / 2, z); };
  g.userData.fit = it => {
    if (!it.in || !it.out) clamp(it);
    const T = S.tank, gt = glassT(T), s = T.sand, top = T.h + 1.5, sl = p.strainer || 9, I = it.in, O = it.out, L = p.bar || 25;
    tube(strainer, I.x, s + I.y, s + I.y + sl, I.z, 1.25);
    const V0 = (x, y, z) => new T3.Vector3(x, y, z);
    // 테두리를 넘어 밖으로 꺾이는 J자 관
    const jPipe = (m, x, y0, z, n, off) => {
      const o = off + gt + 1.4, cv = new T3.CatmullRomCurve3([V0(x, y0, z), V0(x, T.h - 3, z), V0(x, T.h + 0.6, z), V0(x + n.nx * o * 0.5, T.h + 2.4, z + n.nz * o * 0.5), V0(x + n.nx * o, T.h + 0.6, z + n.nz * o), V0(x + n.nx * o, T.h - 4, z + n.nz * o)], false, 'centripetal');
      m.geometry.dispose(); m.geometry = new T3.TubeGeometry(cv, 80, 0.8, 14);
    };
    jPipe(intake, I.x, s + I.y + sl, I.z, WALL[I.side], 1.6);
    const b = barGeo(O, p), by = s + O.y;
    bar.rotation.set(b.alongX ? 0 : Math.PI / 2, 0, b.alongX ? Math.PI / 2 : 0);
    bar.scale.set(0.8, L, 0.8); bar.position.set(O.x, by, O.z);
    jPipe(feed, b.fx, by, b.fz, WALL[O.side], 1.3); elbow.position.set(b.fx, by, b.fz); endc.position.set(b.ex, by, b.ez);
    const hm = new T3.Matrix4(), hq = new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0, 1, 0), new T3.Vector3(-b.nx, 0, -b.nz));
    for (let i = 0; i < NH; i++) { const t = (i + 1) / (NH + 1); hm.compose(new T3.Vector3(b.ax + (b.bx - b.ax) * t - b.nx * 0.75, by, b.az + (b.bz - b.az) * t - b.nz * 0.75), hq, new T3.Vector3(1, 1, 1)); holes.setMatrixAt(i, hm); }
    holes.instanceMatrix.needsUpdate = true;
    const c = canPos(p); can.position.set(c.x, c.y, c.z);
    hoses.forEach(m => { g.remove(m); m.geometry.dispose(); });
    const V = (x, y, z) => new T3.Vector3(x, y, z);
    const route = (px, pz, n, off, port, k) => {
      const o = off + gt + 1.4, ox = px + n.nx * o, oz = pz + n.nz * o;
      const cv = new T3.CatmullRomCurve3([V(ox, T.h - 4, oz), V(ox, T.h - 9, oz), V(ox + n.nx * 0.6, 2, oz + n.nz * 0.6), V(ox + n.nx * 0.6, -9, oz + n.nz * 0.6), V(port[0], Math.max(Math.min(port[1] + 14, -2.5), port[1] + 2), port[2]), V(port[0], port[1] + Math.min(4, Math.max(-3.5 - port[1], 1)), port[2]), V(port[0], port[1], port[2])], false, 'centripetal');
      const m = tag(new T3.Mesh(new T3.TubeGeometry(cv, 90, 0.75, 12), hoseM), k); m.castShadow = true; g.add(m); return m;
    };
    const py = c.y + ch + 2.7;
    hoses = [route(I.x, I.z, WALL[I.side], 1.6, [c.x - cr * 0.45, py, c.z + cr * 0.25], 'in'), route(b.fx, b.fz, WALL[O.side], 1.3, [c.x + cr * 0.45, py, c.z + cr * 0.25], 'out')];
    valves[0].position.set(c.x - cr * 0.45, py + 2.4, c.z + cr * 0.25); valves[1].position.set(c.x + cr * 0.45, py + 2.4, c.z + cr * 0.25);
    em = {ax:b.ax, az:b.az, bx:b.bx, bz:b.bz, y:by, nx:-b.nx, nz:-b.nz, w:s + wa(), f:s + 0.3};
    three.flow = {ax:b.ax, az:b.az, bx:b.bx, bz:b.bz, near:Math.abs(O.y - wa()) < 4};
  };
  g.userData.tick = dt => {
    if (!em) return;
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      if ((life[i] -= dt) <= 0) {
        const t = Math.random(), sp = em.y < em.w ? 9 + Math.random() * 6 : 2 + Math.random() * 2;
        pos[j] = em.ax + (em.bx - em.ax) * t; pos[j + 1] = em.y + (Math.random() - 0.5) * 0.6; pos[j + 2] = em.az + (em.bz - em.az) * t;
        vel[j] = em.nx * sp + (Math.random() - 0.5) * 2; vel[j + 1] = em.y < em.w ? (Math.random() - 0.6) * 2 : 0; vel[j + 2] = em.nz * sp + (Math.random() - 0.5) * 2;
        life[i] = 0.8 + Math.random() * 1.2;
      } else {
        if (pos[j + 1] > em.w) vel[j + 1] -= 60 * dt;
        vel[j] *= 0.985; vel[j + 2] *= 0.985;
        pos[j] += vel[j] * dt; pos[j + 1] = Math.max(pos[j + 1] + vel[j + 1] * dt, em.f); pos[j + 2] += vel[j + 2] * dt;
      }
    }
    pgeo.attributes.position.needsUpdate = true;
  };
}
function acrylic(op){
  return new THREE.MeshPhysicalMaterial({color:new THREE.Color(0xeaf6f4).convertSRGBToLinear(), roughness:0.05, metalness:0, transparent:true, opacity:op, clearcoat:1, clearcoatRoughness:0.05, depthWrite:false, side:THREE.DoubleSide});
}
// 베란다형 육지: 투명 아크릴 통 + 모래 + 오른쪽 계단 + 테두리에 거는 걸이
function verandaLand(g, p){
  const T3 = THREE, t = 0.35, acr = acrylic(0.3), railM = acrylic(0.5);
  const box = (w, h, d, x, y, z, m) => { const b = new T3.Mesh(new T3.BoxGeometry(w, h, d), m || acr); b.position.set(x, y, z); b.userData.noShadow = !m; g.add(b); return b; };
  box(p.w, t, p.d, 0, t / 2, 0);
  box(p.w, p.h, t, 0, p.h / 2, p.d / 2 - t / 2); box(p.w, p.h, t, 0, p.h / 2, -p.d / 2 + t / 2);
  box(t, p.h, p.d, -p.w / 2 + t / 2, p.h / 2, 0); box(t, p.h, p.d, p.w / 2 - t / 2, p.h / 2, 0);
  const fh = p.h - 1.4;
  const top = new T3.PlaneGeometry(p.w - 2 * t, p.d - 2 * t, 24, 12); top.rotateX(-Math.PI / 2);
  const tp = top.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i); tp.setY(i, 0.12 * Math.sin(x * 0.9 + z * 0.4) + 0.08 * Math.sin(z * 1.3 - x * 0.3)); }
  top.computeVertexNormals();
  const sm = M({color:0xeee8dc, map:TEX.sandW, bumpMap:TEX.sandW, bumpScale:0.08, roughness:0.97});
  box(p.w - 2 * t, fh, p.d - 2 * t, 0, t + fh / 2, 0, sm);
  const edgeM = new T3.LineBasicMaterial({color:0x9fb8b5, transparent:true, opacity:0.85});
  const eg = new T3.LineSegments(new T3.EdgesGeometry(new T3.BoxGeometry(p.w, p.h, p.d)), edgeM); eg.position.y = p.h / 2; g.add(eg);
  const st = new T3.Mesh(top, sm); st.position.y = t + fh; g.add(st);
  if (p.ramp > 0) {
    const L = p.ramp, sw = Math.min(p.d * 0.62, 7.5), hinge = new T3.Group();
    hinge.position.set(p.w / 2 - t, p.h - 0.2, 0); hinge.rotation.z = -ANG;
    const plate = new T3.Mesh(new T3.BoxGeometry(L, t, sw), acr); plate.position.set(L / 2, 0, 0); plate.userData.noShadow = true; hinge.add(plate);
    const stepM = M({color:0xf4f7f6, roughness:0.35, transparent:true, opacity:0.8});
    for (let x = 1.3; x < L - 0.4; x += 1.7) { const s = new T3.Mesh(new T3.BoxGeometry(0.4, 0.5, sw * 0.9), stepM); s.position.set(x, 0.25, 0); hinge.add(s); }
    for (const z of [-sw / 2, sw / 2]) { const sd = new T3.Mesh(new T3.BoxGeometry(L, 1.2, t), acr); sd.position.set(L / 2, 0.45, z); sd.userData.noShadow = true; hinge.add(sd); }
    const se = new T3.LineSegments(new T3.EdgesGeometry(new T3.BoxGeometry(L, 1.2, sw)), edgeM); se.position.set(L / 2, 0.45, 0); hinge.add(se);
    g.add(hinge);
  }
  let rails = [];
  g.userData.fit = it => {
    rails.forEach(r => { g.remove(r); r.geometry.dispose(); }); rails = [];
    const T = S.tank, gt = glassT(T), top = T.h - T.sand - it.y, zg = -p.d / 2 - 0.5, y0 = p.h * 0.35;
    for (const x of [-p.w / 2 + 2.4, p.w / 2 - 2.4]) {
      const up = new T3.Mesh(new T3.BoxGeometry(1.8, top + 0.6 - y0, 0.45), railM); up.position.set(x, (y0 + top + 0.6) / 2, zg + 0.25);
      const over = new T3.Mesh(new T3.BoxGeometry(1.8, 0.45, gt + 1.1), railM); over.position.set(x, top + 0.4, zg - gt / 2);
      const down = new T3.Mesh(new T3.BoxGeometry(1.8, 2.6, 0.45), railM); down.position.set(x, top - 0.9, zg - gt - 0.3);
      for (const m of [up, over, down]) { g.add(m); rails.push(m); }
    }
  };
}
// 집게 램프: 흰 갓 + 전구 + 은색 자바라 목 + 테두리 집게. 갓 아래로 따뜻한 빛
function clampLamp(g, p){
  const T3 = THREE, white = M({color:0xf2f1ec, roughness:0.5}), steel = M({color:0xc9cdd0, roughness:0.22, metalness:1, bumpMap:TEX.rib, bumpScale:0.6}), r = p.w / 2;
  const prof = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new T3.Vector2(r * (0.46 + 0.54 * Math.pow(t, 1.7)) + (t > 0.94 ? 0.25 : 0), p.h * 0.74 * (1 - t))); }
  const shade = new T3.Mesh(new T3.LatheGeometry(prof, 48), M({color:0xf4f3ef, roughness:0.38}));
  g.add(shade);
  const inner = new T3.Mesh(new T3.LatheGeometry(prof.map(v => new T3.Vector2(v.x * 0.96, v.y)), 48), M({color:0xf0f2f3, roughness:0.14, metalness:1, side:T3.BackSide}));
  inner.userData.noShadow = true; g.add(inner);
  const cap = new T3.Mesh(new T3.CylinderGeometry(r * 0.36, r * 0.46, p.h * 0.32, 32), M({color:0xe9e4da, roughness:0.3})); cap.position.y = p.h * 0.86; g.add(cap);
  const bulb = new T3.Mesh(new T3.SphereGeometry(r * 0.5, 24, 16), new T3.MeshBasicMaterial({color:0xfff2d8, toneMapped:false}));
  bulb.position.y = p.h * 0.42; bulb.userData.noShadow = true; g.add(bulb);
  const spot = new T3.SpotLight(0xffcf98, 1.5, 70, 0.55, 0.75, 1.2), aim = new T3.Object3D();
  spot.position.set(0, p.h * 0.4, 0); aim.position.set(0, -40, 0); spot.target = aim; g.add(spot, aim);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.02; spot.shadow.camera.near = 1; spot.shadow.camera.far = 90;
  // 전구 빛 번짐과 빛줄기
  const glow = new T3.Sprite(new T3.SpriteMaterial({map:TEX.glow, color:0xffd9a6, transparent:true, depthWrite:false, blending:T3.AdditiveBlending, toneMapped:false}));
  glow.position.y = -0.3; glow.raycast = () => {}; g.add(glow);
  const bm = beamMat(), beam = new T3.Mesh(new T3.BufferGeometry(), bm); beam.raycast = () => {}; beam.userData.noShadow = true; beam.renderOrder = 4; g.add(beam);
  g.userData.room = dk => {
    spot.intensity = dk ? 4.2 : 1.5; spot.distance = dk ? 95 : 70; bm.uniforms.k.value = dk ? 0.42 : 0.14;
    glow.scale.setScalar(dk ? r * 8 : r * 4); glow.material.opacity = dk ? 1 : 0.55;
    inner.material.emissive.set(dk ? 0x6b4718 : 0x000000);
  };
  let parts = [];
  g.userData.fit = it => {
    parts.forEach(m => { g.remove(m); m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }); parts = [];
    const L = Math.max(it.y - topUnder(it), 2), b0 = r * 0.82, bg = new T3.CylinderGeometry(b0, b0 + L * Math.tan(0.5), L, 40, 1, true);
    bg.translate(0, -L / 2, 0); beam.geometry.dispose(); beam.geometry = bg;
    const T = S.tank, gt = glassT(T), top = T.h - T.sand - it.y, wl = nearestWall(it.x, it.z), dx = wl.wx - it.x, dz = wl.wz - it.z, y0 = p.h * 1.02;
    const V = (x, y, z) => new T3.Vector3(x, y, z), peak = Math.max(y0 + 5, top + 7), nx = wl.nx, nz = wl.nz;
    const c = new T3.CatmullRomCurve3([V(0, y0, 0), V(0, y0 + 3, 0), V(dx * 0.4, peak, dz * 0.4), V(dx - nx * 1.4, top + 5.5, dz - nz * 1.4), V(dx - nx, top + 2, dz - nz)]);
    const neck = new T3.Mesh(new T3.TubeGeometry(c, 90, 0.45, 12), steel); neck.castShadow = true;
    const clampG = new T3.Group(), mk = (w, h, d, x, y, z) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), white); m.position.set(x, y, z); m.castShadow = true; clampG.add(m); };
    mk(3.4, 1.8, gt + 2.2, 0, 0.9, -gt / 2); mk(3.4, 3.2, 0.8, 0, -1.6, 0.4); mk(3.4, 4.2, 0.8, 0, -2.1, -gt - 0.4);
    const knob = new T3.Mesh(new T3.CylinderGeometry(0.9, 0.9, 1.4, 16), white); knob.rotation.x = Math.PI / 2; knob.position.set(0, -2.8, -gt - 1.6); clampG.add(knob);
    clampG.position.set(dx, top, dz); clampG.rotation.y = Math.atan2(-nx, -nz);
    for (const m of [neck, clampG]) { g.add(m); parts.push(m); }
  };
}
// 돌탑 은신처: 납작한 돌을 쌓은 아치 + 풀
function pebble(w, h, d, seed, mat){
  const r = rnd(seed), f = [r() * 6.28, r() * 6.28, r() * 6.28], geo = new THREE.SphereGeometry(1, 40, 20), pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const a = Math.atan2(v.z, v.x), k = 1 + 0.08 * Math.sin(2 * a + f[0]) + 0.05 * Math.sin(3 * a + f[1]) + 0.03 * Math.sin(5 * a + f[2]);
    const y = Math.sign(v.y) * Math.pow(Math.abs(v.y), 0.6);
    pos.setXYZ(i, v.x * k * w / 2, (y + 1) * h / 2, v.z * k * d / 2);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.rotation.set((r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12);
  return m;
}
function stoneCave(g, p){
  const T3 = THREE, tex = photoTex(p.tex, true); tex.repeat.set(2, 1);
  const tints = [0xb4b3ae, 0xa3a29d, 0xc2c0ba, 0x9a9994].map(c => M({color:c, map:tex, bumpMap:tex, bumpScale:0.18, roughness:1}));
  const W = p.w, D = p.d, H = p.h, sx = W / 23, sy = H / 7.5, sz = D / 12.5, s = hash(p.id);
  const put = (w, h, d, x, y, z, ry, k) => { const m = pebble(w * sx, h * sy, d * sz, s + k, tints[k % 4]); m.position.set(x * sx, y * sy, z * sz); m.rotation.y += ry; g.add(m); };
  put(8.2, 2.3, 10.6, -7.4, 0, 0.3, 0.15, 1); put(7.2, 2.1, 9.6, -7.0, 2.25, -0.2, -0.2, 2);
  put(8.4, 2.3, 10.4, 7.3, 0, -0.2, -0.1, 3); put(7.4, 2.1, 9.8, 7.1, 2.25, 0.3, 0.25, 4);
  put(9.5, 3.4, 3.4, 0, 0, -4.4, 0, 5);
  put(21.5, 2.3, 11.8, 0, 4.3, 0, 0.04, 6); put(9.5, 1.5, 6.6, 1.8, 6.3, -0.6, 0.3, 7);
  const grass = M({color:0x5f8a32, roughness:0.85}), moss = M({color:0x3d6420, roughness:1}), r = rnd(s + 9), lump = mossGeo(s);
  for (const [x, y, z] of [[-6.2, 6.5, 2.4], [5.4, 7.6, -1.6], [-9.6, 4.3, 3.6], [8.8, 6.4, 3.2]]) {
    for (let i = 0; i < 9; i++) {
      const bl = new T3.Mesh(new T3.ConeGeometry(0.12, 1.4 + r() * 1.4, 4), grass), hh = bl.geometry.parameters.height;
      bl.geometry.translate(0, hh / 2, 0); bl.position.set((x + (r() - 0.5) * 1.4) * sx, y * sy, (z + (r() - 0.5) * 1.4) * sz); bl.rotation.set((r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.9); g.add(bl);
    }
  }
  for (const [x, y, z, k] of [[-3, 6.6, 3.4, 0.9], [-2.2, 6.6, 2.6, 0.7], [6.4, 6.6, 2.4, 0.8], [-8.6, 2.3, 4.6, 0.7], [-8, 2.3, 5.2, 0.5]]) {
    const m = new T3.Mesh(lump, moss); m.scale.set(k, k * 0.5, k); m.position.set(x * sx, y * sy, z * sz); g.add(m);
  }
}
