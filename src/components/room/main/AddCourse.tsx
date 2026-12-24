'use client';

import { useState, type FormEvent } from 'react';
import AppHeader from '@/components/common/AppHeader';
import BottomCTA from '@/components/common/BottomCTA';
import Button from '@/components/common/Button';
import TextField from '@/components/common/TextField';
import type { RoomCourse } from '@/types/roomMain';

type Category = RoomCourse['category'];
type Props = {
  busy: boolean;
  error: string;
  onBack: () => void;
  onSubmit: (course: { name: string; category: Category }) => void;
};

const options: [Category, string][] = [
  ['food', '식당'],
  ['cafe', '카페'],
  ['play', '놀거리'],
  ['drink', '술집'],
  ['etc', '기타'],
];

/** 코스 직접 추가 */
export default function AddCourse({ busy, error, onBack, onSubmit }: Props) {
  const [category, setCategory] = useState<Category>('food');
  const [name, setName] = useState('식당');
  // 직접 수정하기 전까지는 선택한 종류의 이름을 채워 준다.
  const [edited, setEdited] = useState(false);
  const value = name.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (value && !busy) onSubmit({ name: value, category });
  }

  return (
    <main className="bg-background text-text flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <AppHeader onBack={onBack} hideLogo />
      <form onSubmit={submit} className="flex flex-1 flex-col">
        <div className="flex flex-col gap-7 px-5 pt-3">
          <div>
            <h1 className="text-h1 tracking-[-0.02em]">어떤 코스를 추가할까요?</h1>
            <p className="text-small text-text-muted mt-2">
              식당, 카페처럼 코스 이름을 적어주세요.
            </p>
          </div>
          <div className="flex flex-col gap-5">
            <fieldset>
              <legend className="text-caption-strong text-text-muted mb-1.5">
                어떤 코스인가요?
              </legend>
              <div className="flex flex-wrap gap-2">
                {options.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={category === key}
                    onClick={() => {
                      setCategory(key);
                      if (!edited) setName(label);
                    }}
                    className={`rounded-pill text-small-strong border px-4 py-2.5 ${category === key ? 'border-primary-pressed bg-primary' : 'border-border bg-surface'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            <TextField
              label="코스 이름 (수정 가능)"
              value={name}
              onChange={(next) => {
                setName(next);
                setEdited(true);
              }}
              maxLength={10}
            />
          </div>
        </div>
        <div className="bg-background sticky bottom-0 mt-auto">
          <BottomCTA notice={error || undefined}>
            <Button type="submit" disabled={!value || busy}>
              추가하기
            </Button>
          </BottomCTA>
        </div>
      </form>
    </main>
  );
}
