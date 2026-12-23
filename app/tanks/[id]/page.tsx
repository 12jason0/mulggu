import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { foods, myTank } from '../../content';
import { Dim, LookNotes } from '../../notes';
import { cm, looks, total, totalText, won } from '../../tank-list';

// 플래너용 메모에서 사진·검색 얘기가 있으면 크기 근거 문장만 남겨요
const sizeNote = (note: string) =>
  /사진 속|못 찾았어요|찾아 주세요/.test(note)
    ? note
        .split('. ')
        .filter((s) => !/사진 속|못 찾았어요|찾아 주세요/.test(s) && /크기|어림/.test(s))
        .join('. ')
    : note;
// g- 상품 사진은 수조 사진에서 잘라 와 흐려요
const hasPhoto = (p: { id: string; img: string }) => !!p.img && !p.id.startsWith('g-');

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
  return (
    <main className="wrap page set">
      <h1>{l.name}</h1>
      <Dim w={l.size[0]} />
      <figure className="photo taped">
        <img className="set-img" src={l.img} alt={l.alt} fetchPriority="high" />
        {!l.photo && <figcaption className="cap">3D로 그린 그림이에요</figcaption>}
      </figure>
      <LookNotes look={l} />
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
      <div className="receipt">
        <div>
          <ul className="goods">
            {l.items.map((p) => (
              <li key={p.id} className={hasPhoto(p) ? undefined : 'nopic'}>
                {hasPhoto(p) && <img src={p.img} alt="" width={72} height={72} loading="lazy" />}
                <div>
                  <h3>{p.name}</h3>
                  {p.size && <p>{p.size}</p>}
                  {p.cap > 0 && l.liters > p.cap && (
                    <p>
                      판매 페이지 기준 {p.cap}L용인데 물은 약 {l.liters}L예요
                    </p>
                  )}
                  {sizeNote(p.note) && <p className="cap">{sizeNote(p.note)}</p>}
                </div>
                <div className="pay">
                  <p>{p.price ? `${p.about ? '약 ' : ''}${won(p.price)}` : '가격은 쿠팡에서 확인'}</p>
                  {p.link ? (
                    <a className="buy" href={p.link} target="_blank" rel="noopener sponsored nofollow" aria-label={`${p.name} ${p.label}`}>
                      {p.label}
                    </a>
                  ) : (
                    <span className="own-buy">{p.label}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {total(l) > 0 && (
            <p className="sum">
              <span>합계</span>
              <b>{totalText(l)}</b>
            </p>
          )}
        </div>
      </div>
      <p className="cap">
        크기는 가로×앞뒤×높이예요. 판매 페이지 표기나 사진을 보고 어림한 값이라 사기 전에 쿠팡에서 한 번 더 확인해요
      </p>
      {id === 'my' && foods.length > 0 && (
        <>
          <h2>주는 먹이</h2>
          <div className="receipt">
            <div>
              <ul className="goods">
                {foods.map((f) => (
                  <li key={f.name} className="nopic">
                    <div>
                      <h3>{f.name}</h3>
                      {f.note && <p className="cap">{f.note}</p>}
                    </div>
                    <div className="pay">
                      {f.price > 0 && <p>{won(f.price)}</p>}
                      {f.link && (
                        <a className="buy" href={f.link} target="_blank" rel="noopener sponsored nofollow" aria-label={`${f.name} 쿠팡에서 보기`}>
                          쿠팡에서 보기
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
      <a className="btn" href={`/planner?look=${l.id}`}>
        이 세트로 꾸미기
      </a>
    </main>
  );
}
