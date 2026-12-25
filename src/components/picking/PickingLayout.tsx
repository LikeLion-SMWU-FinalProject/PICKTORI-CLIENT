import type { ReactNode } from 'react';

export function PickingLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-background text-text flex min-h-dvh flex-col px-5 pt-[var(--picking-top,env(safe-area-inset-top))] tracking-[-0.01em]">
      {children}
    </main>
  );
}

export function PickingFooter({
  children,
  onClick,
  disabled,
  message,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  message?: string;
}) {
  return (
    <footer className="bg-background sticky bottom-0 mt-auto pt-3 pb-[max(34px,env(safe-area-inset-bottom))]">
      {message && (
        <p role="status" className="text-caption text-text-muted mb-2.5 text-center">
          {message}
        </p>
      )}
      <button
        disabled={disabled}
        onClick={onClick}
        className="rounded-button bg-primary text-body-strong active:bg-primary-pressed disabled:bg-disabled disabled:text-text-disabled h-14 w-full"
      >
        {children}
      </button>
    </footer>
  );
}
