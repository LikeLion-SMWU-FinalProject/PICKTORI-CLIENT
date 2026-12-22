'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { PickingCourse, PickingResult } from '@/types/picking';
import { drawQueue } from './flow';
import { PickingLayout } from './PickingLayout';
import left from '@/assets/picking/half-left.svg';
import right from '@/assets/picking/half-right.svg';
import hub from '@/assets/picking/hub.svg';
import pointer from '@/assets/picking/pointer.svg';
import ttory from '@/assets/picking/ttory.png';
import back from '@/assets/picking/back.svg';

type Props = { courses: PickingCourse[]; results: PickingResult[]; onResult: () => void };
type Round = ReturnType<typeof drawQueue>[number];

export default function RouletteSequence({ courses, results, onResult }: Props) {
  const [index, setIndex] = useState(0);
  const round = drawQueue(courses, results)[index];
  const finished = useRef(false);
  const callback = useRef(onResult);
  useEffect(() => {
    callback.current = onResult;
  }, [onResult]);
  function finish() {
    if (finished.current) return;
    finished.current = true;
    callback.current();
  }
  const id = round?.course.id;
  useEffect(() => {
    if (id === undefined) {
      finish();
      return;
    }
    const skip = () => finish();
    window.addEventListener('popstate', skip);
    const timer = window.setTimeout(
      () => setIndex((i) => i + 1),
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1000 : 4200,
    );
    return () => {
      window.removeEventListener('popstate', skip);
      window.clearTimeout(timer);
    };
  }, [id]);
  if (!round) return null;
  const n = round.candidates.length;
  const tie = round.reason === 'tie';
  return (
    <PickingLayout>
      <button
        aria-label="뒤로 가기 및 결과 확인"
        onClick={finish}
        className="mt-0.5 -ml-5 flex size-11 items-center overflow-hidden"
      >
        <Image src={back} alt="" className="max-w-none" />
      </button>
      <section className="mt-[50px] overflow-x-clip text-center" aria-live="polite">
        <h1 className="text-h2 tracking-[-0.02em]">
          {tie ? (n === 2 ? '두 곳' : n + '곳') + '이 같은 표를 받았어요!' : '룰렛으로 정해요!'}
        </h1>
        <p className="text-small text-text-muted mt-1">
          {round.course.name} · {tie ? '최다 득표 동률인 ' : ''}
          {n}곳만 정해요.
        </p>
        <Wheel key={round.course.id} round={round} />
        <p className="text-caption text-control-border mt-6">모두가 같은 결과를 봐요</p>
      </section>
    </PickingLayout>
  );
}

const colors = [
  'var(--color-primary)',
  'var(--color-sky)',
  'var(--color-accent-soft)',
  'var(--color-primary-soft)',
];
function Wheel({ round }: { round: Round }) {
  const { candidates, winner } = round;
  const slice = 360 / candidates.length;
  const rotation = 1440 - (winner + 0.5) * slice;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wheel = ref.current!;
    // 장소명은 판과 반대로 회전시켜 처음과 당첨 시점 모두 수평으로 읽힌다.
    const spins = [wheel, ...wheel.querySelectorAll('[data-label]')].map((element, i) =>
      element.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(' + (i ? -rotation : rotation) + 'deg)' },
        ],
        { duration: 2900, delay: 350, fill: 'both', easing: 'cubic-bezier(.18,.64,.22,1)' },
      ),
    );
    return () => spins.forEach((spin) => spin.cancel());
  }, [rotation]);
  const sectors = candidates
    .map(
      (_, i) =>
        'white ' +
        i * slice +
        'deg ' +
        (i * slice + 1) +
        'deg, ' +
        colors[i % colors.length] +
        ' ' +
        (i * slice + 1) +
        'deg ' +
        (i + 1) * slice +
        'deg',
    )
    .join(',');
  return (
    <div className="relative mx-auto mt-9 aspect-square w-full max-w-[320px]">
      <div
        ref={ref}
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{ transform: 'rotate(' + rotation + 'deg)' }}
      >
        {candidates.length === 2 ? (
          <div className="flex">
            <Image src={left} alt="" className="min-w-0" />
            <Image src={right} alt="" className="min-w-0" />
          </div>
        ) : (
          <div
            className="size-full rounded-full border-4 border-white"
            style={{ background: 'conic-gradient(' + sectors + ')' }}
          />
        )}
        {candidates.map((p, i) => {
          const angle = ((i + 0.5) * slice * Math.PI) / 180;
          const radius = candidates.length === 2 ? 26.6 : 30;
          return (
            <span
              key={p.id}
              className="text-small-strong absolute grid -translate-x-1/2 -translate-y-1/2"
              style={{
                left: 50 + radius * Math.sin(angle) + '%',
                top: 50 - radius * Math.cos(angle) + '%',
                width: candidates.length > 5 ? '20%' : '31%',
              }}
            >
              <span
                data-label
                className="truncate"
                title={p.name}
                style={{ transform: 'rotate(' + -rotation + 'deg)' }}
              >
                {p.name}
              </span>
            </span>
          );
        })}
      </div>
      <Image
        src={hub}
        alt=""
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      />
      <Image
        src={ttory}
        width={60}
        height={60}
        alt=""
        className="absolute top-1/2 left-1/2 size-[60px] -translate-x-1/2 -translate-y-[34px] object-contain"
      />
      <Image
        src={pointer}
        alt=""
        className="absolute -top-[5px] left-1/2 -translate-x-1/2 rotate-180"
      />
    </div>
  );
}
