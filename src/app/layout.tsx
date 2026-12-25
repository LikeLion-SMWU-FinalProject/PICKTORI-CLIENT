import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import './globals.css';

const pretendard = localFont({
  src: '../assets/fonts/PretendardVariable.woff2',
  display: 'swap',
  weight: '45 920',
  variable: '--font-pretendard',
});

export const metadata: Metadata = {
  title: '픽또리',
  description: '친구들과 함께 약속을 완성하는 서비스',
  icons: { icon: '/favicon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body>
        {/* 넓은 화면에서는 가운데 최대 480px 컨테이너, 바깥은 background 색 */}
        <div className="max-w-app bg-background mx-auto min-h-dvh w-full">{children}</div>
      </body>
    </html>
  );
}
