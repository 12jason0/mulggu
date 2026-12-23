import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { myTank } from '../../content';
import { cm, looks, total, won } from '../../tank-list';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => looks.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const l = looks.find((x) => x.id === id);
  if (!l) return {};
  const description = `${cm(l.size)} 수조에 물 ${l.depth}cm, ${l.floor}. ${l.items.map((p) => p.short).join(', ')}`;
  return { title: l.name, description, openGraph: { title: l.name, description, images: [l.img] } };
}

export default async function TankPage({ params }: Props) {
  const { id } = await params;
  const l = looks.find((x) => x.id === id);
  if (!l) notFound();
  const sum = total(l);
  return (
    <main className="wrap page set">
      <h1>{l.name}</h1>
      <figure>
        <img className="set-img" src={l.img} alt={l.alt} fetchPriority="high" />
        {!l.photo && <figcaption className="cap">3D로 그린 그림이에요. 같이 보이는 외부여과기와 히터는 아래 목록에 없어요</figcaption>}
      </figure>
      {id === 'my' && myTank.text && <p className="own">{myTank.text}</p>}

      <h2>한눈에 보기</h2>
      <dl className="facts">
        <div>
          <dt>수조 크기</dt>
          <dd>{cm(l.size)}</dd>
        </div>
        <div>
          <dt>물 깊이</dt>
          <dd>
            {l.depth}cm, 약 {l.liters}L
          </dd>
        </div>
        <div>
          <dt>바닥재</dt>
          <dd>{l.floor}</dd>
        </div>
      </dl>
      {!l.photo && (
        <p className="cap">
          플래너 기본 수조에 등껍질 {l.shell}cm 거북이로 계산했어요. 물 깊이는 바닥재 위부터 재요
        </p>
      )}

      <h2>들어간 상품</h2>
      <p className="cap">이 페이지의 상품 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
      <ul className="goods">
        {l.items.map((p) => (
          <li key={p.id}>
            <img src={p.img} alt="" width={72} height={72} loading="lazy" />
            <div>
              <h3>{p.name}</h3>
              <p>{p.size}</p>
              <p>{p.price ? won(p.price) : '가격은 쿠팡에서 확인'}</p>
              {p.cap > 0 && l.liters > p.cap && (
                <p>
                  판매 페이지 기준 {p.cap}L용인데 물은 약 {l.liters}L예요
                </p>
              )}
              {p.note && <p className="cap">{p.note}</p>}
            </div>
            <a className="buy" href={p.link} target="_blank" rel="noopener sponsored nofollow" aria-label={`${p.name} ${p.label}`}>
              {p.label}
            </a>
          </li>
        ))}
      </ul>
      {sum > 0 && (
        <p className="sum">
          <span>합계</span>
          <b>{won(sum)}</b>
        </p>
      )}
      <p className="cap">
        크기는 가로×앞뒤×높이예요. 판매 페이지 표기나 사진을 보고 어림한 값이라 사기 전에 쿠팡에서 한 번 더 확인해요
      </p>
      <a className="btn" href={`/planner?look=${l.id}`}>
        이 세트로 꾸미기
      </a>
    </main>
  );
}
