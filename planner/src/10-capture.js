// ---------- 쇼핑몰 캡처 → 실제 크기 3D 상품 ----------
// AI가 고르는 3D 모양이에요. 이미 만든 모델에 상품 크기와 캡처 속 질감을 입혀요
const SHAPES = {
  screw:{g:'육지', label:'나사 다리 육지', type:'dock', model:'screw', hint:'판 아래 나사 다리 4개, 바닥까지 닿는 줄무늬 계단'},
  turf:{g:'육지', label:'인조잔디 계단 육지', type:'dock', model:'turf', tex:'p/amazon-step-m-turf.webp', hint:'인조잔디 윗판과 꺾인 경사판, 뒤에 흡착판'},
  veranda:{g:'육지', label:'벽에 거는 투명 육지', type:'dock', model:'veranda', hint:'수조 테두리에 걸어 물 위에 두는 투명 아크릴 상자'},
  dock:{g:'육지', label:'흡착판 육지 판', type:'dock', hint:'흡착판으로 유리에 붙는 판과 경사로'},
  stones:{g:'은신처', label:'돌을 쌓은 동굴', type:'hide', model:'stones', tex:'p/my-rock-stone.webp', hint:'납작한 돌 여러 개를 쌓고 가운데를 비운 동굴'},
  cave:{g:'은신처', label:'통돌 동굴', type:'hide', model:'cave', tex:'p/nrc-hide-rock.webp', hint:'둥근 돌덩어리에 앞쪽 입구'},
  log:{g:'은신처', label:'반원 통나무', type:'hide', model:'log', hint:'속이 빈 반원 통나무, 위에 이끼'},
  tunnel:{g:'은신처', label:'반원 터널', type:'hide', hint:'나무껍질 무늬 반원 터널'},
  cork:{g:'은신처', label:'코르크 바크', type:'hide', model:'cork', hint:'납작하게 휜 나무껍질 조각'},
  slate:{g:'돌·판석', label:'판석', type:'stone', tex:'p/mimine-slate-top.webp', hint:'얇고 평평한 네모 돌판'},
  stone:{g:'돌·판석', label:'납작한 돌', type:'stone', hint:'테두리가 둥근 납작한 돌'},
  pothos:{g:'식물·장식', label:'잎 넓은 식물', type:'plant', model:'pothos', hint:'하트 모양 넓은 잎'},
  fern:{g:'식물·장식', label:'고사리·긴 잎 식물', type:'plant', model:'fern', hint:'길게 퍼지는 가는 잎'},
  cactus:{g:'식물·장식', label:'선인장', type:'plant', model:'cactus', hint:'세로로 선 기둥 여러 개'},
  drift:{g:'식물·장식', label:'유목', type:'deco', model:'drift', hint:'갈색 나뭇가지'},
  canister:{g:'장비', label:'외부 여과기', type:'filter', model:'canister', hint:'수조 밖에 두는 통과 호스'},
  sponge:{g:'장비', label:'스펀지 여과기', type:'sponge', model:'sponge', hint:'스펀지 통과 에어 호스'},
  pill:{g:'장비', label:'납작한 히터', type:'heater', model:'pill', hint:'넓적한 판 모양 히터'},
  heater:{g:'장비', label:'원통 히터', type:'heater', hint:'긴 원통 모양 히터'},
  lamp:{g:'장비', label:'집게 램프', type:'lamp', model:'lamp', hint:'갓과 전구, 테두리에 무는 집게'},
  photo:{g:'그 밖', label:'사진 세우기 (맞는 모양 없음)', type:'box', model:'photo', hint:'위 모양 중 비슷한 게 없는 상품'}
};
const shapeOpts = () => {
  const gs = {};
  for (const [id, s] of Object.entries(SHAPES)) (gs[s.g] = gs[s.g] || []).push(`<option value="${id}">${esc(s.label)}</option>`);
  return Object.entries(gs).map(([g, o]) => `<optgroup label="${esc(g)}">${o.join('')}</optgroup>`).join('');
};
// 고른 모양에 맞게 상품 칸을 채워요
function shapeProduct(base, sid){
  const id = SHAPES[sid] ? sid : 'photo', s = SHAPES[id], p = {...base, shape:id, type:s.type};
  delete p.model; delete p.tex;
  if (s.model) p.model = s.model;
  p.ramp = s.type === 'dock' ? Math.max(base.ramp || 0, 0) : 0;
  if (s.tex) p.tex = base.tex || s.tex;
  if (id === 'slate') { p.top = p.tex; delete p.tex; }
  if (id === 'screw') p.rampFit = true;
  if (id === 'veranda') Object.assign(p, {wall:true, hang:true, rampSide:'right', rail:8});
  if (id === 'pill') { if (base.img) p.tex = base.img; else delete p.model; }
  if (id === 'pothos' && base.surface) p.surface = true; else delete p.surface;
  if (id === 'lamp') { const r = Math.min(Math.max(p.w, p.d), 14); Object.assign(p, {w:r, d:r, h:Math.min(p.h, 12), neck:20}); }
  if (id === 'canister') Object.assign(p, {can:{w:p.w, d:p.d, h:p.h}, w:25, d:4, h:1.6, bar:25, strainer:9});
  if (s.type !== 'heater') delete p.cap;
  for (const k of ['img', 'ar', 'cap']) if (!p[k]) delete p[k];
  return p;
}
// 맞는 3D 모양이 없는 상품: 배경을 지운 상품 사진을 실제 높이로 세워요
function photoStandee(g, p){
  const T3 = THREE;
  if (!okImg(p.img)) {
    const b = Math.min(0.6, p.h / 3);
    g.add(new T3.Mesh(slab(rrect(Math.max(p.w - 2 * b, 0.3), Math.max(p.d - 2 * b, 0.3), 1.5), p.h, b), M({color:0xb9ad93, roughness:0.8})));
    return;
  }
  const tex = photoTex(p.img), w = Math.min(p.h * (p.ar > 0 ? p.ar : p.w / p.h), Math.max(p.w, p.d) * 1.2);
  const m = new T3.Mesh(new T3.PlaneGeometry(w, p.h), new T3.MeshStandardMaterial({map:tex, alphaTest:0.5, side:T3.DoubleSide, roughness:0.8}));
  m.position.y = p.h / 2;
  m.customDepthMaterial = new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking, map:tex, alphaTest:0.5});
  g.add(m);
}

