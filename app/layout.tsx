import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = host ? `https://${host}` : 'http://localhost:3000';
const description =
  '쿠팡에서 파는 육지·은신처·히터를 판매 페이지 크기 그대로 3D로 내 거북이 수조에 놓아 보고, 아직 없는 것만 골라 사러 가요';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: '물집사 · 거북이 수조 플래너', template: '%s · 물집사' },
  description,
  openGraph: {
    type: 'website',
    siteName: '물집사',
    locale: 'ko_KR',
    title: '물집사 · 거북이 수조 플래너',
    description: '사기 전에 내 수조에 실제 크기 3D로 먼저 놓아 봐요',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: '원목 받침장 위 수조에 실제 상품을 3D로 놓은 화면' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0d14' },
  ],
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
      </head>
      <body>{children}</body>
    </html>
  );
}
