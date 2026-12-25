import Image from 'next/image';
import back from '@/assets/icons/prev.svg';
import members from '@/assets/icons/members.svg';
import Logo from './Logo';

type Props = {
  /** 뒤로 */
  onBack?: () => void;
  /** 로고 */
  title?: string;
  /** 친구 초대 */
  onInvite?: () => void;
  /** 뒤로 가기만 */
  hideLogo?: boolean;
};

export default function AppHeader({ onBack, title, onInvite, hideLogo }: Props) {
  return (
    <header className="relative flex h-12.5 w-full shrink-0 items-center justify-between px-5">
      {onBack && (
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={onBack}
          className="-ml-2 flex size-11 items-center"
        >
          <Image src={back} alt="" width={24} height={24} />
        </button>
      )}

      {title ? (
        <h1 className="text-h2 absolute inset-x-13 truncate text-center tracking-[-0.02em]">
          {title}
        </h1>
      ) : hideLogo ? null : (
        <div className={onBack ? 'absolute left-1/2 -translate-x-1/2' : ''}>
          <Logo />
        </div>
      )}

      {onInvite && (
        <button
          type="button"
          onClick={onInvite}
          className="text-small-strong text-text-muted ml-auto flex h-11 items-center gap-1.5 px-1 tracking-[-0.01em]"
        >
          <Image src={members} alt="" width={20} height={20} />
          친구 초대
        </button>
      )}
    </header>
  );
}
