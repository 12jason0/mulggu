// 직접 쓰는 내용은 여기에만 적어요. 빈칸('')이면 그 부분은 화면에 안 나와요.
// 사진은 public/img/에 jpg나 webp로 넣고 '/img/파일이름.jpg'처럼 적어요. 폰 사진은 가로 1600px 정도로 줄이면 빨리 열려요.
// 이 파일은 scripts/build-planner.mjs도 읽어요. 그래서 import는 넣지 말아 주세요.

// 첫 화면 '만든 사람'. 글과 사진 중 하나만 있어도 나와요
export const maker = {
  text: '', // 줄을 바꾸면 화면에서도 줄이 바뀌어요
  turtlePhoto: '',
  turtleAlt: '', // 사진 설명. 예: 육지에 올라온 세줄머드터틀
};

// 예시 수조의 '내 수조'. photo가 비어 있으면 카드, 세트 페이지, 플래너 목록에 모두 안 나와요
export const myTank = {
  size: { w: 60, d: 45, h: 45 }, // 가로, 앞뒤, 높이 (cm)
  photo: '/img/my-tank.webp',
  text: '세줄머드터틀 한 마리가 사는 수조예요. 흰 모래 위 가운데에 돌 은신처와 이끼 통나무를 두고, 오른쪽 뒤에 베란다 육지를 걸어 램프로 비춰요.',
};
