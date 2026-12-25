'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import cry from '@/assets/images/ttory/ttory_cry1.png';
import Button from '@/components/common/Button';
import StateScreen from '@/components/common/StateScreen';
import CourseDetail from '@/components/course/CourseDetail';
import CourseVote from '@/components/picking/CourseVote';
import { startMode } from '@/components/picking/flow';
import RouletteSequence from '@/components/picking/RouletteSequence';
import PickingResults from '@/components/results/PickingResults';
import RoomResult from '@/components/results/RoomResult';
import RoomSheet from '@/components/room/RoomSheet';
import type { RoomSheetTarget } from '@/types/room';
import type { Method, RoomMainActions, RoomState } from '@/types/roomMain';
import AddCourse from './AddCourse';
import CloseDialog from './CloseDialog';
import MethodSelect from './MethodSelect';
import RoomHome from './RoomHome';
import { useRoomView } from '@/hooks/useRoomView';

type Props = {
  roomId: string;
  actions: RoomMainActions;
  /** 방을 만든 직후에는 초대 시트를 띄운 채로 시작한다. */
  created?: boolean;
  onCreatedClose: () => void;
  onCreateRoom: () => void;
};
type Load = 'loading' | 'missing' | 'offline' | RoomState;

const POLL_MS = 5000;
const REVEAL_MS = 2500;

