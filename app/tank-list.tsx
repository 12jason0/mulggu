import Link from 'next/link';
import data from './planner-data.json';

export const looks = data.looks;
export type Look = (typeof looks)[number];

export const cm = (size: number[]) => `${size.join('×')}cm`;
export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
// 가격을 다 아는 세트만 합계가 있어요
export const total = (l: Look) => (l.items.every((p) => p.price > 0) ? l.items.reduce((sum, p) => sum + p.price, 0) : 0);
// 어림한 가격이 하나라도 있으면 '약'을 붙여요
export const totalText = (l: Look) => `${l.items.some((p) => p.about) ? '약 ' : ''}${won(total(l))}`;

export function TankList({ heading: H, skip }: { heading: 'h2' | 'h3'; skip?: string }) {
  return (
    <ul className="tanks">
      {looks.filter((l) => l.id !== skip).map((l) => (
        <li key={l.id}>
          <Link className="tank photo" href={`/tanks/${l.id}`}>
            <img src={l.img} alt={l.alt} loading="lazy" />
            <div>
              <H className="hand">{l.name}</H>
              <p>
                {cm(l.size)}, 물 {l.depth}cm, {l.floor}
              </p>
              <p>{l.items.map((p) => p.short).join(', ')}</p>
              {total(l) > 0 && <p>합계 {totalText(l)}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
