'use client';

import { useEffect, useRef } from 'react';
import Button from '@/components/common/Button';

type Props = { count: number; busy: boolean; onConfirm: () => void; onCancel: () => void };

/** 조기 마감 확인 모달 */
export default function CloseDialog({ count, busy, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="close-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="bg-surface text-text m-auto w-[min(342px,calc(100%-60px))] rounded-[20px] px-5 pt-6 pb-5 text-center backdrop:bg-[#2b221c73]"
    >
      <h2 id="close-dialog-title" className="text-h2">
        지금 마감할까요?
      </h2>
      <p className="text-small text-text-muted mt-2">
        지금까지 고른 {count}명의 선택으로 결과를 정해요.
      </p>
      <div className="mt-3 grid gap-1.5">
        <Button className="h-13!" disabled={busy} onClick={onConfirm}>
          마감하기
        </Button>
        <Button variant="outline" className="h-13!" disabled={busy} onClick={onCancel}>
          더 기다리기
        </Button>
      </div>
    </dialog>
  );
}
