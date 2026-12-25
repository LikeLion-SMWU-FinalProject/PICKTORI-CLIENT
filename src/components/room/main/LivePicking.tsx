'use client';
import { useState } from 'react';
import { ApiError } from '@/api/client';
import { startPicking, closePicking, type PickingProgress } from '@/api/picking';
import type { LiveRoomData } from '@/api/roomMain';
import type { Method } from '@/types/roomMain';
import type { BallotResult } from '@/types/results';
import Button from '@/components/common/Button';
import BottomCTA from '@/components/common/BottomCTA';
import LiveResult from '@/components/results/LiveResult';
import PickingResults from '@/components/results/PickingResults';
import RouletteSequence from '@/components/picking/RouletteSequence';
import { useRoomView } from '@/hooks/useRoomView';
import MethodSelect from './MethodSelect';
import CloseDialog from './CloseDialog';
import LiveVote from './LiveVote';
import { VoteProgress } from './ProgressCard';

export type PickingData = LiveRoomData & { progress?: PickingProgress; results?: BallotResult[] };

export function useLivePicking(id: string, data: PickingData | undefined, refresh: () => void) {
  const { view, open, back, hold, swap } = useRoomView();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [closing, setClosing] = useState(false);
  const [rolling, setRolling] = useState(false);
  const progress = data?.progress;
  const results = data?.results;
  const { room, courses = [], canStartPicking, allSingle, isHost } = data ?? {};
  function showResults(next: BallotResult[]) {
    if (!next.some((r) => r.draw)) return;
    hold();
    setRolling(true);
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : '요청을 처리하지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setBusy(false);
      setClosing(false);
      refresh();
    }
  }
  function start(methods: Record<string, Method>) {
    if (!canStartPicking) return;
    void run(async () => {
      const response = await startPicking(id, methods);
      if (response.status === 'PICKING') swap({ kind: 'vote' });
      else if (view.kind === 'method') back();
    });
  }
  let screen;
  if (rolling && results) {
    const sequence = results.map((r) => ({
      id: r.courseId,
      name: r.name,
      places: r.places,
      category: r.category,
      icon: '',
    }));
    screen = (
      <RouletteSequence
        courses={sequence}
        results={results}
        onResult={() => {
          setRolling(false);
          if (window.history.state?.roomDepth) back();
        }}
      />
    );
  } else if (view.kind === 'result' && results) {
    screen = (
      <LiveResult
        audience="participant"
        id={id}
        onBack={back}
        onPicking={() => open({ kind: 'ballots' })}
      />
    );
  } else if (view.kind === 'ballots' && results && room) {
    screen = <PickingResults name={room.name} courses={results} onBack={back} />;
  } else if (view.kind === 'vote' && progress?.me.canSubmitVote) {
    screen = (
      <LiveVote
        id={id}
        onBack={back}
        onProgress={() => {
          back();
          refresh();
        }}
      />
    );
  } else if (view.kind === 'method' && canStartPicking && !allSingle) {
    screen = (
      <MethodSelect
        key={courses.map((c) => c.id + ':' + c.placeCount).join(',')}
        courses={courses}
        busy={busy}
        error={error}
        onBack={() => {
          setError('');
          back();
        }}
        onStart={start}
      />
    );
  }
  let footer;
  if (data?.status === 'COLLECTING' && courses.length) {
    footer = isHost ? (
      <BottomCTA
        notice={
          error ||
          (!canStartPicking
            ? '모든 코스에 장소가 한 곳 이상 필요해요.'
            : allSingle
              ? '시작하면 이 장소로 바로 확정돼요.'
              : '준비됐어요! 모든 코스를 다같이 정해요.')
        }
      >
        <Button
          disabled={busy || !canStartPicking}
          onClick={() => {
            setError('');
            if (allSingle) start({});
            else open({ kind: 'method' });
          }}
        >
          같이 고르기 시작
        </Button>
      </BottomCTA>
    ) : (
      <BottomCTA caption="방장이 시작하면 같이 고를 수 있어요." />
    );
  } else if (progress) {
    footer = (
      <BottomCTA notice={error || undefined}>
        {progress.me.canSubmitVote ? (
          <Button
            variant={progress.me.submitted ? 'outline' : 'primary'}
            disabled={busy}
            onClick={() => open({ kind: 'vote' })}
          >
            {progress.me.submitted ? '내 선택 수정하기' : '나도 고르기'}
          </Button>
        ) : (
          <p>고르기가 끝나면 결과를 볼 수 있어요.</p>
        )}
        {isHost && (
          <button
            className="text-small text-text-muted underline disabled:opacity-40"
            disabled={busy || !progress.canClose || !progress.submittedCount}
            onClick={() => setClosing(true)}
          >
            지금 마감하기
          </button>
        )}
        {closing && progress.canClose && isHost && (
          <CloseDialog
            count={progress.submittedCount}
            busy={busy}
            onCancel={() => setClosing(false)}
            onConfirm={() =>
              run(async () => {
                await closePicking(id);
              })
            }
          />
        )}
      </BottomCTA>
    );
  } else if (results) {
    footer = (
      <BottomCTA>
        <Button onClick={() => open({ kind: 'result' })}>약속 결과 보기</Button>
      </BottomCTA>
    );
  }
  const summary = progress && (
    <VoteProgress
      card={!!isHost}
      voted={progress.me.submitted}
      done={progress.submittedCount}
      total={progress.participantCount}
      pending={progress.unsubmittedNicknames}
      canPick={progress.me.canSubmitVote}
      onRequest={
        progress.canRequestVote && progress.roomUrl
          ? async () => {
              const code = progress.roomUrl.split('/').pop();
              await navigator.clipboard.writeText(
                new URL('/r/' + code, window.location.origin).href,
              );
              return '링크를 복사했어요. 친구들에게 보내주세요.';
            }
          : undefined
      }
    />
  );
  return { screen, footer, summary, showResults };
}
