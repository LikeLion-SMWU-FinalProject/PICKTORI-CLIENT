import Image from 'next/image';
import { useId, useState, type ReactNode } from 'react';
import lock from '@/assets/icons/onboarding/lock.svg';

const LENGTH = 4;

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** 하단 안내 문구 */
  hint: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
};

/** 비밀번호 4자리 입력 */
export default function PinInput({ value, onChange, hint, error, disabled }: Props) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  return (
    <div className="w-full">
      <label htmlFor={id} className="text-caption-strong text-text-muted block">
        비밀번호 {LENGTH}자리
      </label>
      <div className="relative mt-1.5 w-fit">
        <div aria-hidden className="flex gap-2">
          {Array.from({ length: LENGTH }, (_, i) => (
            <span
              key={i}
              className={`rounded-input bg-surface grid h-14 w-13 place-items-center ${
                disabled
                  ? 'border-border border opacity-50'
                  : focused && i === value.length
                    ? 'border-text border-2'
                    : error
                      ? 'border-error border'
                      : 'border-border border'
              }`}
            >
              {i < value.length && <span className="bg-text size-3 rounded-full" />}
            </span>
          ))}
        </div>
        <input
          id={id}
          value={value}
          disabled={disabled}
          inputMode="numeric"
          autoComplete="off"
          maxLength={LENGTH}
          aria-invalid={!!error}
          aria-describedby={`${id}-message`}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
          className="absolute inset-0 w-full cursor-default text-base caret-transparent opacity-0"
        />
      </div>
      <div className="mt-1 flex gap-1.5">
        <Image src={lock} alt="" className="shrink-0 self-start" />
        <p
          id={`${id}-message`}
          role={error ? 'alert' : undefined}
          className={`text-caption ${error ? 'text-error' : 'text-control-border'}`}
        >
          {error || hint}
        </p>
      </div>
    </div>
  );
}