export default function RoomMain(props: Props) {
  const { roomId, actions, created, onCreatedClose, onCreateRoom } = props;
  const [load, setLoad] = useState<Load>('loading');
  const { view: requested, open, swap, back, home, hold } = useRoomView();
  const [sheet, setSheet] = useState<RoomSheetTarget | null>(
    created ? { kind: 'invite', created: true } : null,
  );
  /** 화면을 보는 중에 완성된 경우에만 일부 결과 → 룰렛 순서로 보여준다. */
  const [reveal, setReveal] = useState<'partial' | 'roulette' | null>(null);
  const [closing, setClosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const phase = useRef<RoomState['phase'] | null>(null);

  const refresh = useCallback(async () => {
    const next = await actions.getRoom(roomId);
    if (!next) return setLoad('missing');
    const finished = next.phase === 'completed' && phase.current && phase.current !== 'completed';
    phase.current = next.phase;

    if (finished) await home();
    if (finished && next.results.some((r) => r.draw)) {
      const voted = next.results.some((r) => r.method === 'vote');
      setReveal(voted ? 'partial' : 'roulette');
    }
    if (finished) {
      setSheet(null);
      setClosing(false);
    }
    setLoad(next);
  }, [actions, roomId, home]);

  const retry = useCallback(() => {
    refresh().catch(() => setLoad('offline'));
  }, [refresh]);

  useEffect(() => {
    const timer = window.setTimeout(retry);
    return () => window.clearTimeout(timer);
  }, [retry]);

  // 다른 참여자의 선택과 방장의 시작을 주기적으로 확인한다.
  const polling = typeof load === 'object' && load.phase !== 'completed';
  useEffect(() => {
    if (!polling) return;
    const timer = window.setInterval(() => void refresh().catch(() => {}), POLL_MS);
    return () => window.clearInterval(timer);
  }, [polling, refresh]);

  useEffect(() => {
    if (reveal !== 'partial') return;
    const timer = window.setTimeout(() => setReveal('roulette'), REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [reveal]);

  useEffect(() => {
    if (reveal === 'roulette') hold();
  }, [reveal, hold]);

  if (load === 'loading') {
    return (
      <main role="status" className="text-small text-text-muted grid min-h-dvh place-items-center">
        불러오는 중…
      </main>
    );
  }
  if (load === 'offline' || load === 'missing') {
    const offline = load === 'offline';
    return (
      <StateScreen
        image={cry}
        title={offline ? '연결이 잠시 끊겼어요' : '약속방을 찾을 수 없어요'}
        description={
          offline ? '인터넷 연결을 확인하고 다시 시도해 주세요.' : '정확한 링크인지 확인해 주세요'
        }
        action={
          <Button onClick={offline ? retry : onCreateRoom}>
            {offline ? '다시 시도하기' : '새 약속방 만들기'}
          </Button>
        }
      />
    );
  }

  const state = load;
  const { room, courses } = state;
  // 방 상태가 바뀌어 더는 볼 수 없는 화면의 주소는 방 홈으로 보여준다.
  const allowed = {
    home: true,
    course: true,
    add: state.phase === 'collecting',
    method: state.phase === 'collecting',
    vote: state.phase === 'picking' && state.canPick,
    result: state.phase === 'completed',
    ballots: state.phase === 'completed',
  }[requested.kind];
  const view = allowed ? requested : ({ kind: 'home' } as const);

  async function run(task: () => Promise<void>) {
    if (busy) return false;
    setBusy(true);
    setError('');
    try {
      await task();
      await refresh();
      return true;
    } catch {
      setError('요청을 완료하지 못했어요. 다시 시도해 주세요.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function start(methods: Record<string, Method>) {
    const ok = await run(() => actions.start(room.id, methods));
    // 방장도 투표할 코스가 있으면 바로 고르기 화면으로 이동한다.
    if (!ok) return;
    if (!Object.values(methods).includes('vote')) return void home();
    if (view.kind === 'method') swap({ kind: 'vote' });
    else open({ kind: 'vote' });
  }

  async function request() {
    if (!room.inviteUrl) throw new Error('no invite url');
    if (actions.shareKakao) {
      await actions.shareKakao(room.inviteUrl);
      return '';
    }
    await navigator.clipboard.writeText(room.inviteUrl);
    return '링크를 복사했어요. 친구들에게 보내주세요.';
  }

  const pickingCourses = courses.map((c) => ({
    ...c,
    icon: '',
    places: c.places.map((p) => ({ id: p.id, name: p.name, description: p.recommendation })),
  }));

  if (reveal === 'roulette') {
    return (
      <RouletteSequence
        courses={pickingCourses}
        results={state.results}
        onResult={() => {
          setReveal(null);
          back();
        }}
      />
    );
  }

  if (view.kind === 'add') {
    return (
      <AddCourse
        busy={busy}
        error={error}
        onBack={back}
        onSubmit={(course) =>
          void run(() => actions.addCourse(room.id, course)).then((ok) => {
            if (ok) back();
          })
        }
      />
    );
  }

  if (view.kind === 'method') {
    return (
      <MethodSelect
        courses={courses.map((c) => ({ ...c, placeCount: c.places.length }))}
        busy={busy}
        error={error}
        onBack={back}
        onStart={start}
      />
    );
  }

  if (view.kind === 'vote') {
    return (
      <CourseVote
        roomId={room.id}
        courses={pickingCourses}
        initialVotes={state.myVotes}
        onBack={back}
        onProgress={() => void home()}
        onSubmit={async (id, votes) => {
          await actions.vote(id, votes);
          await refresh();
        }}
      />
    );
  }

  if (view.kind === 'course') {
    const course = courses.find((c) => String(c.id) === view.id);
    if (course) {
      return (
        <CourseDetail
          data={{
            roomId: room.id,
            courseId: course.id,
            name: course.name,
            readOnly: state.phase !== 'collecting',
            reference: state.reference,
            places: course.places,
          }}
          actions={{
            search: actions.search,
            add: async (...args) => {
              await actions.add(...args);
              await refresh();
            },
            edit: async (...args) => {
              await actions.edit(...args);
              await refresh();
            },
            remove: async (...args) => {
              await actions.remove(...args);
              await refresh();
            },
            setReference: async (...args) => {
              await actions.setReference(...args);
              await refresh();
            },
          }}
          onBack={back}
        />
      );
    }
  }

  if (view.kind === 'ballots') {
    return <PickingResults name={room.name} courses={state.results} onBack={back} />;
  }

  if (view.kind === 'result') {
    return (
      <RoomResult
        audience="participant"
        roomId={room.id}
        members={state.members}
        result={{
          name: room.name,
          date: room.date,
          region: room.region,
          courses: state.results.flatMap(({ courseId, name, category, winnerId }) => {
            const place = courses
              .find((c) => c.id === courseId)
              ?.places.find((p) => p.id === winnerId);
            return place ? [{ courseId, name, category, place }] : [];
          }),
        }}
        onBack={back}
        onPicking={() => open({ kind: 'ballots' })}
        createShareLink={actions.createShareLink}
        sendMessage={actions.sendMessage}
      />
    );
  }

  return (
    <>
      <RoomHome
        state={state}
        revealing={reveal === 'partial'}
        busy={busy}
        error={error}
        onSheet={setSheet}
        onAddCourse={() => {
          setError('');
          open({ kind: 'add' });
        }}
        onCourse={(id) => open({ kind: 'course', id: String(id) })}
        onStart={() =>
          startMode(courses) === 'confirm' ? void start({}) : open({ kind: 'method' })
        }
        onVote={() => open({ kind: 'vote' })}
        onClose={() => setClosing(true)}
        onResult={() => open({ kind: 'result' })}
        onRequest={request}
      />
      {sheet && (
        <RoomSheet
          room={room}
          target={sheet}
          actions={{
            listMembers: actions.listMembers,
            shareKakao: actions.shareKakao,
            updateDetails: async (...args) => {
              await actions.updateDetails(...args);
              await refresh();
            },
            renameRoom: async (...args) => {
              await actions.renameRoom(...args);
              await refresh();
            },
            renameCourse: async (...args) => {
              await actions.renameCourse(...args);
              await refresh();
            },
            deleteCourse: async (...args) => {
              await actions.deleteCourse(...args);
              await refresh();
            },
          }}
          onClose={() => {
            if (sheet.kind === 'invite' && sheet.created) onCreatedClose();
            setSheet(null);
          }}
        />
      )}
      {closing && (
        <CloseDialog
          count={state.votedIds.length}
          busy={busy}
          onCancel={() => setClosing(false)}
          onConfirm={() => run(() => actions.close(room.id)).then(() => setClosing(false))}
        />
      )}
    </>
  );
}
