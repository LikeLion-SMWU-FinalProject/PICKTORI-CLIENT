import type { ReactNode } from 'react';

type Props = {
  /** 버튼 위 안내 문구 */
  notice?: ReactNode;
  /** 버튼 아래 보조 문구 */
  caption?: ReactNode;
  /** Button, TextLink 등 */
  children?: ReactNode;
};

/** 하단 고정 버튼 영역 */
export default function BottomCTA({ notice, caption, children }: Props) {
  return (
    <div className="to-background flex w-full flex-col items-center gap-2.5 bg-linear-to-b from-transparent to-25% px-5 pt-3 pb-[max(34px,env(safe-area-inset-bottom))]">
      {notice && <p className="text-text-muted text-center text-[13px] leading-[18px]">{notice}</p>}
      {children}
      {caption && <p className="text-caption text-text-muted mt-0.5 text-center">{caption}</p>}
    </div>
  );
}
