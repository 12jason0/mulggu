import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = host ? `https://${host}` : 'http://localhost:3000';
const description =
  '쿠팡에서 파는 육지·은신처·히터를 판매 페이지 크기 그대로 3D로 내 거북이 수조에 놓아 보고, 아직 없는 것만 골라 사러 가요';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: '물꾸 플래너', template: '%s · 물꾸' },
  description,
  openGraph: {
    type: 'website',
    siteName: '물꾸',
    locale: 'ko_KR',
    title: '물꾸 플래너',
    description: '사기 전에 내 수조에 실제 크기 3D로 먼저 놓아 봐요',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: '원목 받침장 위 수조에 실제 상품을 3D로 놓은 화면' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#fbfaf6',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap" />
      </head>
      <body>
        <header className="nav">
          <div className="wrap">
            <Link className="logo" href="/">
              <img src="/icon.svg" alt="" width={24} height={24} />
              물꾸
            </Link>
            <nav aria-label="메뉴">
              <Link href="/tanks">예시 수조</Link>
              <a href="/planner">플래너</a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="foot">
          <div className="wrap">
            <p>가격과 크기는 판매 페이지 기준이라 바뀔 수 있어요</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
