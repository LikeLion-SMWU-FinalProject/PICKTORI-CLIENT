import Image from 'next/image';
import trophy from '@/assets/results/trophy.png';
import { ResultLogo } from './ResultIcons';
import type { SharedResult, ShareMessage } from '@/types/results';

export function resultDate(date: string | null) {
  if (!date) return '';
  const day = new Date(date + 'T00:00:00');
  return (
    day.getMonth() +
    1 +
    '/' +
    day.getDate() +
    ' (' +
    day.toLocaleDateString('ko-KR', { weekday: 'short' }) +
    ')'
  );
}

export function shareMessage(result: SharedResult, url: string): ShareMessage {
  return {
    title: result.name + ' 약속이 완성됐어요!',
    description: [resultDate(result.date), result.region, result.courses.length + '곳 확정']
      .filter(Boolean)
      .join(' · '),
    url,
    button: '약속 결과 보기',
  };
}

// 카카오톡 피드 카드 미리보기. 실제 전송은 공유 SDK 어댑터가 담당한다.
export default function ShareCard({ message }: { message: ShareMessage }) {
  return (
    <article className="rounded-input bg-surface text-text w-[260px] max-w-full overflow-hidden">
      <div className="bg-primary-soft flex h-[137px] items-center justify-between gap-2 pr-2.5 pl-3.5">
        <div>
          <ResultLogo />
          <p className="text-body-strong mt-1.5">약속이 완성됐어요!</p>
        </div>
        <Image src={trophy} alt="" width={84} height={84} className="size-[84px] object-contain" />
      </div>
      <div className="px-3.5 py-3">
        <h2 className="text-small-strong break-all">{message.title}</h2>
        <p className="text-caption text-text-muted mt-1">{message.description}</p>
      </div>
      <a
        className="border-border text-small-strong block border-t bg-[#f5f5f5] py-3 text-center"
        href={message.url}
      >
        {message.button}
      </a>
    </article>
  );
}
