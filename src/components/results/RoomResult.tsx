'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Id, Member } from '@/types/room';
import type { SharedResult, ShareMessage } from '@/types/results';
import { categories, CategoryIcon, ResultLogo } from './ResultIcons';
import { resultDate, shareMessage } from './ShareCard';
import KakaoPlaceMap from '@/components/course/KakaoPlaceMap';
import back from '@/assets/icons/prev.svg';
import trophy from '@/assets/results/trophy.png';
import dateIcon from '@/assets/results/date.svg';
import location from '@/assets/results/location.svg';

import external from '@/assets/course/open.svg';

type Participant = {
  audience: 'participant';
  roomId: Id;
  members: Pick<Member, 'id' | 'name'>[];
  onBack: () => void;
  onPicking: () => void;
  createShareLink: (roomId: Id) => Promise<string>;
  memberCount?: number;
  sendMessage?: (message: ShareMessage) => Promise<void>;
};
type Props = { result: SharedResult } & (Participant | { audience: 'guest'; onCreate: () => void });

const colors = ['bg-primary', 'bg-sky', 'bg-accent-soft', 'bg-disabled'];
const button =
  'h-14 w-full rounded-button bg-primary text-body-strong active:bg-primary-pressed disabled:bg-disabled';

export default function RoomResult(props: Props) {
  const { result } = props;
  const participant = props.audience === 'participant';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showShare, setShowShare] = useState(false);
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const message = link ? shareMessage(result, link) : null;
  async function share(action: 'prepare' | 'copy' | 'send') {
    if (!participant || busy) return;
    setBusy(true);
    setError('');
    setCopied(false);
    try {
      const url = link || (await props.createShareLink(props.roomId));
      if (!/^https?:\/\//i.test(url)) throw new Error('Invalid share URL');
      setLink(url);
      if (action === 'prepare') {
        setShowShare(true);
        return;
      }
      if (action === 'send' && props.sendMessage)
        await props.sendMessage(shareMessage(result, url));
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      setError(
        action === 'send'
          ? '카카오톡을 열지 못했어요. 링크를 복사해 공유해 주세요.'
          : '공유 링크를 준비하거나 복사하지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="bg-background text-text flex min-h-dvh flex-col tracking-[-0.01em]">
      <header className="bg-primary-soft pt-[var(--result-top,env(safe-area-inset-top))]">
        <div className="relative grid h-[50px] place-items-center">
          {participant && (
            <button
              aria-label="뒤로 가기"
              onClick={props.onBack}
              className="absolute left-3 flex size-11 items-center"
            >
              <Image src={back} alt="" />
            </button>
          )}
          <ResultLogo />
        </div>
        <div className="relative min-h-40 px-5 pt-5 pb-5">
          <Image
            src={trophy}
            alt=""
            width={132}
            height={132}
            className="absolute top-3.5 right-2.5 w-[min(33%,132px)] object-contain"
          />
          <div className="relative w-[64%]">
            <h1 className="text-[32px] leading-10 font-extrabold break-all">{result.name}</h1>
            <div className="text-small text-text-muted mt-2 flex flex-wrap gap-x-5 gap-y-1">
              {result.date && (
                <span className="flex items-center gap-1.5">
                  <Image src={dateIcon} alt="날짜" />
                  {resultDate(result.date)}
                </span>
              )}
              {result.region && (
                <span className="flex items-center gap-1.5 break-all">
                  <Image src={location} alt="지역" />
                  {result.region}
                </span>
              )}
            </div>
            {participant && (
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
                <div className="flex -space-x-2">
                  {props.members.slice(0, 4).map((member, i) => (
                    <span
                      key={member.id}
                      className={
                        'border-background text-small-strong grid size-9 place-items-center rounded-full border-2 ' +
                        colors[i]
                      }
                    >
                      {member.name[0]}
                    </span>
                  ))}
                </div>
                <span className="text-small text-text-muted">
                  {props.memberCount ?? props.members.length}명이 함께했어요
                </span>
              </div>
            )}
          </div>
        </div>
      </header>
      <CourseSummary courses={result.courses} />
      <footer className="mt-auto px-5 pt-5 pb-[max(34px,env(safe-area-inset-bottom))] text-center">
        {participant ? (
          <>
            {showShare && message && (
              <div className="rounded-card bg-primary-soft mb-3 px-4 py-3 text-left" role="status">
                <p className="text-body-strong break-all">{message.title}</p>
                <p className="text-small text-text-muted mt-1">{message.description}</p>
              </div>
            )}
            {error && (
              <p role="alert" className="text-small text-error mb-2">
                {error}
              </p>
            )}
            {copied && (
              <p role="status" className="text-small mb-2">
                공유 링크를 복사했어요.
              </p>
            )}
            {link && error && (
              <input
                readOnly
                aria-label="약속 결과 공유 링크"
                className="rounded-input border-border text-small mb-2 w-full border px-3 py-2"
                value={link}
                onFocus={(e) => e.currentTarget.select()}
              />
            )}
            {props.sendMessage && (
              <button
                className={button}
                disabled={busy}
                onClick={() => share(showShare ? 'send' : 'prepare')}
              >
                {busy ? '공유 준비 중…' : showShare ? '카카오톡으로 보내기' : '약속 공유하기'}
              </button>
            )}
            <button
              className={
                props.sendMessage
                  ? 'rounded-button border-control-border text-body-strong mt-2 h-14 w-full border'
                  : button
              }
              disabled={busy}
              onClick={() => share('copy')}
            >
              공유 링크 복사
            </button>
            <button
              onClick={props.onPicking}
              className="text-small text-text-muted mt-2.5 underline underline-offset-2"
            >
              고르기 결과 보기
            </button>
          </>
        ) : (
          <button onClick={props.onCreate} className={button}>
            픽또리로 약속 만들기
          </button>
        )}
      </footer>
    </main>
  );
}

function CourseSummary({ courses }: { courses: SharedResult['courses'] }) {
  const [selected, setSelected] = useState<Id | null>(null);
  if (!courses.length) return <p className="p-5 text-center">확정된 장소가 없어요.</p>;
  return (
    <section className="px-5 pt-[18px]">
      <div className="rounded-card border-border overflow-hidden border">
        <KakaoPlaceMap
          places={courses.map((c) => ({ ...c.place, id: c.courseId }))}
          reference={null}
          selected={selected}
          onSelect={(id) => setSelected(selected === id ? null : id)}
          renderPin={(i) => {
            const c = courses[i];
            return (
              <>
                <Image src={categories[c.category].pin} alt="" unoptimized />
                <span className="text-caption-strong absolute inset-x-0 top-2 text-center">
                  {c.place.name[0]}
                </span>
              </>
            );
          }}
        />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <h2 className="text-h2 tracking-[-0.02em]">우리의 코스</h2>
        <span className="text-small text-text-muted">{courses.length}곳</span>
      </div>
      <ol className="divide-border mt-1 divide-y">
        {courses.map((c) => {
          const url = /^https?:\/\//i.test(c.place.mapUrl) ? c.place.mapUrl : undefined;
          return (
            <li
              key={c.courseId}
              className={selected === c.courseId ? 'bg-primary-soft' : undefined}
            >
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[68px] items-center gap-3 py-3"
              >
                <CategoryIcon category={c.category} />
                <div className="min-w-0 flex-1 break-all">
                  <h3 className="text-body-strong">{c.place.name}</h3>
                  <p className="text-caption text-text-muted mt-0.5">
                    {c.name} · {c.place.address}
                  </p>
                </div>
                {url && <Image src={external} alt="지도앱으로 보기" className="mr-0.5" />}
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
