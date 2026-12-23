import type { ReactNode } from 'react';
import type { Look } from './tank-list';

// 그림 위 손글씨 치수선
export function Dim({ w }: { w: number }) {
  return (
    <div className="dim hand" aria-hidden="true">
      {w}cm
      <i />
    </div>
  );
}

function Note({ warn, children }: { warn?: boolean; children: ReactNode }) {
  return (
    <p className={warn ? 'memo hand warn' : 'memo hand'}>
      <svg viewBox="0 0 48 34" width={42} height={30} aria-hidden="true">
        <path d="M45 29C28 33 13 25 9 5M2 14 9 4l10 6" />
      </svg>
      {children}
    </p>
  );
}

// 그림 옆 손글씨 메모. 숫자와 상품 이름은 모두 세트 데이터에서 읽어요
export function LookNotes({ look: l }: { look: Look }) {
  const item = l.items.find((p) => /^\d/.test(p.size));
  const over = l.items.find((p) => p.cap > 0 && l.liters > p.cap);
  return (
    <div className="memos">
      {item && (
        <Note>
          {item.short} {item.size.replaceAll('×', ' × ')}
        </Note>
      )}
      {over && (
        <Note warn>
          {over.short} {over.cap}L용인데 물은 약 {l.liters}L
        </Note>
      )}
    </div>
  );
}
