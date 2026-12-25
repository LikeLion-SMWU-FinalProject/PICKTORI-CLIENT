'use client';

import { ApiError } from '@/api/client';
import Image from 'next/image';
import { useState } from 'react';
import type { Id } from '@/types/room';
import type { PickingCourse, Vote } from '@/types/picking';
import { votingCourses } from './flow';
import { PickingLayout, PickingFooter } from './PickingLayout';
import back from '@/assets/icons/prev.svg';
import check from '@/assets/picking/check.svg';

type Props = {
  roomId: Id;
  courses: PickingCourse[];
  initialVotes?: Vote[];
  onBack: () => void;
  onProgress: () => void;
  onSubmit: (roomId: Id, votes: Vote[]) => Promise<void>;
};
const tones = ['bg-primary-soft', 'bg-accent-soft', 'bg-sky'];

export default function CourseVote({
  roomId,
  courses,
  initialVotes = [],
  onBack,
  onProgress,
  onSubmit,
}: Props) {
  const ballots = votingCourses(courses);
  const [step, move] = useState(0);
  const [choices, setChoices] = useState(
    () => new Map(initialVotes.map((v) => [v.courseId, v.placeIds])),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const course = ballots[step];
  if (!course)
    return (
      <PickingLayout>
        <p role="status">투표할 코스가 없어요.</p>
        <PickingFooter onClick={onBack}>돌아가기</PickingFooter>
      </PickingLayout>
    );
  const selected = choices.get(course.id) ?? [];
  const last = step === ballots.length - 1;
  function toggle(id: Id) {
    const next = selected.includes(id) ? selected.filter((v) => v !== id) : [...selected, id];
    setChoices(new Map(choices).set(course.id, next));
    setError('');
  }
  async function advance() {
    if (busy) return;
    if (!last) return move(step + 1);
    const votes = ballots.map((c) => ({
      courseId: c.id,
      placeIds: c.places.filter((p) => choices.get(c.id)?.includes(p.id)).map((p) => p.id),
    }));
    const missing = votes.findIndex((v) => !v.placeIds.length);
    if (missing !== -1) return move(missing);
    setBusy(true);
    setError('');
    try {
      await onSubmit(roomId, votes);
      onProgress();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : '투표를 제출하지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <PickingLayout>
      <header className="flex h-[52px] items-center justify-between">
        <button
          aria-label="뒤로 가기"
          disabled={busy}
          className="flex size-11 items-center"
          onClick={() => {
            setError('');
            if (step) move(step - 1);
            else onBack();
          }}
        >
          <Image src={back} alt="" />
        </button>
        <span className="text-small-strong text-text-muted" aria-live="polite">
          {step + 1} / {ballots.length}
        </span>
      </header>
      <h1 className="text-h1 mt-3 tracking-[-0.02em] break-all">{course.name}, 어디가 좋나요?</h1>
      <p className="text-small text-text-muted mt-1.5">마음에 드는 곳을 모두 골라요.</p>
      <div className="mt-7 grid gap-3">
        {course.places.map((place, i) => {
          const active = selected.includes(place.id);
          return (
            <button
              key={place.id}
              aria-pressed={active}
              disabled={busy}
              onClick={() => toggle(place.id)}
              className={
                'rounded-card flex min-h-[76px] items-center gap-3.5 border-2 px-3.5 py-3 text-left ' +
                (active
                  ? 'border-primary-pressed bg-primary-soft'
                  : 'border-border bg-surface shadow-card')
              }
            >
              <span
                aria-hidden
                className={
                  'rounded-input text-h2 grid size-12 shrink-0 place-items-center ' +
                  tones[i % tones.length]
                }
              >
                {place.name[0]}
              </span>
              <span className="text-body-strong min-w-0 flex-1 break-all">
                {place.name}
                {place.description && (
                  <span className="text-caption text-text-muted mt-0.5 block">
                    {place.description}
                  </span>
                )}
              </span>
              <span
                className={
                  'mr-0.5 grid size-[26px] shrink-0 place-items-center rounded-full ' +
                  (active ? 'bg-text' : 'border-control-border border-[1.5px]')
                }
              >
                {active && <Image src={check} alt="" />}
              </span>
            </button>
          );
        })}
      </div>
      <PickingFooter
        disabled={busy || !course.places.some((p) => selected.includes(p.id))}
        message={error}
        onClick={advance}
      >
        {last ? '선택 완료' : '다음 코스'}
      </PickingFooter>
    </PickingLayout>
  );
}
