const STEPS = [
  {
    title: '내 수조 크기 넣기',
    text: '자 단위 버튼을 누르거나 가로·앞뒤·높이를 cm로 적어요. 바닥재 두께와 물높이, 거북이 등껍질 길이도 같이 넣어요',
  },
  {
    title: '상품 놓고 점검 받기',
    text: '끌어서 자리를 잡으면 점검 목록이 바로 알려 줘요. 계단 끝이 물에 닿는지, 램프와 육지 사이가 몇 cm인지, 히터가 물 양에 맞는지까지 봐요',
  },
  {
    title: '없는 것만 사러 가기',
    text: '구매 목록에 아직 없는 물건과 합계가 나와요. 판매 페이지로 바로 가고, 산 물건은 내 물건으로 옮겨 둬요',
  },
];

const LOOKS = [
  {
    src: '/planner/p/look-gold-3d.webp',
    name: '황금 모래 + 다리 육지',
    text: '모래 5cm에 나사 다리 육지, 선인장·고사리 조화, 코르크',
    alt: '황금색 모래 위에 나사 다리 육지와 선인장, 고사리 조화를 놓은 수조 3D 예시',
  },
  {
    src: '/planner/p/look-dark-3d.webp',
    name: '나무껍질 배경 + 물속 선반',
    text: '나무껍질 백스크린에 물속 선반, 유목, 스킨답서스',
    alt: '나무껍질 배경 앞 물속에 선반과 유목을 놓은 수조 3D 예시',
  },
];

const SOON = [
  { title: '캡처로 상품 넣기', text: '쿠팡 상품 화면을 캡처해 올리면 AI가 이름·가격·크기를 읽어 3D로 만들어요' },
  { title: 'AI 꾸미기', text: '거북이 종류·무게와 요즘 모습을 보고 내 물건부터 다시 놓아 줘요' },
  { title: '사진으로 따라 꾸미기', text: '인스타에서 본 수조 사진을 올리면 사진 속 물건과 자리를 읽어 예시로 만들어요' },
  { title: '집사 커뮤니티', text: '등업 없이 바로 묻고, 내 3D 수조를 붙여서 보여 줄 수 있어요' },
];

export default function Home() {
  return (
    <>
      <header className="nav">
        <div className="wrap">
          <a className="logo" href="/">
            <img src="/icon.svg" alt="" width={24} height={24} />
            물집사
          </a>
          <a className="btn btn-sm" href="/planner">
            플래너 열기
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="wrap">
            <div>
              <p className="eyebrow">거북이 수조 플래너</p>
              <h1>
                사기 전에
                <br />
                내 수조에
                <br />
                먼저 놓아 봐요
              </h1>
              <p className="lead">
                쿠팡에서 파는 육지·은신처·히터를 판매 페이지 크기 그대로 3D로 놓아 봐요. 육지가 물 위로 얼마나 나오는지, 거북이가 지나갈
                틈이 있는지 보고 아직 없는 것만 사러 가요
              </p>
              <div className="actions">
                <a className="btn" href="/planner">
                  수조 꾸미기 시작
                </a>
                <span className="hint">가입 없이 바로 써요</span>
              </div>
            </div>
            <div className="visual">
              <figure className="shot">
                <img
                  src="/img/hero-tank.webp"
                  width={1080}
                  height={900}
                  alt="원목 받침장 위 60cm 수조에 이끼 통나무, 돌 은신처, 히터, 베란다 육지, 집게 램프를 실제 크기로 놓은 3D 화면"
                  fetchPriority="high"
                />
                <span className="pin" style={{ left: '35%', top: '61%' }}>
                  <span>
                    돌 은신처<b>23 × 12.5 × 7.5cm</b>
                  </span>
                </span>
              </figure>
              <ul className="checks" aria-label="플래너 점검 예시">
                <li>베란다 육지: 계단 끝이 수면 아래 1cm라 물에서 바로 올라올 수 있어요</li>
                <li className="warn">히터: 물 양이 약 44L인데 판매 페이지 기준 30L 이하용이에요</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap steps">
            <div>
              <h2>이렇게 써요</h2>
              <p className="sub">
                수조 크기만 알면 시작할 수 있어요. 꾸민 수조는 이 기기에 저장되고, 수조를 여러 개 만들어 비교할 수도 있어요
              </p>
            </div>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <span className="num">{i + 1}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <h2>예시 수조 따라 꾸미기</h2>
            <p className="sub">
              예시를 고르면 내 수조 크기에 맞춰 그대로 꾸며요. 내 여과기·히터·램프는 그대로 쓰고, 없는 물건은 쿠팡에서 찾을 수 있게 이어
              줘요
            </p>
            <div className="looks">
              {LOOKS.map((l) => (
                <figure className="look" key={l.name}>
                  <img src={l.src} width={900} height={639} alt={l.alt} loading="lazy" />
                  <figcaption>
                    <b>{l.name}</b>
                    <span>{l.text}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <a className="more" href="/planner">
              플래너에서 따라 꾸미기
            </a>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <h2>곧 열려요</h2>
            <ul className="soon">
              {SOON.map((s) => (
                <li key={s.title}>
                  <b>{s.title}</b>
                  <span>{s.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="cta">
          <div className="wrap">
            <div className="cta-box">
              <div>
                <h2>내 수조부터 재 볼까요</h2>
                <p>가로·앞뒤·높이 세 숫자면 돼요</p>
              </div>
              <a className="btn" href="/planner">
                수조 꾸미기 시작
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <p>
            <b>물집사</b> (가칭) · 거북이 수조 플래너
          </p>
          <p>가격과 크기는 판매 페이지 기준이라 바뀔 수 있어요. 아파 보이면 파충류를 보는 동물병원에 물어봐요</p>
          <p>상품 링크가 쿠팡 파트너스 링크인 경우, 쿠팡 파트너스 활동의 일환으로 이에 따른 일정액의 수수료를 제공받을 수 있어요</p>
        </div>
      </footer>
    </>
  );
}
