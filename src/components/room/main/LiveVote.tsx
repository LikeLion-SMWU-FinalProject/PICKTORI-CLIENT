'use client';
import { useEffect, useState } from 'react';
import { getBallot, submitVotes } from '@/api/picking';
import CourseVote from '@/components/picking/CourseVote';
import Button from '@/components/common/Button';

export default function LiveVote({
  id,
  onBack,
  onProgress,
}: {
  id: string;
  onBack: () => void;
  onProgress: () => void;
}) {
  const [ballot, setBallot] = useState<Awaited<ReturnType<typeof getBallot>>>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getBallot(id, signal).then(
      (value) => {
        if (!signal.aborted) setBallot(value);
      },
      () => {
        if (!signal.aborted) setError(true);
      },
    );
    return () => controller.abort();
  }, [id, attempt]);
  if (!ballot?.canEdit)
    return (
      <main className="grid min-h-dvh content-center gap-4 px-5 text-center">
        <p role="status">
          {error
            ? '내 투표를 불러오지 못했어요.'
            : ballot
              ? '지금은 투표할 수 없어요.'
              : '불러오는 중…'}
        </p>
        {error && (
          <Button
            onClick={() => {
              setError(false);
              retry((n) => n + 1);
            }}
          >
            다시 시도하기
          </Button>
        )}
        <Button variant="outline" onClick={onBack}>
          약속방으로
        </Button>
      </main>
    );
  return (
    <CourseVote
      roomId={id}
      courses={ballot.courses}
      initialVotes={ballot.votes}
      onBack={onBack}
      onProgress={onProgress}
      onSubmit={async (roomId, votes) => {
        await submitVotes(roomId, votes);
      }}
    />
  );
}
