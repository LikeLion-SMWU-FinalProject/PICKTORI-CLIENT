'use client';

import Image from 'next/image';
import { useState, type MouseEvent } from 'react';
import link from '@/assets/icons/link.svg';
import inviteImage from '@/assets/images/invite.png';
import Button from '../../common/Button';
import SheetIntro from './SheetIntro';

async function copyText(text: string, container: HTMLElement) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const area = document.createElement('textarea');
  area.value = text;
  area.readOnly = true;
  area.className = 'sr-only';
  container.append(area);
  area.select();
  area.setSelectionRange(0, text.length);
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('copy failed');
}

type Props = {
  title: string;
  url: string | null;
  capacity: number;
  shareKakao?: (url: string) => Promise<void>;
};

/** [바텀시트] 초대 링크 공유 · 복사 */
export default function InviteShare({ title, url, capacity, shareKakao }: Props) {
  const [copied, setCopied] = useState('');
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState('');
  const isCopied = !!url && copied === url;

  async function share() {
    if (!url || !shareKakao) {
      setError('카카오톡 공유 준비 중...');
      return;
    }
    setSharing(true);
    setError('');
    try {
      await shareKakao(url);
    } catch {
      setError('카카오톡을 열지 못했어요. 다시 시도하거나 링크를 복사해 주세요.');
    } finally {
      setSharing(false);
    }
  }

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    if (!url) return;
    setError('');
    try {
      await copyText(url, event.currentTarget.parentElement!);
      setCopied(url);
    } catch {
      setError('링크를 복사하지 못했어요.');
    }
  }

  return (
    <>
      <SheetIntro
        image={inviteImage}
        title={title}
        subtitle={`친구에게 링크를 보내 초대해요 · 최대 ${capacity}명`}
      />
      <div className="rounded-input bg-background text-body mt-7 flex h-13 items-center gap-2.5 px-4">
        <Image src={link} alt="" />
        <span className="truncate select-all">
          {url ? url.replace(/^https?:\/\//, '') : '초대 링크를 불러오지 못했어요.'}
        </span>
      </div>
      <Button className="mt-7" disabled={sharing || !url} onClick={share}>
        카카오톡으로 보내기
      </Button>
      <Button
        variant="outline"
        className="mt-2.5"
        aria-live="polite"
        disabled={!url || isCopied}
        onClick={copy}
      >
        {isCopied ? '링크가 복사 되었어요' : '링크 복사'}
      </Button>
      {error && (
        <p role="alert" className="text-small text-error mt-2">
          {error}
        </p>
      )}
    </>
  );
}
