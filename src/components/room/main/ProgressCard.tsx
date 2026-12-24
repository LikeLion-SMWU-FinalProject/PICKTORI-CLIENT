'use client';

import { useState } from 'react';
import type { RoomState } from '@/types/roomMain';
import { withSubjectParticle } from '@/utils/korean';

type Props = { state: RoomState; card: boolean; onRequest: () => Promise<string> };

/** 고르기 진행 현황 */
export default function ProgressCard({ state, card, onRequest }: Props) {
  const { members, votedIds, meId, canPick } = state;
  const [notice, setNotice] = useState('');
  const voted = votedIds.includes(meId);
  const done = members.filter((m) => votedIds.includes(m.id)).length;
  const pending = members.filter((m) => !votedIds.includes(m.id));
  const status = !canPick
    ? '고르기가 시작된 뒤 들어왔어요'
    : !voted
      ? '나도 아직 고르지 않았어요'
      : `${withSubjectParticle(pending.map((m) => m.name).join(', '))} 아직 안 골랐어요`;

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
          {done}/{members.length}명 완료
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={members.length}
        aria-valuenow={done}
        className="h-1.5 overflow-hidden rounded bg-[#ebe3d6]"
      >
        <div
          className="bg-primary h-full rounded"
          style={{ width: `${(100 * done) / members.length}%` }}
        />
      </div>
      <div className="text-text-muted flex items-center justify-between gap-2 text-[13px] leading-5">
        <p className="truncate">{status}</p>
        <button
          type="button"
          className="shrink-0 underline"
          onClick={() => onRequest().then(setNotice, () => setNotice('요청을 보내지 못했어요.'))}
        >
          고르기 요청
        </button>
      </div>
      {notice && (
        <p role="status" className="text-caption text-text-muted text-right">
          {notice}
        </p>
      )}
    </section>
  );
}
