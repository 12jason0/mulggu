// 플래너 빌드: planner/src/*.js를 이름 순서대로 이어 붙여 public/planner/app.js 하나로 만들어요.
// 원래 한 파일이던 스크립트라 블록 { } 하나가 여러 파일에 걸쳐 있어요. 꼭 이어 붙여서 써야 해요.
// 공유 미리보기 이미지 주소(%SITE_URL%)는 배포 주소로 채워요.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'planner');
const out = join(root, 'public', 'planner');
mkdirSync(out, { recursive: true });

const parts = readdirSync(join(src, 'src')).filter((f) => f.endsWith('.js')).sort();
const js = parts.map((f) => readFileSync(join(src, 'src', f), 'utf8')).join('');
writeFileSync(join(out, 'app.js'), js);

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = host ? `https://${host}` : 'http://localhost:3000';
const html = readFileSync(join(src, 'index.html'), 'utf8').replaceAll('%SITE_URL%', site);
writeFileSync(join(out, 'index.html'), html);

console.log(`planner: ${parts.length} files, ${(js.length / 1024).toFixed(0)} KB → public/planner/app.js (site ${site})`);
