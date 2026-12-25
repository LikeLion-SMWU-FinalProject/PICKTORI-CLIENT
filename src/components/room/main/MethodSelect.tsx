'use client';

import Image from 'next/image';
import { useState } from 'react';
import BottomCTA from '@/components/common/BottomCTA';
import Button from '@/components/common/Button';
import CategoryIcon from '@/components/common/CategoryIcon';
import back from '@/assets/icons/prev.svg';
import type { Method, RoomCourse } from '@/types/roomMain';

type Props = {
  courses: (Pick<RoomCourse, 'id' | 'name' | 'category'> & { placeCount: number })[];
  busy: boolean;
  error: string;
  onBack: () => void;
  onStart: (methods: Record<string, Method>) => void;
};
const options: [Method, string][] = [
  ['vote', '투표'],
  ['roulette', '룰렛'],
];

/** 코스별 결정 방식 선택 */
export default function MethodSelect({ courses, busy, error, onBack, onStart }: Props) {
  const [methods, setMethods] = useState<Record<string, Method>>(() =>
    Object.fromEntries(courses.filter((c) => c.placeCount > 1).map((c) => [String(c.id), 'vote'])),
  );
  return (
    <main className="bg-background text-text flex min-h-dvh flex-col tracking-[-0.01em]">
      <header className="flex h-13 items-center pl-4">
        <button
          type="button"
          aria-label="뒤로 가기"
          disabled={busy}
          onClick={onBack}
          className="flex size-11 items-center"
        >
          <Image src={back} alt="" />
        </button>
      </header>
      <div className="flex flex-col gap-6 px-5 pt-3">
        <div>
          <h1 className="text-h1">어떻게 정할까요?</h1>
          <p className="text-small text-text-muted mt-2">
            방장이 코스마다 방법을 선택하면 친구들과 함께 시작해요
          </p>
        </div>
        <ul className="grid gap-2">
          {courses.map((course) => (
            <li
              key={course.id}
              className="border-border rounded-card bg-surface flex min-h-20.5 items-center gap-3 border p-3.5"
            >
              <CategoryIcon type={course.category} />
              <div className="min-w-0 flex-1">
                <p className="text-body-strong truncate">{course.name}</p>
                <p className="text-caption text-text-muted mt-0.5">장소 {course.placeCount}곳</p>
              </div>
              <div
                role="group"
                aria-label={`${course.name} 결정 방식`}
                className="bg-disabled flex h-9 w-32 shrink-0 gap-0.5 rounded-[10px] p-0.75 text-[13px]"
              >
                {course.placeCount > 1 ? (
                  options.map(([value, label]) => {
                    const active = methods[String(course.id)] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={active}
                        disabled={busy}
                        onClick={() => setMethods({ ...methods, [String(course.id)]: value })}
                        className={`flex-1 rounded-lg ${active ? 'bg-primary font-bold' : 'font-medium'}`}
                      >
                        {label}
                      </button>
                    );
                  })
                ) : (
                  <span className="grid flex-1 place-items-center font-medium">자동 확정</span>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p className="text-text-muted text-[13px] leading-4 font-medium">
          장소가 1곳인 코스는 자동 확정돼요.
          <br />
          시작하면 코스와 장소를 수정할 수 없어요.
        </p>
      </div>
      <div className="bg-background sticky bottom-0 mt-auto">
        <BottomCTA notice={error || undefined}>
          <Button disabled={busy} onClick={() => onStart(methods)}>
            같이 고르기 시작
          </Button>
        </BottomCTA>
      </div>
    </main>
  );
}
