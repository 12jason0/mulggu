# 물집사 (가칭) · 거북이 수조 플래너

쿠팡에서 파는 육지·은신처·히터를 실제 크기 3D로 내 수조에 놓아 보고, 없는 것만 사러 가는 웹이에요.

- `/` 소개 페이지 (Next.js, `app/`)
- `/planner` 수조 플래너 (three.js 정적 페이지, `planner/` → 빌드 때 `public/planner/`로 나가요)

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 플래너 스크립트를 합친 뒤 next build
```

## Vercel에 올리기

이 폴더에서 한 줄이면 돼요. 처음이면 브라우저로 로그인 창이 열려요.

```bash
npx vercel --prod
```

물어보면 팀은 DoNa, 프로젝트 이름은 `mulzipsa`로 두면 돼요. GitHub에 올려서 Vercel에서 Import 해도 같아요 (Framework: Next.js, 설정 그대로).

## 폴더

```
app/                  소개 페이지, 아이콘, 공통 스타일
planner/index.html    플래너 화면 (공유 미리보기 주소 %SITE_URL%은 빌드 때 채워요)
planner/src/*.js      플래너 스크립트. 원래 한 파일이라 이름 순서대로 이어 붙여서 써요
public/planner/       플래너 스타일, 상품 사진(p/)
scripts/build-planner.mjs  planner/ → public/planner/app.js, index.html
```

## 쿠팡 파트너스 링크로 바꾸기

`planner/src/01-state.js`의 기본 상품 11개가 `link:CP + '...'`로 일반 상품 페이지에 걸려 있어요.
파트너스 대시보드에서 만든 링크(`https://link.coupang.com/a/...`)로 바꾸면, 플래너가 대가성 문구를 알아서 보여 줘요.

## 웹 버전에서 막아 둔 것

AI 꾸미기, 캡처로 상품 넣기, 수조 사진 읽기는 Claude 안에서만 돌던 기능이라 "곧 열려요"로 보여요.
직접 넣기, 3D 배치, 점검, 예시 따라 꾸미기, 구매 목록, 수조 여러 개는 지금 그대로 돼요. 꾸민 수조는 그 기기 브라우저에 저장돼요.
