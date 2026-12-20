import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: '픽또리',
  description: '친구들과 함께 약속을 완성하는 서비스',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        {/* 넓은 화면에서는 가운데 최대 480px 컨테이너, 바깥은 background 색 */}
        <div className="max-w-app bg-background mx-auto min-h-dvh w-full">{children}</div>
      </body>
    </html>
  );
}