let CAPJOB = null, CAPOK = null, CAPN = 3, CAPT = null;
let CAPWHY = '';
async function capCheck(){
  const s = await getSample();
  let ok = false;
  if (s && s.limits) {
    try { const im = (await s.limits()).images; ok = !!im; if (typeof im === 'number') CAPN = Math.max(1, Math.min(3, im)); } catch (e) { ok = false; }
  }
  CAPOK = ok; CAPWHY = ok ? '' : s ? 'img' : 'none'; capState();
}
const capWhyText = () => !window.claude ? '캡처 읽기는 곧 열려요. 지금은 판매 페이지를 보고 직접 넣을 수 있어요'
  : CAPWHY === 'img' ? '이 화면에서는 AI에게 사진을 보낼 수 없어서 캡처를 못 읽어요. 아래 버튼을 눌러 직접 넣을 수 있어요'
  : '이 화면에서는 AI를 쓸 수 없어서 캡처를 못 읽어요. 아래 버튼을 눌러 직접 넣을 수 있어요';
function capState(){
  const msg = $('cap-msg');
  if (CAPOK === false && !CAPJOB && !msg.textContent) msg.textContent = capWhyText();
  $('cap-manual').hidden = CAPOK !== false;
}
function readPic(file){
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1500 / Math.max(im.width, im.height)), c = cv(Math.max(1, Math.round(im.width * k)), Math.max(1, Math.round(im.height * k)));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    im.src = u;
  });
}
const jpegOf = c => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/jpeg', 0.86));
function capPrompt(n){
  return [
    `캡처 ${n}장은 쇼핑몰 상품 페이지야. 3D 수조 플래너에 이 상품을 실제 크기로 넣으려고 해. 캡처를 읽고 JSON 하나만 답해.`,
    '[읽을 것]',
    '- name: 상품 이름. 브랜드와 핵심 이름만 30자 이내. 고른 옵션(크기·색)이 보이면 괄호로 붙여.',
    '- price: 지금 파는 가격(원, 숫자). 할인가가 있으면 할인가. 안 보이면 null.',
    '- w, d, h: 상품 하나의 실제 크기(cm). w는 가로(긴 쪽), d는 앞뒤, h는 높이. 크기표, 상세 설명, 옵션 이름에 적힌 숫자를 써. mm는 cm로 바꿔. 옵션이 여러 개면 고른 옵션, 모르면 가장 작은 옵션.',
    '- sizeFrom: 크기를 읽은 문구를 짧게 그대로 적어 (예: "크기 23×12.5×7.5cm"). 숫자가 어디에도 없어서 사진으로 어림했으면 "어림".',
    '- shape: 아래 3D 모양 중 이 상품과 가장 비슷한 것의 id. 정말 비슷한 게 없을 때만 "photo".',
    ...Object.entries(SHAPES).map(([id, s]) => `  ${id} | ${s.label} | ${s.hint}`),
    '- ramp: 육지에 계단이나 경사로가 있으면 그 길이(cm), 없으면 0.',
    '- cap: 히터면 판매 페이지에 적힌 알맞은 물 양의 최대값(L), 아니면 null.',
    '- surface: 물 위에 띄우거나 잎이 물 밖으로 나오는 수경 식물이면 true, 아니면 false.',
    '- photo: 상품 사진이 가장 크게 보이는 캡처 번호 i(0부터)와 상품만 꼭 맞게 감싸는 상자 box [x0,y0,x1,y1]. 0~1 비율이고 왼쪽 위가 0,0이야. 글자, 다른 상품, 화면 버튼은 빼.',
    '- texture: 상품 겉면 질감(돌, 잔디, 나무)만 꽉 차게 보이는 작은 상자. photo와 같은 형식. 없으면 null.',
    '[답 형식] JSON 하나만 써. 예:',
    '{"name":"수조장식 은신처 G0959","price":15300,"w":23,"d":12.5,"h":7.5,"sizeFrom":"23×7.5×12.5cm","shape":"stones","ramp":0,"cap":null,"surface":false,"photo":{"i":0,"box":[0.12,0.18,0.88,0.62]},"texture":{"i":0,"box":[0.4,0.3,0.55,0.4]}}'
  ].join('\n');
}
const posNum = (v, hi) => { const n = +v; return v != null && v !== '' && Number.isFinite(n) && n > 0 ? Math.round(Math.min(n, hi) * 10) / 10 : 0; };
// AI 답을 믿지 않고 하나씩 확인해요
function readProd(r, n){
  if (!r || typeof r !== 'object') throw {code:'invalid_json'};
  const box = o => {
    if (!o || typeof o !== 'object' || !Array.isArray(o.box) || o.box.length !== 4) return null;
    let [x0, y0, x1, y1] = o.box.map(v => num(v, 0, 1, NaN));
    if ([x0, y0, x1, y1].some(Number.isNaN)) return null;
    if (x1 < x0) [x0, x1] = [x1, x0];
    if (y1 < y0) [y0, y1] = [y1, y0];
    if (x1 - x0 < 0.03 || y1 - y0 < 0.02) return null;
    return {i:Number.isInteger(o.i) && o.i >= 0 && o.i < n ? o.i : 0, box:[x0, y0, x1, y1]};
  };
  const shape = SHAPES[r.shape] ? r.shape : 'photo', s = SHAPES[shape];
  const w = posNum(r.w, 200), d = posNum(r.d, 200), h = posNum(r.h, 200), from = clip(r.sizeFrom, 60).trim();
  const guess = !from || from === '어림' || !(w && d && h);
  return {name:clip(r.name, 40).trim(), price:Math.round(posNum(r.price, 10000000)), w, d, h, guess, sizeFrom:guess ? '' : from, shape,
    ramp:s.type === 'dock' ? posNum(r.ramp, 60) : 0, cap:s.type === 'heater' ? posNum(r.cap, 1000) : 0, surface:r.surface === true, photo:box(r.photo), texture:box(r.texture)};
}
const innerBox = o => { const [x0, y0, x1, y1] = o.box, dx = (x1 - x0) * 0.3, dy = (y1 - y0) * 0.3; return {i:o.i, box:[x0 + dx, y0 + dy, x1 - dx, y1 - dy]}; };
// 상품 사진 오리기: 가장자리 색과 이어진 배경을 투명하게 지우고 남은 부분만 잘라요
function cutout(src, box){
  const [x0, y0, x1, y1] = box, sx = Math.floor(x0 * src.width), sy = Math.floor(y0 * src.height);
  const sw = Math.max(4, Math.ceil((x1 - x0) * src.width)), sh = Math.max(4, Math.ceil((y1 - y0) * src.height));
  const k = Math.min(1, 480 / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k)), N = w * h;
  const c = cv(w, h), g = c.getContext('2d');
  g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), px = im.data, edge = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) edge.push(y * w, y * w + w - 1);
  let r = 0, gg = 0, b = 0;
  for (const i of edge) { r += px[i * 4]; gg += px[i * 4 + 1]; b += px[i * 4 + 2]; }
  r /= edge.length; gg /= edge.length; b /= edge.length;
  const d2 = i => { const dr = px[i * 4] - r, dg = px[i * 4 + 1] - gg, db = px[i * 4 + 2] - b; return dr * dr + dg * dg + db * db; };
  const T = 34 * 34;
  let cut = edge.filter(i => d2(i) < T).length / edge.length > 0.6;
  if (cut) {
    const bg = new Uint8Array(N), st = [];
    for (const i of edge) if (!bg[i] && d2(i) < T) { bg[i] = 1; st.push(i); }
    while (st.length) {
      const i = st.pop(), x = i % w;
      if (x > 0 && !bg[i - 1] && d2(i - 1) < T) { bg[i - 1] = 1; st.push(i - 1); }
      if (x < w - 1 && !bg[i + 1] && d2(i + 1) < T) { bg[i + 1] = 1; st.push(i + 1); }
      if (i >= w && !bg[i - w] && d2(i - w) < T) { bg[i - w] = 1; st.push(i - w); }
      if (i + w < N && !bg[i + w] && d2(i + w) < T) { bg[i + w] = 1; st.push(i + w); }
    }
    let left = 0;
    for (let i = 0; i < N; i++) if (!bg[i]) left++;
    if (left / N < 0.03) cut = false;   // 다 지워지면 배경을 못 찾은 거예요
    else {
      for (let i = 0; i < N; i++) {
        if (bg[i]) { px[i * 4 + 3] = 0; continue; }
        const x = i % w;
        if ((x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (i >= w && bg[i - w]) || (i + w < N && bg[i + w])) px[i * 4 + 3] = Math.round(255 * Math.min(1, Math.sqrt(d2(i)) / 60));
      }
      g.putImageData(im, 0, 0);
    }
  }
  let mx = 0, my = 0, Mx = w - 1, My = h - 1;
  if (cut) {
    mx = w; my = h; Mx = -1; My = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) { if (x < mx) mx = x; if (x > Mx) Mx = x; if (y < my) my = y; if (y > My) My = y; }
    mx = Math.max(mx - 2, 0); my = Math.max(my - 2, 0); Mx = Math.min(Mx + 2, w - 1); My = Math.min(My + 2, h - 1);
  }
  const tw = Mx - mx + 1, th = My - my + 1, q = Math.min(1, 320 / Math.max(tw, th)), o = cv(Math.max(1, Math.round(tw * q)), Math.max(1, Math.round(th * q)));
  o.getContext('2d').drawImage(c, mx, my, tw, th, 0, 0, o.width, o.height);
  let url = cut ? o.toDataURL('image/webp', 0.84) : o.toDataURL('image/jpeg', 0.85);
  if (cut && !url.startsWith('data:image/webp')) url = o.toDataURL('image/png');
  return {url, ar:tw / th, cut};
}
// 질감: 돌·잔디·나무 겉면만 작은 사각형으로 잘라 3D 모양에 입혀요
function texPatch(src, box){
  const [x0, y0, x1, y1] = box, c = cv(192, 192);
  c.getContext('2d').drawImage(src, Math.floor(x0 * src.width), Math.floor(y0 * src.height), Math.max(4, Math.round((x1 - x0) * src.width)), Math.max(4, Math.round((y1 - y0) * src.height)), 0, 0, 192, 192);
  return c.toDataURL('image/jpeg', 0.82);
}
async function capFromFiles(files){
  const list = files.filter(f => !f.type || /^image\//.test(f.type)).slice(0, CAPN), msg = $('cap-msg');
  if (!list.length) { msg.textContent = '사진 파일만 올릴 수 있어요'; return; }
  msg.textContent = '캡처를 여는 중이에요';
  const sample = await sampleSoon();
  if (sample === 'late') { msg.textContent = 'AI 연결이 늦어요. 잠시 뒤 다시 올려 봐요'; return; }
  let imgs = false;
  if (sample && sample.limits) { try { imgs = !!(await sample.limits()).images; } catch (e) { imgs = false; } }
  if (!sample || !imgs) { CAPOK = false; CAPWHY = sample ? 'img' : 'none'; msg.textContent = capWhyText(); $('cap-manual').hidden = false; return; }
  let pics;
  try { pics = await Promise.all(list.map(readPic)); } catch (e) { msg.textContent = '캡처를 열지 못했어요. 다른 사진으로 해 봐요'; return; }
  const ac = new AbortController(), t0 = Date.now(); CAPJOB = ac; busy('b-cap', 'cap-file', 'cap-stop', true);
  const tick = () => { msg.textContent = `AI가 캡처에서 이름·가격·크기를 읽는 중이에요 · ${Math.round((Date.now() - t0) / 1000)}초`; };
  tick(); const timer = setInterval(tick, 1000);
  try {
    const blobs = await Promise.all(pics.map(jpegOf));
    const r = await sample.json(capPrompt(pics.length), {images:blobs, signal:ac.signal, modelTier:'default'});
    const info = readProd(r, pics.length);
    if (!info.name) { msg.textContent = '캡처에서 상품을 찾지 못했어요. 상품 이름과 사진이 보이게 캡처해 봐요'; return; }
    const ph = info.photo ? cutout(pics[info.photo.i], info.photo.box) : null, tb = info.texture || (info.photo && innerBox(info.photo));
    CAPT = {img:ph ? ph.url : '', ar:ph ? ph.ar : 0, tex:tb ? texPatch(pics[tb.i], tb.box) : '', guess:info.guess, sizeFrom:info.sizeFrom, cap:info.cap, surface:info.surface};
    fillCap(info);
    msg.textContent = info.guess ? '다 읽었어요. 크기가 캡처에 없어서 어림했으니 아래에서 꼭 고쳐 주세요' : '다 읽었어요. 아래 내용이 맞는지 보고 넣어 주세요';
  } catch (e) {
    const c = e && e.code;
    msg.textContent = c === 'cancelled' || ac.signal.aborted ? '멈췄어요' : c === 'not_granted' ? 'AI 사용을 허용해야 캡처를 읽을 수 있어요. 다시 올리면 허용 창이 떠요' : c === 'rate_limited' ? '지금은 AI를 너무 많이 썼어요. 잠시 뒤에 다시 해 봐요' : c === 'invalid_json' ? 'AI 답을 읽지 못했어요. 한 번 더 올려 봐요' : 'AI 답을 받지 못했어요. 잠시 뒤 다시 해 봐요';
  } finally {
    clearInterval(timer); CAPJOB = null; busy('b-cap', 'cap-file', 'cap-stop', false);
  }
}
function fillCap(info){
  const set = (id, v) => { $(id).value = v; };
  set('f-name', info.name); set('f-price', info.price || ''); set('f-w', info.w || ''); set('f-d', info.d || ''); set('f-h', info.h || '');
  set('f-ramp', info.ramp || ''); set('f-shape', info.shape); set('f-link', ''); $('f-img').value = ''; $('f-own').checked = false; $('f-err').textContent = '';
  S.draft = {}; save();
  $('addbox').open = true; showCapPrev();
  $('addbox').scrollIntoView({behavior:STILL ? 'auto' : 'smooth', block:'nearest'});
}
function showCapPrev(){
  const box = $('f-prev');
  box.hidden = !CAPT;
  if (!CAPT) return;
  const img = box.querySelector('img');
  img.hidden = !CAPT.img;
  if (CAPT.img) img.src = CAPT.img;
  const sid = $('f-shape').value, s = SHAPES[sid] || SHAPES.photo, sz = $('f-prev-s');
  $('f-prev-t').textContent = sid === 'photo' ? '비슷한 3D 모양이 없어서 사진을 세워서 넣어요' : `'${s.label}' 모양에 상품 크기와 질감을 입혀요`;
  sz.classList.toggle('warn', !!CAPT.guess);
  sz.textContent = CAPT.guess ? '크기가 캡처에 없어서 사진으로 어림했어요. 판매 페이지에서 꼭 확인해 주세요' : `크기는 캡처에서 읽었어요 · ${CAPT.sizeFrom}`;
}

