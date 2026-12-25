import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'maxLength'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  /** 입력창 하단 안내 문구 */
  helper?: ReactNode;
};

/** 라벨 + 글자 수 표시가 있는 입력 필드 */
export default function TextField({ label, value, onChange, maxLength, helper, ...props }: Props) {
  const id = useId();
  return (
    <div className="w-full">
      <label htmlFor={id} className="text-caption-strong text-text-muted block">
        {label}
      </label>
      <div className="rounded-input border-border bg-surface focus-within:border-text focus-within:ring-text mt-1.5 flex h-13 items-center gap-2 border px-3.75 focus-within:ring-[0.5px]">
        <input
          id={id}
          value={value}
          maxLength={maxLength}
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
          className="text-body placeholder:text-control-border min-w-0 flex-1 tracking-[-0.01em] outline-none"
          {...props}
        />
        <span aria-hidden className="text-caption text-control-border shrink-0">
          {value.length}/{maxLength}
        </span>
      </div>
      {helper && (
        <p role="status" className="text-caption text-text-muted mt-1.5">
          {helper}
        </p>
      )}
    </div>
  );
}
