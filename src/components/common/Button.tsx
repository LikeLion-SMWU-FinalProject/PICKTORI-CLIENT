import type { ButtonHTMLAttributes } from 'react';

const variants = {
  primary: 'bg-primary active:bg-primary-pressed',
  dark: 'bg-text text-surface',
  outline: 'bg-surface border border-control-border',
  ghost: 'text-text-disabled',
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants };

export default function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`rounded-button text-body-strong disabled:bg-disabled disabled:text-text-disabled h-14 w-full px-5 tracking-[-0.01em] disabled:border-0 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
