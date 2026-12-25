'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { loadKakaoShare, sendKakaoMessage } from '@/api/kakaoShare';
import { ApiError } from '@/api/client';
import { addCourse, roomActions } from '@/api/course';
import LiveCourse from '@/components/course/LiveCourse';
import AddCourse from './AddCourse';
import { getProgress, getPickingResults } from '@/api/picking';
import { useLivePicking, type PickingData } from './LivePicking';
import { fetchRoom } from '@/api/roomMain';
import type { RoomSheetTarget } from '@/types/room';
import Button from '@/components/common/Button';
import RoomSheet from '../RoomSheet';
import { RoomHomeLayout, EmptyRoom } from './RoomHome';
import RoomSummary from './RoomSummary';
import CourseRow from './CourseRow';

type Props = { id: string; created: boolean; onClose: () => void; onHome: () => void };

const labels = {
  COLLECTING: '장소를 모으고 있어요',
  PICKING: '함께 고르는 중이에요',
  FINALIZING: '결과를 정리하고 있어요',
  COMPLETED: '약속이 완성됐어요!',
};

export default function LiveRoom({ id, created, onClose, onHome }: Props) {
  const [data, setData] = useState<PickingData>();
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  const [courseId, selectCourse] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [addError, setAddError] = useState('');
  const [sheet, setSheet] = useState<RoomSheetTarget | null>(
    created ? { kind: 'invite', created: true } : null,
  );
  useEffect(() => {
    if (sheet?.kind === 'invite') void loadKakaoShare().catch(() => {});
  }, [sheet?.kind]);
  function refresh() {
    setError('');
    retry((n) => n + 1);
  }
  const picking = useLivePicking(id, data, refresh);
  const previous = useRef<PickingData['status'] | null>(null);
  const completed = useEffectEvent(picking.showResults);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;
    async function poll() {
      try {
        const next: PickingData = await fetchRoom(id, signal);
        if (next.status === 'PICKING') {
          const progress = await getProgress(id, signal);
          next.status = progress.status;
          if (progress.status === 'PICKING') next.progress = progress;
        }
        if (next.status === 'COMPLETED') next.results = await getPickingResults(id, signal);
        if (signal.aborted) return;
        if (previous.current && previous.current !== next.status) {
          setAdding(false);
          selectCourse(null);
          setSheet(null);
          if (next.results) completed(next.results);
        }
        previous.current = next.status;
        setData(next);
        setError('');
        setSheet((current) =>
          current?.kind === 'invite'
            ? next.room.inviteUrl
              ? current
              : null
            : current?.kind === 'course'
              ? next.canManageCourses && next.courses.some((c) => c.id === current.course.id)
                ? current
                : null
              : next.isHost
                ? current
                : null,
        );
        if (next.status === 'COMPLETED') return;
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
  function back() {
    selectCourse(null);
    setAdding(false);
    setAddError('');
    refresh();
  }
  if (picking.screen) return picking.screen;
  if (courseId !== null) return <LiveCourse roomId={id} courseId={courseId} onBack={back} />;
  if (adding)
    return (
      <AddCourse
        busy={busy}
        error={data.canAddCourse ? addError : '현재 코스를 추가할 수 없어요.'}
        onBack={() => {
          if (!busy) back();
        }}
        onSubmit={async (input) => {
          if (!data.canAddCourse || busy) return;
          setBusy(true);
          setAddError('');
          try {
            await addCourse(id, input);
            back();
          } catch (err) {
            setAddError(err instanceof ApiError ? err.message : '코스를 추가하지 못했어요.');
          } finally {
            setBusy(false);
          }
        }}
      />
    );
  const onAdd = data.canAddCourse ? () => setAdding(true) : undefined;
  function closeSheet() {
    if (sheet?.kind === 'invite' && sheet.created) onClose();
    setSheet(null);
    refresh();
  }
  return (
    <>
      <RoomHomeLayout
        footer={picking.footer}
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
        {picking.summary}
        {!courses.length && status === 'COLLECTING' ? (
          <EmptyRoom onAdd={onAdd} />
        ) : (
          <section className="grid gap-3">
            <h2 aria-live="polite" className="text-body-strong">
              {labels[status]}
            </h2>
            <ul className="grid gap-2">
              {courses.map((c) => {
                const result = data.results?.find((r) => r.courseId === c.id);
                const winner = result?.places.find((p) => p.id === result.winnerId);
                const method = data.progress?.courses.find(
                  (p) => p.courseId === c.id,
                )?.decisionMethod;
                return (
                  <CourseRow
                    key={c.id}
                    onOpen={() => selectCourse(c.id)}
                    onMenu={
                      data.canManageCourses
                        ? () => setSheet({ kind: 'course', course: c })
                        : undefined
                    }
                    category={c.category}
                    title={winner?.name ?? c.name}
                    caption={
                      winner
                        ? c.name + ' · 확정'
                        : method
                          ? { VOTE: '투표 중', ROULETTE: '룰렛', AUTO: '자동 확정' }[method]
                          : '장소 ' + c.placeCount + '곳'
                    }
                    decided={status === 'COMPLETED'}
                  />
                );
              })}
            </ul>
            {onAdd && (
              <button
                onClick={onAdd}
                className="rounded-card border-control-border text-body-strong text-text-muted h-[58px] border border-dashed"
              >
                + 코스 추가
              </button>
            )}
          </section>
        )}
      </RoomHomeLayout>
      {sheet && (
        <RoomSheet
          target={sheet}
          room={room}
          actions={{
            ...roomActions,
            shareKakao: (url) =>
              sendKakaoMessage({
                title: room.name + ' 약속에 초대했어요!',
                description: '픽또리에서 함께 장소를 골라요.',
                url,
                button: '약속방 들어가기',
              }),
          }}
          onClose={closeSheet}
        />
      )}
    </>
  );
}
