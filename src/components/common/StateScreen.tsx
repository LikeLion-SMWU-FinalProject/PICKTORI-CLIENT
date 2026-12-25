import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import BottomCTA from './BottomCTA';

type Props = {
  image: StaticImageData;
  title: string;
  description: string;
  action: ReactNode;
};

/** 예외 처리 */
export default function StateScreen({ image, title, description, action }: Props) {
  return (
    <main className="bg-background text-text flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center">
        <Image src={image} alt="" width={140} height={140} loading="eager" />
        <div className="flex flex-col gap-1">
          <h1 className="text-h2 tracking-[-0.02em]">{title}</h1>
          <p className="text-body text-text-muted tracking-[-0.01em] break-keep">{description}</p>
        </div>
      </div>
      <BottomCTA>{action}</BottomCTA>
    </main>
  );
}
