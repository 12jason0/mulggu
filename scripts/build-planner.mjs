// 플래너 빌드: planner/src/*.js를 이름 순서대로 이어 붙여 public/planner/app.js 하나로 만들어요.
// 원래 한 파일이던 스크립트라 블록 { } 하나가 여러 파일에 걸쳐 있어요. 꼭 이어 붙여서 써야 해요.
// 공유 미리보기 이미지 주소(%SITE_URL%)는 배포 주소로 채워요.
// 소개·예시 수조 페이지가 쓰는 app/planner-data.json도 같은 코드에서 뽑아요. 상품 이름·크기·가격은 planner/src에만 적어요.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'planner');
const out = join(root, 'public', 'planner');
mkdirSync(out, { recursive: true });

// 직접 쓴 내용 (app/content.ts)
const contentJs = ts.transpileModule(readFileSync(join(root, 'app', 'content.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { maker, myTank } = await import('data:text/javascript,' + encodeURIComponent(contentJs));
for (const photo of [maker.turtlePhoto, myTank.photo]) {
  if (photo && !(photo.startsWith('/') && existsSync(join(root, 'public', photo)))) {
    console.error(`app/content.ts에 적은 사진이 없어요: ${photo} (public/img/에 넣고 '/img/파일이름.jpg'처럼 적어 주세요)`);
    process.exit(1);
  }
}

const read = (f) => readFileSync(join(src, 'src', f), 'utf8');
const parts = readdirSync(join(src, 'src')).filter((f) => f.endsWith('.js')).sort();
const head = `const MY_TANK = ${JSON.stringify(myTank.photo ? { size: myTank.size, photo: myTank.photo } : null)};\n`;
const js = head + parts.map(read).join('');
writeFileSync(join(out, 'app.js'), js);

// 화면을 안 쓰는 세 파일만 돌려서 세트를 실제로 꾸며 보고, 그때 나온 값을 적어요
const collect = `
  const looks = LOOKS.map((lk) => {
    S = defaults();
    if (lk.tank) S.tank = fitTank(S.tank, lk.tank.w, lk.tank.d, lk.tank.h);
    const r = placeLook(lk), T = S.tank;
    return {
      id: lk.id, name: lk.name, img: lk.photo ? lk.img : '/planner/' + lk.img, photo: !!lk.photo, alt: lookAlt(lk),
      size: [T.w, T.d, T.h], shell: T.shell, depth: r.depth, liters: Math.round(vol()),
      floor: T.sand ? shortName(prod(S.subst)) + ' ' + fmt(T.sand) + 'cm' : '맨바닥',
      items: r.used.map((p) => ({
        id: p.id, name: p.name, short: shortName(p), size: sizeText(p), note: p.memo ?? p.note, price: p.price, cap: p.cap || 0,
        link: p.link, label: buyLabel(p), img: '/planner/' + p.img, about: false,
      })),
    };
  });
  return { presets: PRESETS.map(([name, w, d, h]) => ({ name, w, d, h })), looks };
}`;
const pure = ['01-state.js', '02-rules.js', '09-looks.js', '11-buy-plans.js'].map(read);
// 11번은 끝에서 플래너를 켜니까 구매 목록 함수까지만 써요
pure[3] = pure[3].slice(0, pure[3].indexOf('function buyList('));
const data = new Function('window', 'location', 'document', head + pure.join('') + collect)({}, { search: '' }, {});
// 직접 산 수조와 extras는 3D 상품이 아니라서 세트 페이지 목록에만 넣어요
const listOnly = { size: '', note: '', cap: 0, link: '', label: '쿠팡에서 보기', img: '', about: false };
const my = data.looks.find((l) => l.id === 'my');
my?.items.unshift({ ...listOnly, id: 'my-tank', ...myTank.bought, label: '직접 구매', about: true });
my?.items.push(...myTank.extras.map((p, i) => ({ ...listOnly, id: `my-extra-${i}`, ...p })));
writeFileSync(join(root, 'app', 'planner-data.json'), JSON.stringify(data, null, 2) + '\n');

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = host ? `https://${host}` : 'http://localhost:3000';
const html = readFileSync(join(src, 'index.html'), 'utf8').replaceAll('%SITE_URL%', site);
writeFileSync(join(out, 'index.html'), html);

console.log(`planner: ${parts.length} files, ${(js.length / 1024).toFixed(0)} KB → public/planner/app.js, 세트 ${data.looks.length}개 (site ${site})`);
