// 직접 쓰는 내용은 여기에만 적어요. 빈칸('')이면 그 부분은 화면에 안 나와요.
// 사진은 public/img/에 jpg나 webp로 넣고 '/img/파일이름.jpg'처럼 적어요. 폰 사진은 가로 1600px 정도로 줄이면 빨리 열려요.
// 이 파일은 scripts/build-planner.mjs도 읽어요. 그래서 import는 넣지 말아 주세요.

// 첫 화면 '만든 사람'. 글과 사진 중 하나만 있어도 나와요
export const maker = {
  text: '세줄머드터틀 한 마리를 키우는 사람이 직접 만들었어요. 예시 수조의 내 수조가 우리 집 수조예요.', // 줄을 바꾸면 화면에서도 줄이 바뀌어요
  turtlePhoto: '/img/turtle.webp',
  turtleAlt: '모래 위를 헤엄치는 세줄머드터틀', // 사진 설명. 예: 육지에 올라온 세줄머드터틀
  turtleNote: '우리 집 세줄머드터틀', // 사진 아래 손글씨 한 줄
};

// 내 수조 페이지의 '주는 먹이'. 비어 있으면 칸이 안 보여요. 합계에는 안 들어가요
// 예: { name: '먹이 이름', price: 5000, link: 'https://link.coupang.com/a/...', note: '한 줄 메모' },
export const foods: { name: string; price: number; link: string; note: string }[] = [];

// 예시 수조의 '내 수조'. photo가 비어 있으면 카드, 세트 페이지, 플래너 목록에 모두 안 나와요
export const myTank = {
  size: { w: 60, d: 45, h: 45 }, // 가로, 앞뒤, 높이 (cm)
  bought: { name: '2자 광폭 수조 60×45×45cm', short: '2자 광폭 수조', price: 130000 }, // 직접 산 수조. 어림한 가격이라 '약'을 붙여요
  // 3D에는 안 놓고 세트 페이지 상품 목록과 합계에만 넣는 상품
  extras: [{ name: '아쿠아필 자동급여기 푸드타이머', short: '자동급여기', price: 10320, link: 'https://link.coupang.com/a/jIvuSOtgyW' }],
  photo: '/img/my-tank.webp',
  text: '세줄머드터틀 한 마리가 사는 수조예요. 흰 모래 위 가운데에 돌 은신처와 이끼 통나무를 두고, 오른쪽 뒤에 베란다 육지를 걸어 램프로 비춰요.',
};
