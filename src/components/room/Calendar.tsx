import Image from 'next/image';
import { useState } from 'react';
import prev from '@/assets/icons/prev.svg';
import next from '@/assets/icons/next.svg';

const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
const pad = (n: number) => String(n).padStart(2, '0');

export default function Calendar({
  value,
  onChange,
}: {
  value: string;
  onChange: (date: string) => void;
}) {
  const [month, setMonth] = useState(() => (value ? new Date(value + 'T00:00:00') : new Date()));
  const year = month.getFullYear();
  const index = month.getMonth();
  const offset = new Date(year, index, 1).getDay();
  const days = new Date(year, index + 1, 0).getDate();
  const move = (delta: number) => setMonth(new Date(year, index + delta, 1));
  return (
    <>
      <div className="text-body-strong mt-2 flex h-11 items-center justify-between">
        <button
          type="button"
          aria-label="이전 달"
          className="flex size-11 items-center"
          onClick={() => move(-1)}
        >
          <Image src={prev} alt="" />
        </button>
        <span aria-live="polite">
          {year}년 {index + 1}월
        </span>
        <button
          type="button"
          aria-label="다음 달"
          className="flex size-11 items-center justify-end"
          onClick={() => move(1)}
        >
          <Image className="rotate-180" src={next} alt="" />
        </button>
      </div>
      <div className="mt-1 grid grid-cols-7 text-center">
        {weekdays.map((day) => (
          <span
            key={day}
            className="text-caption-strong text-text-muted grid h-8 place-items-center"
          >
            {day}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = year + '-' + pad(index + 1) + '-' + pad(i + 1);
          return (
            <button
              type="button"
              key={date}
              aria-label={date}
              aria-pressed={value === date}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className="rounded-pill text-body aria-pressed:bg-primary hover:bg-primary-soft my-1 h-10 w-full max-w-[46px] justify-self-center aria-pressed:font-bold"
              onClick={() => onChange(date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </>
  );
}
