'use client';

import { useState } from 'react';
import Button from '../../common/Button';
import TextField from '../../common/TextField';

type Props = {
  initial: string;
  hint: string;
  submitLabel: string;
  busy?: boolean;
  onSubmit: (region: string) => void;
};

/** [바텀시트] 지역 입력 */
export default function RegionStep({ initial, hint, submitLabel, busy, onSubmit }: Props) {
  const [text, setText] = useState(initial);
  const value = text.trim();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (value) onSubmit(value);
      }}
    >
      <h2 className="text-h2 tracking-[-0.02em]">어디에서 만나요?</h2>
      <p className="text-small text-text-muted mt-1">{hint}</p>
      <div className="mt-5">
        <TextField label="지역" value={text} onChange={setText} maxLength={20} disabled={busy} />
      </div>
      <Button type="submit" className="mt-6" disabled={busy || !value}>
        {submitLabel}
      </Button>
    </form>
  );
}
