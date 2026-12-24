'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import AppHeader from '@/components/common/AppHeader';
import BottomCTA from '@/components/common/BottomCTA';
import Button from '@/components/common/Button';
import { startMode } from '@/components/picking/flow';
import plus from '@/assets/picking/plus.svg';
import question from '@/assets/images/ttory/ttory_question1.png';
import type { Id, RoomSheetTarget } from '@/types/room';
import type { RoomCourse, RoomState } from '@/types/roomMain';
import CourseRow from './CourseRow';
import ProgressCard from './ProgressCard';
import RoomSummary from './RoomSummary';

type Props = {
  state: RoomState;
  revealing: boolean;
  busy: boolean;
  error: string;
  onSheet: (target: RoomSheetTarget) => void;
  onAddCourse: () => void;
  onCourse: (id: Id) => void;
  onStart: () => void;
  onVote: () => void;
  onClose: () => void;
  onResult: () => void;
  onRequest: () => Promise<string>;
};

export function RoomHomeLayout({
  summary,
  onInvite,
  children,
  footer,
}: {
  summary: ReactNode;
  onInvite?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="bg-background text-text flex min-h-dvh flex-col pt-[env(safe-area-inset-top)] tracking-[-0.01em]">
      <AppHeader onInvite={onInvite} />
      <div className="flex flex-col gap-5 px-5 pt-4 pb-3">
        <div className="border-border flex flex-col gap-5 border-b pb-5">{summary}</div>
        {children}
      </div>
      {footer && <div className="bg-background sticky bottom-0 mt-auto">{footer}</div>}
    </main>
  );
}

export function EmptyRoom({ onAdd }: { onAdd?: () => void }) {
  return (
    <section className="flex flex-col items-center pt-20 text-center">
      <Image src={question} alt="" width={132} height={132} className="size-33" />
      <h2 className="text-h1 mt-3 tracking-[-0.02em]">무엇을 정할까요?</h2>
      <p className="text-small text-text-muted mt-1">
        {onAdd ? '코스를 추가하고 가고 싶은 장소를 모아봐요' : '아직 추가된 코스가 없어요.'}
      </p>
      {onAdd && (
        <Button className="mt-6" onClick={onAdd}>
          + 코스 추가
        </Button>
      )}
    </section>
  );
}

/** 약속방 메인. 방장/참여자, 진행 상태에 따라 구성이 달라진다. */
export default function RoomHome(props: Props) {
  const { state, revealing, busy, error, onSheet } = props;
  const { phase, courses, members, meId, votedIds, canPick } = state;
  const isHost = members.some((m) => m.id === meId && m.isHost);
  const voted = votedIds.includes(meId);
  const collecting = phase === 'collecting';
  const completed = phase === 'completed' && !revealing;
  const empty = collecting && courses.length === 0;
  const mode = startMode(courses);

  function row(course: RoomCourse) {
    const result = state.results.find((r) => r.courseId === course.id);
    const winner = course.places.find((p) => p.id === result?.winnerId);
    const count = `장소 ${course.places.length}곳`;
    let title = course.name;
    let caption = count;
    let decided = false;

    if (completed || (revealing && !result?.draw)) {
      title = winner?.name ?? course.name;
      caption = `${course.name} · 확정`;
      decided = true;
    } else if (revealing) {
      caption = '룰렛 결과 확인 중';
    } else if (phase === 'picking') {
      if (course.places.length === 1) {
        title = course.places[0].name;
        caption = `${course.name} · 확정`;
        decided = true;
      } else {
        caption = course.method === 'roulette' ? `룰렛 예정 · ${count}` : `${count} · 고르는 중`;
      }
    } else if (!course.places.length) {
      caption = '+ 장소 추가하기';
    }

    return (
      <CourseRow
        key={course.id}
        category={course.category}
        title={title}
        caption={caption}
        decided={decided}
        underline={collecting && !course.places.length}
        onOpen={() => props.onCourse(course.id)}
        onMenu={
          collecting && isHost
            ? () =>
                onSheet({
                  kind: 'course',
                  course: { id: course.id, name: course.name, placeCount: course.places.length },
                })
            : undefined
        }
      />
    );
  }

  function footer() {
    if (empty) return null;
    if (revealing) {
      return <BottomCTA caption="잠시 후 룰렛 결과를 확인할 수 있어요." />;
    }
    if (completed) {
      return (
        <BottomCTA>
          <Button onClick={props.onResult}>약속 결과 보기</Button>
        </BottomCTA>
      );
    }
    if (collecting) {
      if (!isHost) return <BottomCTA caption="방장이 시작하면 같이 고를 수 있어요." />;
      const notice =
        error ||
        {
          blocked: '모든 코스에 장소가 한 곳 이상 필요해요.',
          confirm: '시작하면 이 장소로 바로 확정돼요.',
          configure: '준비됐어요! 모든 코스를 다같이 정해요.',
        }[mode];
      return (
        <BottomCTA notice={notice}>
          <Button disabled={busy || mode === 'blocked'} onClick={props.onStart}>
            같이 고르기 시작
          </Button>
        </BottomCTA>
      );
    }
    if (!canPick) return <BottomCTA caption="고르기가 끝나면 결과를 볼 수 있어요." />;
    return (
      <BottomCTA notice={error || (voted && !isHost && '모두 고르면 결과를 확인할 수 있어요.')}>
        <Button variant={voted ? 'outline' : 'primary'} onClick={props.onVote}>
          {voted ? '내 선택 수정하기' : '나도 고르기'}
        </Button>
        {isHost && (
          <button
            type="button"
            disabled={!votedIds.length}
            onClick={props.onClose}
            className="text-small text-text-muted underline disabled:opacity-40"
          >
            지금 마감하기
          </button>
        )}
      </BottomCTA>
    );
  }

  return (
    <RoomHomeLayout
      onInvite={() => onSheet({ kind: 'invite' })}
      footer={footer()}
      summary={
        <>
          <RoomSummary
            room={state.room}
            names={members.map((m) => m.name)}
            count={members.length}
            dimmed={
              phase === 'picking' ? members.slice(0, 4).map((m) => !votedIds.includes(m.id)) : []
            }
            onEdit={isHost ? (kind) => onSheet({ kind }) : undefined}
          />
          {phase === 'picking' && !isHost && (
            <ProgressCard state={state} card={false} onRequest={props.onRequest} />
          )}
        </>
      }
    >
      {phase === 'picking' && isHost && (
        <ProgressCard state={state} card onRequest={props.onRequest} />
      )}

      {empty ? (
        <EmptyRoom onAdd={props.onAddCourse} />
      ) : (
        <section className="flex flex-col gap-3">
          {revealing && <h2 className="text-body-strong">결과를 확인하고 있어요</h2>}
          {completed && <h2 className="text-body-strong">약속이 완성됐어요!</h2>}
          <ul className="grid gap-2">{courses.map(row)}</ul>
          {collecting && (
            <button
              type="button"
              onClick={props.onAddCourse}
              className="rounded-card border-control-border text-body-strong text-text-muted flex h-[58px] items-center justify-center gap-1.5 border border-dashed"
            >
              <Image src={plus} alt="" />
              코스 추가
            </button>
          )}
        </section>
      )}
    </RoomHomeLayout>
  );
}
