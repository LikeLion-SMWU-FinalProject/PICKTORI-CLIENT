'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Room, Member, Id } from '@/types/room';
import type { PickingCourse } from '@/types/picking';
import { startMode } from './flow';
import { PickingLayout, PickingFooter } from './PickingLayout';
import logo from '@/assets/picking/logo.png';
import users from '@/assets/picking/users.svg';
import more from '@/assets/picking/more.svg';
import cal from '@/assets/picking/calendar.svg';
import pin from '@/assets/picking/pin.svg';
import courseMore from '@/assets/picking/course-more.svg';
import right from '@/assets/picking/right.svg';
import plus from '@/assets/picking/plus.svg';

type Props = {
  room: Room;
  members: Member[];
  courses: PickingCourse[];
  completed: boolean;
  onInvite: () => void;
  onManage: () => void;
  onAdd: () => void;
  onCourse: (id: Id) => void;
  onCourseMenu: (id: Id) => void;
  onConfigure: () => void;
  onResult: () => void;
  // 시작 요청 성공 후 상위에서 최신 방 상태를 반영한다.
  onConfirm: (roomId: Id) => Promise<void>;
};
const colors = ['bg-primary', 'bg-sky', 'bg-accent-soft', 'bg-disabled'];
function dateLabel(date: string) {
  const local = new Date(date + 'T00:00:00');
  return (
    local.getMonth() +
    1 +
    '/' +
    local.getDate() +
    ' (' +
    local.toLocaleDateString('ko-KR', { weekday: 'short' }) +
    ')'
  );
}

export default function SinglePlaceRoom({
  room,
  members,
  courses,
  completed,
  onInvite,
  onManage,
  onAdd,
  onCourse,
  onCourseMenu,
  onConfigure,
  onResult,
  onConfirm,
}: Props) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const mode = startMode(courses);
  async function start() {
    if (pending) return;
    if (completed) return onResult();
    if (mode === 'configure') return onConfigure();
    if (mode === 'blocked') return;
    setPending(true);
    setError('');
    try {
      await onConfirm(room.id);
    } catch {
      setError('확정하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setPending(false);
    }
  }
  return (
    <PickingLayout>
      <header className="flex h-[50px] items-center justify-between">
        <div className="relative h-6 w-[68px] overflow-hidden">
          <Image
            alt="픽또리"
            src={logo}
            className="absolute top-[-10.63%] left-[-13.07%] h-[116.59%] w-[126.13%] max-w-none"
          />
        </div>
        <button
          className="text-small-strong text-text-muted flex h-11 items-center gap-1.5"
          onClick={onInvite}
        >
          <Image src={users} alt="" />
          친구 초대
        </button>
      </header>
      <section className="border-border border-b pt-4 pb-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-display tracking-[-0.03em] break-all">{room.name}</h1>
          <button
            className="grid size-8 shrink-0 place-items-center"
            aria-label="약속방 관리"
            onClick={onManage}
          >
            <Image alt="" src={more} />
          </button>
        </div>
        <div className="text-small text-text-muted mt-5 flex flex-wrap items-center gap-1.5">
          <Image src={cal} alt="날짜" />
          {room.date ? dateLabel(room.date) : '미정'}
          <Image src={pin} alt="지역" className="ml-3.5" />
          {room.region || '미정'}
        </div>
        <div className="mt-3.5 flex items-center">
          {members.slice(0, 4).map((m, i) => (
            <span
              key={m.id}
              title={m.name}
              className={
                'text-small-strong grid size-8 place-items-center rounded-full not-first:-ml-2 ' +
                colors[i]
              }
            >
              {m.name[0]}
            </span>
          ))}
          <span className="text-body text-text-muted ml-2.5">{members.length}명 참여 중</span>
        </div>
      </section>
      {completed && <h2 className="text-body-strong mt-5">약속이 완성됐어요!</h2>}
      <div className={'grid gap-3 ' + (completed ? 'mt-3' : 'mt-5')}>
        {courses.map((c) => (
          <div
            key={c.id}
            className={
              'rounded-card flex items-center px-3.5 ' +
              (completed ? 'bg-disabled' : 'border-border bg-surface shadow-card border')
            }
          >
            <button
              onClick={() => onCourse(c.id)}
              className="flex min-w-0 flex-1 items-center gap-2.5 py-3.5 text-left"
            >
              <span className="rounded-button grid size-[52px] shrink-0 place-items-center bg-[#e9f2e2]">
                <Image src={c.icon} alt="" width={26} height={26} />
              </span>
              <span className="text-body-strong min-w-0 break-all">
                {completed ? c.places[0]?.name : c.name}
                <span className="text-caption text-text-muted mt-1 block">
                  {completed ? c.name + ' · 확정' : '장소 ' + c.places.length + '곳'}
                </span>
              </span>
            </button>
            {!completed && (
              <button
                className="grid size-10 place-items-center"
                aria-label={c.name + ' 관리'}
                onClick={() => onCourseMenu(c.id)}
              >
                <Image src={courseMore} alt="" />
              </button>
            )}
            <button
              className="grid size-6 place-items-center"
              aria-label={c.name + ' 상세'}
              onClick={() => onCourse(c.id)}
            >
              <Image src={right} alt="" />
            </button>
          </div>
        ))}
        {!completed && (
          <button
            className="rounded-card border-control-border text-body-strong text-text-muted flex h-[58px] items-center justify-center gap-1.5 border border-dashed"
            onClick={onAdd}
          >
            <Image src={plus} alt="" />
            코스 추가
          </button>
        )}
      </div>
      <PickingFooter
        onClick={start}
        disabled={pending || (!completed && mode === 'blocked')}
        message={
          completed
            ? undefined
            : error || (mode === 'confirm' ? '시작하면 이 장소로 바로 확정돼요.' : undefined)
        }
      >
        {completed ? '약속 결과 보기' : '같이 고르기 시작'}
      </PickingFooter>
    </PickingLayout>
  );
}
