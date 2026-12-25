import type { ButtonHTMLAttributes } from 'react';

export default function TextLink({
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`text-small text-text-muted tracking-[-0.01em] underline ${className}`}
      {...props}
    />
  );
}
