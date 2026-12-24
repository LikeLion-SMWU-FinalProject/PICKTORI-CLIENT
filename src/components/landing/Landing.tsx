'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import AppHeader from '@/components/common/AppHeader';
import BottomCTA from '@/components/common/BottomCTA';
import Button from '@/components/common/Button';
import PageDots from '@/components/common/PageDots';
import { CompareSlide, DecideSlide, ResultSlide, WorrySlide } from './slides';

const slides = [
  { title: ['고민은 짧게,', '약속은 즐겁게!'], Art: WorrySlide },
  { title: ['한 화면에 모아', '함께 비교하고'], Art: CompareSlide },
  { title: ['투표나 룰렛으로', '바로 정해요'], Art: DecideSlide },
  { title: ['친구들과 함께', '약속 완성!'], Art: ResultSlide },
];

/* 각 화면 1.2초 뒤 다음 단계로 0.7초 동안 전환, 마지막 화면은 3초 뒤 처음으로 */
const TRANSITION = 700;
const DELAY = 1200;
const LAST_DELAY = 3000;

export default function Landing() {
  const router = useRouter();
  const startX = useRef<number | null>(null);
  // prev: 나가는 중인 화면, step: 넘어가는 방향(1 다음, -1 이전)
  const [{ index, prev, step }, setPage] = useState({ index: 0, prev: -1, step: 1 });

  const move = (step: number) =>
    setPage((page) => ({
      index: (page.index + step + slides.length) % slides.length,
      prev: page.index,
      step,
    }));

  function select(next: number) {
    if (next !== index) setPage({ index: next, prev: index, step: next > index ? 1 : -1 });
  }

  function animation(i: number) {
    if (i === index) {
      if (prev < 0) return '';
      return step > 0 ? 'animate-in-right' : 'animate-in-left';
    }
    if (i !== prev) return 'invisible';
    return `motion-reduce:invisible ${step > 0 ? 'animate-out-left' : 'animate-out-right'}`;
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const delay = index === slides.length - 1 ? LAST_DELAY : DELAY;
    const timer = setTimeout(() => move(1), TRANSITION + delay);
    return () => clearTimeout(timer);
  }, [index]);

  // 좌우로 밀면 이전·다음, 탭하면 다음
  function onPointerUp(event: PointerEvent) {
    if (startX.current === null) return;
    const dx = event.clientX - startX.current;
    startX.current = null;
    move(dx > 40 ? -1 : 1);
  }

  return (
    <main className="bg-background text-text flex h-dvh flex-col overflow-hidden pt-[env(safe-area-inset-top)]">
      <AppHeader />
      <div
        onPointerDown={(event) => (startX.current = event.clientX)}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (startX.current = null)}
        className="relative min-h-0 flex-1 cursor-pointer touch-pan-y overflow-hidden select-none"
      >
        {slides.map(({ title, Art }, i) => (
          <div
            key={title[0]}
            className={`absolute inset-0 motion-reduce:animate-none ${animation(i)}`}
          >
            <section
              aria-label={`소개 ${i + 1} / ${slides.length}`}
              inert={i !== index}
              className="flex h-full flex-col"
            >
              <h2 className="text-display shrink-0 px-5 pt-7 tracking-[-0.03em]">
                {title[0]}
                <br />
                {title[1]}
              </h2>
              <Art />
            </section>
          </div>
        ))}
      </div>
      <PageDots count={slides.length} index={index} onSelect={select} />
      <BottomCTA caption="가입 없이 바로 시작해요">
        <Button onClick={() => router.push('/rooms/new')}>약속방 만들기</Button>
      </BottomCTA>
    </main>
  );
}
