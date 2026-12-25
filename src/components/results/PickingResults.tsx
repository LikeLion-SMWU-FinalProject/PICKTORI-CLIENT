'use client';

import Image from 'next/image';
import back from '@/assets/icons/prev.svg';
import type { BallotResult } from '@/types/results';
import { CategoryIcon } from './ResultIcons';

function methodLabel(course: BallotResult) {
  switch (course.method) {
    case 'auto':
      return '자동 확정';
    case 'roulette':
      return '룰렛';
    case 'vote':
      return course.voterCount + '명 투표' + (course.draw?.reason === 'tie' ? ' 후 룰렛' : '');
  }
}

export function CourseResultCard({ course }: { course: BallotResult }) {
  const auto = course.method === 'auto';
  return (
    <article className="rounded-card border-border bg-surface border p-3.5">
      <header className="flex items-center gap-2">
        <CategoryIcon small category={course.category} />
        <h2 className="min-w-0 flex-1 text-[18px] leading-6 font-bold break-all">{course.name}</h2>
        <span className="text-caption text-text-muted">{methodLabel(course)}</span>
      </header>
      {auto ? (
        <div className="mt-4">
          <p className="text-small-strong break-all">
            {course.places.find((p) => p.id === course.winnerId)?.name}
          </p>
          <p className="text-caption text-text-muted mt-1">장소가 하나라 자동으로 정해졌어요.</p>
        </div>
      ) : (
        <ul className={course.method === 'roulette' ? 'mt-[22px] space-y-2.5' : 'mt-4 space-y-1'}>
          {course.places.map((place) => {
            const winner = place.id === course.winnerId;
            const draw =
              course.method === 'roulette' || course.draw?.candidateIds.includes(place.id);
            const votes = 'votes' in place ? place.votes : null;
            const width =
              course.method === 'vote' && course.voterCount > 0
                ? Math.min(100, Math.max(0, (100 * (votes ?? 0)) / course.voterCount))
                : 0;
            return (
              <li key={place.id} className={votes === null ? 'py-0.5' : 'pb-2'}>
                <div className="flex items-center justify-between gap-2">
                  <span className={'break-all ' + (winner ? 'text-small-strong' : 'text-small')}>
                    {place.name}
                  </span>
                  <span
                    className={
                      'shrink-0 ' +
                      (winner ? 'text-caption-strong' : 'text-caption text-text-muted')
                    }
                  >
                    {votes !== null && votes + '표'}
                    {votes !== null && draw && ' · '}
                    {draw && (winner ? '당첨' : '꽝')}
                  </span>
                </div>
                {votes !== null && (
                  <div className="rounded-pill bg-background mt-1 h-1.5 overflow-hidden">
                    <div
                      className={'rounded-pill h-full ' + (winner ? 'bg-primary' : 'bg-border')}
                      style={{ width: width + '%' }}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

export default function PickingResults({
  name,
  courses,
  onBack,
}: {
  name: string;
  courses: BallotResult[];
  onBack: () => void;
}) {
  return (
    <main className="bg-background text-text min-h-dvh px-5 pt-[var(--result-top,env(safe-area-inset-top))] pb-9 tracking-[-0.01em]">
      <header className="relative grid h-[50px] place-items-center">
        <button
          onClick={onBack}
          className="absolute -left-2 flex size-11 items-center"
          aria-label="뒤로 가기"
        >
          <Image src={back} alt="" />
        </button>
        <h1 className="text-h2 tracking-[-0.02em]">고르기 결과</h1>
      </header>
      <div className="mt-5 mb-3 flex items-center justify-between gap-2">
        <p className="text-body-strong break-all">{name}</p>
        <span className="text-caption text-text-muted shrink-0">{courses.length}개 코스</span>
      </div>
      <div className="grid gap-3">
        {courses.map((course) => (
          <CourseResultCard key={course.courseId} course={course} />
        ))}
      </div>
    </main>
  );
}
