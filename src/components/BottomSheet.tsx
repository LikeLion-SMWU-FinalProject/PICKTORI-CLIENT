'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  label: string;
  onClose: () => void;
  busy?: boolean;
};

export default function BottomSheet({ children, label, onClose, busy }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      root.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
      className="max-w-app rounded-t-dialog bg-surface text-text fixed inset-x-0 top-auto bottom-0 mx-auto mb-0 max-h-[95dvh] w-full overflow-y-auto overscroll-contain backdrop:bg-[#2b221c73]"
    >
      <div className="px-5 pb-[max(34px,env(safe-area-inset-bottom))] tracking-[-0.01em]">
        <button
          type="button"
          aria-label="바텀시트 닫기"
          disabled={busy}
          onClick={onClose}
          className="flex h-14 w-full justify-center pt-4"
        >
          <span className="bg-border h-1 w-[60px] rounded-full" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
