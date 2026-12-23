'use client';

import { useState } from 'react';

// 처음엔 이미지만 보여 주고, 누르면 그 자리에서 플래너 3D를 불러와요
export function Tank3D({ id, img, alt }: { id: string; img: string; alt: string }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  return (
    <div className="stage">
      <img src={img} width={900} height={639} alt={alt} fetchPriority="high" />
      {open ? (
        <iframe
          className={ready ? 'on' : undefined}
          src={`/planner?embed=1&look=${id}`}
          title={`${alt}, 돌려 볼 수 있는 화면`}
          ref={(el) => el?.focus()}
          onLoad={() => setReady(true)}
        />
      ) : (
        <button type="button" onClick={() => setOpen(true)} aria-label="3D로 돌려 보기" />
      )}
      {!ready && (
        <span className="stage-label" role="status">
          {open ? '3D를 불러오고 있어요' : '눌러서 3D로 돌려 보기'}
        </span>
      )}
    </div>
  );
}
