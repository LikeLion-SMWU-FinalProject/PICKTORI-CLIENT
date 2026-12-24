'use client';

import { useEffect, useState } from 'react';
import { ApiError } from '@/api/client';
import { fetchRoom, managementActions, type LiveRoomData } from '@/api/roomMain';
import type { RoomSheetTarget } from '@/types/room';
import Button from '@/components/common/Button';
import RoomSheet from '../RoomSheet';
import { RoomHomeLayout, EmptyRoom } from './RoomHome';
import RoomSummary from './RoomSummary';
import CourseRow from './CourseRow';

type Props = { id: string; created: boolean; onClose: () => void; onHome: () => void };
type Sheet = Exclude<RoomSheetTarget, { kind: 'course' }>;
const labels = {
  COLLECTING: '장소를 모으고 있어요',
  PICKING: '함께 고르는 중이에요',
  FINALIZING: '결과를 정리하고 있어요',
  COMPLETED: '약속이 완성됐어요!',
};

export default function LiveRoom({ id, created, onClose, onHome }: Props) {
  const [data, setData] = useState<LiveRoomData>();
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  const [sheet, setSheet] = useState<Sheet | null>(
    created ? { kind: 'invite', created: true } : null,
  );
  function refresh() {
    setError('');
    retry((n) => n + 1);
  }
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;
    async function poll() {
      try {
        const next = await fetchRoom(id, signal);
        if (signal.aborted) return;
        setData(next);
        setError('');
        setSheet((current) =>
          current?.kind === 'invite'
            ? next.room.inviteUrl
              ? current
              : null
            : next.isHost
              ? current
              : null,
        );
      } catch (err) {
        if (signal.aborted) return;
        if (err instanceof ApiError && [401, 403, 404].includes(err.status)) {
          setData(undefined);
          setSheet(null);
          setError(
            err.status === 404 ? '약속방을 찾을 수 없어요.' : '초대 링크로 다시 입장해 주세요.',
          );
          return;
        }
        setError('약속방 정보를 불러오지 못했어요.');
      }
      if (!signal.aborted) timer = window.setTimeout(poll, 5000);
    }
    void poll();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [id, attempt]);

  if (!data)
    return (
      <main className="text-text grid min-h-dvh content-center gap-4 px-5 text-center">
        <p role="status">{error || '불러오는 중…'}</p>
        {error && (
          <>
            <Button onClick={refresh}>다시 시도하기</Button>
            <Button variant="outline" onClick={onHome}>
              홈으로
            </Button>
          </>
        )}
      </main>
    );

  const { room, initials, memberCount, isHost, status, courses } = data;
  function closeSheet() {
    if (sheet?.kind === 'invite' && sheet.created) onClose();
    setSheet(null);
    refresh();
  }
  return (
    <>
      <RoomHomeLayout
        onInvite={room.inviteUrl ? () => setSheet({ kind: 'invite' }) : undefined}
        summary={
          <RoomSummary
            room={room}
            names={initials}
            count={memberCount}
            onEdit={isHost ? (kind) => setSheet({ kind }) : undefined}
          />
        }
      >
        {error && (
          <p role="alert" className="text-small text-error">
            {error}{' '}
            <button className="underline" onClick={refresh}>
              다시 시도
            </button>
          </p>
        )}
        {!courses.length && status === 'COLLECTING' ? (
          <EmptyRoom />
        ) : (
          <section className="grid gap-3">
            <h2 aria-live="polite" className="text-body-strong">
              {labels[status]}
            </h2>
            <ul className="grid gap-2">
              {courses.map((c) => (
                <CourseRow
                  key={c.id}
                  category={c.category}
                  title={c.name}
                  caption={'장소 ' + c.placeCount + '곳'}
                  decided={status === 'COMPLETED'}
                />
              ))}
            </ul>
          </section>
        )}
      </RoomHomeLayout>
      {sheet && (
        <RoomSheet target={sheet} room={room} actions={managementActions} onClose={closeSheet} />
      )}
    </>
  );
}
