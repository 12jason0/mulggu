import Link from 'next/link';
import { maker } from './content';
import { Dim, LookNotes } from './notes';
import data from './planner-data.json';
import { Tank3D } from './tank-3d';
import { TankList, cm, looks } from './tank-list';

const gold = looks.find((l) => l.id === 'gold')!;
const soon = ['캡처로 상품 넣기', 'AI 꾸미기', '사진 보고 따라 꾸미기', '집사 커뮤니티'];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>
              이거 <mark>우리 수조에</mark>
              <br />
              들어갈까?
            </h1>
            <p className="lead">60cm 수조에 23cm 은신처면 옆에 35.8cm 남아요</p>
            <p className="label" id="sizes">
              내 수조 크기 (가로×앞뒤×높이 cm)
            </p>
            <ul className="sizes" aria-labelledby="sizes">
              {data.presets.map((p) => (
                <li key={p.name}>
                  <a href={`/planner?tank=${p.w}x${p.d}x${p.h}`}>
                    <b>{p.name}</b> {p.w}×{p.d}×{p.h}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Dim w={gold.size[0]} />
            <div className="photo taped">
              <Tank3D id={gold.id} img={gold.img} alt={gold.alt} />
              <p className="cap">
                {gold.name}, {cm(gold.size)}
              </p>
            </div>
            <LookNotes look={gold} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>예시 수조</h2>
          <TankList heading="h3" skip={gold.id} />
          <Link className="more" href="/tanks">
            예시 수조 전체 보기
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="wrap maker">
          {(maker.text || maker.turtlePhoto) && (
            <div>
              <h2>만든 사람</h2>
              {maker.turtlePhoto && (
                <figure className="photo taped">
                  <img src={maker.turtlePhoto} alt={maker.turtleAlt} loading="lazy" />
                  {maker.turtleNote && <figcaption className="hand">{maker.turtleNote}</figcaption>}
                </figure>
              )}
              {maker.text && <p>{maker.text}</p>}
            </div>
          )}
          <div>
            <h2 className="hand">곧 열려요</h2>
            <ul className="postits">
              {soon.map((t) => (
                <li key={t} className="hand">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
