'use client';

import { useState } from 'react';
import Button from '../../common/Button';
import Calendar from '../Calendar';

type Props = { initial: string; busy?: boolean; onSubmit: (date: string) => void };

/** [바텀시트] 날짜 선택 */
export default function DateStep({ initial, busy, onSubmit }: Props) {
  const [date, setDate] = useState(initial);
  const [, month, day] = date.split('-');
  return (
    <>
      <h2 className="text-h2 tracking-[-0.02em]">언제 만나요?</h2>
      <p className="text-small text-text-muted mt-1">정해진 날짜가 있다면 선택해 주세요.</p>
      <Calendar value={date} onChange={setDate} />
      <Button className="mt-5" disabled={!date || busy} onClick={() => onSubmit(date)}>
        {date ? `${Number(month)}월 ${Number(day)}일 선택` : '날짜 선택'}
      </Button>
    </>
  );
}
