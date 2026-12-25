'use client';

import { useState } from 'react';
import type { RoomState } from '@/types/roomMain';
import { withSubjectParticle } from '@/utils/korean';

type Props = { state: RoomState; card: boolean; onRequest: () => Promise<string> };

/** 고르기 진행 현황 */
export default function ProgressCard({ state, card, onRequest }: Props) {
  const { members, votedIds, meId, canPick } = state;

  const voted = votedIds.includes(meId);
  const done = members.filter((m) => votedIds.includes(m.id)).length;
  const pending = members.filter((m) => !votedIds.includes(m.id));
  return (
    <VoteProgress
      card={card}
      onRequest={onRequest}
      voted={voted}
      done={done}
      total={members.length}
      pending={pending.map((m) => m.name)}
      canPick={canPick}
    />
  );
}

export function VoteProgress({
  card,
  onRequest,
  voted,
  done,
  total,
  pending,
  canPick,
}: {
  card: boolean;
  onRequest?: () => Promise<string>;
  voted: boolean;
  done: number;
  total: number;
  pending: string[];
  canPick: boolean;
}) {
  const [notice, setNotice] = useState('');
  const status = !pending.length
    ? '모두 선택을 완료했어요.'
    : !canPick
      ? '고르기가 시작된 뒤 들어왔어요'
      : !voted
        ? '나도 아직 고르지 않았어요'
        : `${withSubjectParticle(pending.join(', '))} 아직 안 골랐어요`;

  return (
    <section
      aria-label="고르기 진행 현황"
      className={`flex w-full flex-col gap-2 py-3 ${card ? 'border-border rounded-card bg-surface border px-4' : ''}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-body-strong tracking-[-0.02em]">
          {voted ? '선택을 완료했어요!' : '친구들이 고르고 있어요'}
        </h2>
        <span className="text-small text-text-muted shrink-0">
          {done}/{total}명 완료
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="h-1.5 overflow-hidden rounded bg-[#ebe3d6]"
      >
        <div
          className="bg-primary h-full rounded"
          style={{ width: `${(100 * done) / Math.max(total, 1)}%` }}
        />
      </div>
      <div className="text-text-muted flex items-center justify-between gap-2 text-[13px] leading-5">
        <p className="truncate">{status}</p>
        {onRequest && (
          <button
            type="button"
            className="shrink-0 underline"
            onClick={() => onRequest().then(setNotice, () => setNotice('요청을 보내지 못했어요.'))}
          >
            고르기 요청
          </button>
        )}
      </div>
      {notice && (
        <p role="status" className="text-caption text-text-muted text-right">
          {notice}
        </p>
      )}
    </section>
  );
}
