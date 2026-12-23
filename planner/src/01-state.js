{
const $ = id => document.getElementById(id);
const TYPES = {dock:'육지', hide:'은신처', heater:'히터', filter:'여과기', lamp:'조명', stone:'돌·판석', shelf:'물속 선반', plant:'수초·조화', deco:'유목', sponge:'스펀지 여과기', bg:'배경', sand:'바닥재', box:'기타'};
const COLORS = {dock:'#cdb88f', hide:'#7a6440', heater:'#36434a', lamp:'#e8e6e1', stone:'#5f6872', shelf:'#cdb88f', plant:'#5f8f3a', deco:'#6b4a32', sponge:'#c0704a', bg:'#2a2521', sand:'#efece4', box:'#b3a68a'};
const ANG = Math.PI / 6;
const KEY = 'turtle-planner-v1';             // 첫 수조 (예전부터 쓰던 자리)
const IDX = 'turtle-planner-list';           // 수조 목록 {cur, dark, list:[{id, name}]}
const PRODKEY = 'turtle-planner-products';   // 캡처로 넣은 상품은 모든 수조가 같이 써요
const OWNKEY = 'turtle-planner-owned';       // 샀어요를 누른 상품
const LOOKKEY = 'turtle-planner-looks';      // 올린 사진 카드는 모든 수조가 같이 써요
// 주소로 여는 방법: ?tank=60x45x45, ?look=gold, ?embed=1 (embed는 3D만 돌려 보고 아무것도 저장하지 않아요)
const QS = new URLSearchParams(location.search);
const EMBED = QS.get('embed') === '1';
const keep = (k, v) => { if (!EMBED) localStorage.setItem(k, v); };
const keyOf = id => id === 'p1' ? KEY : KEY + ':' + id;
const CP = 'https://www.coupang.com/vp/products/';
const SAMPLES = [
  {id:'c-qq-bc1500', name:'QQ아쿠아 외부여과기 BC1500', type:'filter', model:'canister', w:34, d:4, h:1.6, ramp:0, inlet:3, strainer:9, can:{w:22, d:22, h:48}, price:154970, link:'https://link.coupang.com/a/jE7e87Ahy0', page:CP + '7756492967?itemId=20906481735&vendorItemId=83195755798', img:'p/qq-bc1500.webp', bar:25, note:'본체 22×22×48cm, 2000L/h, 16W. 본체는 수조 아래 받침장에 두고, 흡입관과 샤워바는 끌어서 아무 벽으로 옮겨요. 샤워바 길이는 표기가 없어 25cm로 잡았어요'},
  {id:'c-peyto-veranda-l', short:'베란다 육지', name:'페이토 베란다형 일광욕 거북이 육지 대', type:'dock', model:'veranda', wall:true, hang:true, w:21, d:11.5, h:5.5, ramp:11, rampSide:'right', rail:8, price:22200, link:'https://link.coupang.com/a/jE7hbEZvEa', page:CP + '7896942106?vendorItemId=88684060906', img:'p/my-land.webp', note:'아크릴 몸통 21×11.5×5.5cm. 테두리에 걸어서 물 바로 위에 오게 맞춰요. 물높이를 바꾸면 육지도 같이 따라가요. 안에 모래를 채운 모습으로 그렸어요'},
  {id:'c-estar-lamp', name:'이스타코리아 할로겐 소켓 + 미니 썬램프 SPBR 551A', type:'lamp', model:'lamp', w:7, d:7, h:6, neck:23.5, price:19500, link:'https://link.coupang.com/a/jE7hnnECDk', page:CP + '8248088829?itemId=23741942491&vendorItemId=90766538453', img:'p/my-lamp.webp', note:'판매 페이지 표기 4×5.5×23.5×7cm. 집게로 수조 테두리에 물려요'},
  {id:'c-mobydick-mc55', name:'모비딕 마스터 수족관 히터 MC-55W', type:'heater', model:'pill', rad:1.6, w:7, d:2.5, h:12.6, ramp:0, cap:30, price:23020, link:'https://link.coupang.com/a/jE7hy1PW1I', page:CP + '6281767250?itemId=12902703852&vendorItemId=80167635007', img:'p/my-heater.webp', tex:'p/my-heater-face.webp', note:'판매 페이지 기준 20~30L 어항용'},
  {id:'c-g0959-cave', short:'돌 은신처', name:'수조장식 은신처 G0959', type:'hide', model:'stones', w:23, d:12.5, h:7.5, ramp:0, price:15300, link:'https://link.coupang.com/a/jE7mzo4h3s', page:CP + '8847418116?vendorItemId=92777035398', img:'p/my-rockcave.webp', tex:'p/my-rock-stone.webp', note:'판매 페이지 표기 23×7.5×12.5cm'},
  {id:'c-dl-moss-log', short:'이끼 통나무', name:'드리밍로프트 파충류 은신처 이끼나무', type:'hide', model:'log', w:29, d:14.5, h:9, ramp:0, price:9300, link:'https://link.coupang.com/a/jE7i4YzXMW', page:CP + '9638901852?vendorItemId=95734285429', img:'p/my-log.webp', note:'판매 페이지 그림은 16×8×5cm인데 실물이 1.5~2배라고 해서 1.8배인 29×14.5×9cm로 잡았어요'},
  {id:'c-htn-white-sand', short:'흰 모래', name:'HTNATURAL 프로 세틀 바닥재 퓨어 화이트 5kg 2개', type:'sand', w:0, d:0, h:0, ramp:0, white:true, price:20200, link:'https://link.coupang.com/a/jE7rspRDVs', page:CP + '7353432149?itemId=29202493975&vendorItemId=96122777161', img:'p/my-sand.webp', note:''},
  {id:'c-amazon-step-m', short:'인조잔디 계단', name:'아마존 거북이 계단 M', type:'dock', w:12, d:7, h:5, ramp:12, price:6490, link:'https://link.coupang.com/a/jE7rHk77FQ', page:CP + '8679927301?itemId=2650452183&vendorItemId=96151421643', img:'p/amazon-step-m.webp', model:'turf', tex:'p/amazon-step-m-turf.webp', note:'윗판 12×7cm, 경사판 12cm, 흡착 높이 5cm'},
  {id:'c-nrc-hide-m', short:'돌 동굴', name:'NRC 극진 돌땡이 은신처 중 NR-H12', type:'hide', w:19, d:18, h:11.5, ramp:0, price:15570, link:'https://link.coupang.com/a/jE7rW5XGxM', page:CP + '5949204817?itemId=10630502805&vendorItemId=77911613691', img:'p/nrc-hide-m.webp', model:'cave', tex:'p/nrc-hide-rock.webp', note:''},
  {id:'c-peyto-heater-55', name:'페이토 세이프티 반합 어항히터 55W', type:'heater', w:6.8, d:3, h:12, ramp:0, price:27580, link:'https://link.coupang.com/a/jE7scoxjK8', page:CP + '7800304526?itemId=21123926892&vendorItemId=88185704126', img:'p/peyto-heater-55.webp', cap:35, model:'pill', tex:'p/peyto-heater-face.webp', note:'판매 페이지 기준 35L 이하 수조용'},
  {id:'c-mimine-slate', short:'판석', name:'미미네데코 판석 소 10×20cm 4장', type:'stone', w:20, d:10, h:1, ramp:0, price:17500, link:'https://link.coupang.com/a/jE7pQMBbNc', page:CP + '6960143387?itemId=29202688328&vendorItemId=96122965194', img:'p/mimine-slate.webp', top:'p/mimine-slate-top.webp', note:'4장 한 묶음 가격, 두께는 표기가 없어 1cm로 잡았어요'}
];
// link는 파트너스 링크예요. price가 있으면 정해진 상품, 없으면 쿠팡 검색으로 가요
// 사진 속 물건과 닮은 쿠팡 상품 (link가 없으면 pid의 상품 페이지나 q의 쿠팡 검색으로 가요). 목록 사진은 따라 한 수조 사진에서 잘라 왔어요
const DECOR = [
  {id:'g-screw-dock', short:'부기터 육지', name:'부기터 거북이육지 계단 다리 플랫폼 (중 31×17cm)', type:'dock', model:'screw', w:31, d:17, h:1.5, ramp:22, rampFit:true, q:'부기터 거북이육지 다리 플랫폼', link:'https://link.coupang.com/a/jIsZIxYCzI', img:'p/g-screw.webp', hint:'나사 다리 4개로 높이를 맞추는 판, 앞쪽에 바닥까지 닿는 계단', note:'사진 속 육지처럼 나사 다리와 계단이 달린 상품이에요. 크기 옵션은 소 21×10, NEW 소 19×16, 중 31×17, 대 42×28cm예요. 계단 길이는 어림했어요'},
  {id:'g-screw-shelf', short:'부기터 선반', name:'부기터 거북이육지 다리 플랫폼 (물속 선반으로)', type:'shelf', model:'screw', tall:true, w:31, d:17, h:1.5, q:'부기터 거북이육지 다리 플랫폼', link:'https://link.coupang.com/a/jIsZIxYCzI', img:'p/g-shelf.webp', hint:'나사 다리 4개로 물속 높이에 두는 판, 계단 없음', note:'같은 상품을 다리를 낮춰 물속 쉼터로 써요'},
  {id:'g-cactus', short:'선인장 조화', name:'수족관 선인장 조화', type:'plant', model:'cactus', w:9, d:9, h:25, q:'인조 선인장 어항 장식', link:'https://link.coupang.com/a/jIsWUxmufQ', img:'p/g-cactus.webp', hint:'검은 돌 받침에 꽂힌 선인장 모양 조화', note:'쿠팡에서 딱 맞는 상품을 못 찾았어요. 검색 링크로 찾아 주세요. 크기는 사진을 보고 어림했어요'},
  {id:'g-fern', short:'고사리 조화', name:'수족관 고사리 조화', type:'plant', model:'fern', w:24, d:24, h:18, q:'인조 고사리 수조 장식', link:'https://link.coupang.com/a/jIsXyc1R0e', img:'p/g-fern.webp', hint:'잎이 길게 퍼지는 고사리 조화', note:'쿠팡에서 딱 맞는 상품을 못 찾았어요. 검색 링크로 찾아 주세요. 크기는 사진을 보고 어림했어요'},
  {id:'g-cork', pid:'8020019311', short:'코르크보드', name:'코르크보드 굴피껍질 30cm', type:'hide', model:'cork', w:30, d:13, h:5, price:2400, link:'https://link.coupang.com/a/jIs6VlJKDY', img:'p/g-cork.webp', hint:'납작하게 휜 나무껍질 조각', note:'은신처나 바닥 장식으로 써요. 크기는 사진을 보고 어림했어요'},
  {id:'g-drift', short:'맹그로브 유목', name:'맹그로브 유목', type:'deco', model:'drift', w:30, d:12, h:8, q:'맹그로브 유목', link:'https://link.coupang.com/a/jIs0IN9tVk', img:'p/g-drift.webp', hint:'갈색 가지 모양 나무', note:'랜덤 발송이라 모양과 크기가 하나하나 달라요. 크기는 어림했어요'},
  {id:'g-pothos', pid:'9144034548', short:'스킨답서스', name:'글라스가든 세척 스킨답서스 3뿌리 수경재배 1개', type:'plant', model:'pothos', surface:true, w:22, d:16, h:14, price:5900, link:'https://link.coupang.com/a/jIs3fSb82K', img:'p/g-pothos.webp', hint:'물 위로 하트 모양 잎, 물속으로 흰 뿌리', note:'잎은 물 위로, 뿌리는 물속으로 두는 식물이에요. 높이 5~20cm'},
  {id:'g-sponge', pid:'72034381', short:'스펀지 여과기', name:'리컴 스펀지 여과기 26L IF-732', type:'sponge', model:'sponge', w:9, d:9, h:8, price:4150, link:'https://link.coupang.com/a/jIsGb05PLo', img:'p/g-sponge.webp', note:'에어펌프에 연결해 써요. 크기는 어림했어요'},
  {id:'g-bgbark', short:'나무껍질 배경', name:'3D 나무껍질 백스크린', type:'bg', model:'bgbark', w:0, d:2, h:0, q:'어항 입체 백스크린', link:'https://link.coupang.com/a/jIsX7rFodw', img:'p/g-bgbark.webp', hint:'뒷벽 전체를 덮는 어두운 나무껍질 판', note:'쿠팡에서 같은 입체 배경은 못 찾았어요. 붙이는 시트지 배경은 많아요'},
  {id:'g-goldsand', pid:'6169605232', short:'금사', name:'미미네아쿠아 황금사 1mm 3kg', type:'sand', gold:true, w:0, d:0, h:0, price:2680, link:'https://link.coupang.com/a/jIsyWPFuzk', img:'p/g-goldsand.webp', hint:'노란 황금색 모래'}
].map(p => ({...p, memo:p.note || '', ramp:p.ramp || 0, price:p.price || 0, find:!p.price && !p.pid, link:p.link || (p.pid ? 'https://www.coupang.com/vp/products/' + p.pid : 'https://www.coupang.com/np/search?q=' + encodeURIComponent(p.q)), note:[p.note, '목록 사진은 따라 한 수조 사진에서 잘라 왔어요', !p.price && '가격은 쿠팡에서 확인해 주세요'].filter(Boolean).join('. ')}));
const OLD = {'s-dock':'c-amazon-step-m', 's-hide':'c-nrc-hide-m', 's-heat':'c-peyto-heater-55', 's-slate':'c-mimine-slate'};
const PRESETS = [['1자', 30, 20, 22], ['자반', 45, 27, 30], ['2자', 60, 30, 36], ['2자 광폭', 60, 45, 45], ['3자', 90, 45, 45], ['4자', 120, 45, 45]];
// 수조 크기만 바꿔요. 바닥재와 물높이는 새 높이에 맞게 줄여요
const fitTank = (T, w, d, h) => {
  const sand = Math.min(T.sand, h / 4);
  let water = Math.min(T.water, h - 3);
  if (water <= sand) water = sand + Math.min(10, h - sand - 1);
  return {...T, w, d, h, sand, water};
};
const presetOf = T => PRESETS.find(([, w, d, h]) => T.w === w && T.d === d && T.h === h);
const defaults = () => ({tank:{w:60, d:45, h:45, sand:3, water:20, shell:6}, lib:SAMPLES.map(p => ({...p})), placed:[], next:1, sel:null, draft:{}});
const isMine = p => !!p.mine || OWNED.has(p.id) || (!p.tpl && !p.find && !p.shop && !SAMPLES.some(s => s.id === p.id) && !DECOR.some(s => s.id === p.id));
// 목록에 없으면 사진 속 물건이나 기본 상품에서 가져와 넣어요
function ensureProd(pid){
  const p = prod(pid); if (p) return p;
  const src = DECOR.find(s => s.id === pid) || SAMPLES.find(s => s.id === pid) || UPRODS.find(s => s.id === pid); if (!src) return null;
  const np = {...src}; S.lib.push(np);
  if (S.gone) S.gone = S.gone.filter(g => g !== pid);
  return np;
}

let S = null, three = null, drag = null;
const hist = [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => String(Math.round(n * 10) / 10);
const won = n => n > 0 ? Math.round(n).toLocaleString('ko-KR') + '원' : '';
const prod = pid => S.lib.find(p => p.id === pid);
const wa = () => S.tank.water - S.tank.sand;
const okLink = l => /^https?:\/\//i.test(l || '');
const STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const isCut = s => /^p\/[\w-]+\.webp$/.test(s || '');
const okImg = s => /^data:image\//.test(s || '') || isCut(s);

let PL = {cur:'p1', dark:false, list:[{id:'p1', name:'내 수조'}]}, ULOOKS = [], UPRODS = [], OWNED = new Set();
const builtIn = id => SAMPLES.some(s => s.id === id) || DECOR.some(s => s.id === id) || UPRODS.some(s => s.id === id);
const slim = lib => Array.isArray(lib) ? lib.map(p => p && builtIn(p.id) ? {id:p.id} : p) : lib;
const hydrate = p => ({...(SAMPLES.find(s => s.id === (OLD[p.id] || p.id)) || DECOR.find(s => s.id === p.id) || UPRODS.find(s => s.id === p.id) || p)});
function save(){ try { keep(keyOf(PL.cur), JSON.stringify({...S, lib:slim(S.lib), prev:S.prev ? {...S.prev, lib:slim(S.prev.lib)} : S.prev})); } catch(e) {} }
function load(id){ try { const t = localStorage.getItem(keyOf(id || PL.cur)); return t ? JSON.parse(t) : null; } catch(e) { return null; } }
function loadIdx(){
  try { const t = JSON.parse(localStorage.getItem(IDX)); if (t && Array.isArray(t.list) && t.list.length && t.list.every(p => p && typeof p.id === 'string')) return {cur:t.list.some(p => p.id === t.cur) ? t.cur : t.list[0].id, dark:!!t.dark, list:t.list.map(p => ({id:p.id, name:String(p.name || '수조').slice(0, 20)}))}; } catch(e) {}
  return {cur:'p1', dark:false, list:[{id:'p1', name:'내 수조'}]};
}
function saveIdx(){ try { keep(IDX, JSON.stringify(PL)); } catch(e) {} }
function loadLooks(){ try { const t = JSON.parse(localStorage.getItem(LOOKKEY)); return Array.isArray(t) ? t : []; } catch(e) { return []; } }
function saveLooks(){ try { keep(LOOKKEY, JSON.stringify(ULOOKS)); } catch(e) {} }
function loadProds(){ try { const t = JSON.parse(localStorage.getItem(PRODKEY)); return Array.isArray(t) ? t.filter(p => p && p.id && p.name && p.type) : []; } catch(e) { return []; } }
function saveProds(){ try { keep(PRODKEY, JSON.stringify(UPRODS)); return true; } catch(e) { return false; } }
function loadOwned(){ try { const t = JSON.parse(localStorage.getItem(OWNKEY)); return new Set(Array.isArray(t) ? t.map(String) : []); } catch(e) { return new Set(); } }
function saveOwned(){ try { keep(OWNKEY, JSON.stringify([...OWNED])); } catch(e) {} }
function push(snap){ hist.push(snap ?? JSON.stringify(S.placed)); if (hist.length > 60) hist.shift(); }

function extents(it){
  const p = prod(it.pid);
  if (!p) return {minX:0, maxX:0, minZ:0, maxZ:0};
  const ex = p.type === 'dock' ? (p.ramp || 0) * Math.cos(rampAng(it, p)) : 0;
  const r = it.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), bk = p.type === 'heater' || p.model === 'turf' ? 0.9 : 0;
  const pts = p.rampSide === 'right' ? [[-p.w/2, -p.d/2 - bk], [p.w/2 + ex, -p.d/2 - bk], [-p.w/2, p.d/2], [p.w/2 + ex, p.d/2]] : [[-p.w/2, -p.d/2 - bk], [p.w/2, -p.d/2 - bk], [-p.w/2, p.d/2 + ex], [p.w/2, p.d/2 + ex]];
  const b = {minX:Infinity, maxX:-Infinity, minZ:Infinity, maxZ:-Infinity};
  for (const [x, z] of pts) {
    const X = x * c + z * s, Z = -x * s + z * c;
    b.minX = Math.min(b.minX, X); b.maxX = Math.max(b.maxX, X);
    b.minZ = Math.min(b.minZ, Z); b.maxZ = Math.max(b.maxZ, Z);
  }
  return b;
}
const glassT = T => Math.min(Math.max(T.w / 100, 0.4), 1.2);
const vol = () => { const T = S.tank, g = glassT(T); return Math.max((T.w - 2 * g) * (T.d - 2 * g) * wa(), 0) / 1000; };
const CAB = 70;   // 받침장 높이 (cm)
const WALL = {back:{nx:0, nz:-1}, front:{nx:0, nz:1}, left:{nx:-1, nz:0}, right:{nx:1, nz:0}};
const WROT = {back:0, left:90, front:180, right:270}, WNAME = {back:'뒤쪽', left:'왼쪽', front:'앞쪽', right:'오른쪽'}, WORDER = ['back', 'left', 'front', 'right'];
let selPart = null;   // 여과기에서 고른 부분: in(흡입구) / out(샤워바) / can(본체)
