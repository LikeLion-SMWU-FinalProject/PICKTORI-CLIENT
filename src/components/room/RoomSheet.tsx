'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import edit from '@/assets/icons/edit.svg';
import users from '@/assets/icons/members.svg';
import trash from '@/assets/icons/trash.svg';
import link from '@/assets/icons/link.svg';
import inviteImage from '@/assets/images/invite.png';
import memberImage from '@/assets/images/members.png';
import type { Room, RoomActions, RoomSheetTarget, Member, Course, Id } from '@/types/room';
import BottomSheet from '../BottomSheet';
import Calendar from './Calendar';

const button =
  'h-14 w-full rounded-button text-body-strong disabled:bg-disabled disabled:text-text-disabled';
const primary = button + ' bg-primary active:bg-primary-pressed';
const outline = button + ' border border-control-border';
const heading = 'text-h2 tracking-[-0.02em] break-all';
const hint = 'mt-1 text-small text-text-muted';

type Props = { room: Room; target: RoomSheetTarget; actions: RoomActions; onClose: () => void };
type View =
  | RoomSheetTarget
  | { kind: 'roomName' | 'members' }
  | { kind: 'courseName' | 'delete'; course: Course };

function objectParticle(name: string) {
  const last = name.trim().slice(-1);
  if (!/[가-힣]/.test(last)) return '을(를)';
  return (last.charCodeAt(0) - 0xac00) % 28 === 0 ? '를' : '을';
}

export default function RoomSheet(props: Props) {
  const { room, target } = props;
  const key = [room.id, target.kind, target.kind === 'course' ? target.course.id : ''].join(':');
  return <SheetContent key={key} {...props} />;
}

function SheetContent({ room, target, actions, onClose }: Props) {
  const [view, setView] = useState<View>(target);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [date, setDate] = useState(room.date ?? '');
  const [text, setText] = useState(
    target.kind === 'course'
      ? target.course.name
      : target.kind === 'region'
        ? (room.region ?? '')
        : room.name,
  );
  const url = room.inviteUrl;
  async function run(task: () => Promise<void>, close = true) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await task();
      if (close) onClose();
    } catch {
      setError('요청을 완료하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }
  function content() {
    switch (view.kind) {
      case 'manage':
      case 'course': {
        const course = view.kind === 'course' ? view.course : null;
        return (
          <>
            <h2 className={heading}>{course ? course.name : '약속방 관리'}</h2>
            <div className="mt-5">
              <button
                className="text-body flex h-12 w-full items-center gap-3"
                onClick={() =>
                  setView(course ? { kind: 'courseName', course } : { kind: 'roomName' })
                }
              >
                <Image src={edit} alt="" />
                {course ? '이름 수정하기' : '약속 이름 수정'}
              </button>
              {course ? (
                <button
                  className="text-body text-error mt-4 flex h-12 w-full items-center gap-3"
                  onClick={() => setView({ kind: 'delete', course })}
                >
                  <Image src={trash} alt="" />
                  삭제
                </button>
              ) : (
                <button
                  className="text-body text-text-muted mt-2 flex h-12 w-full items-center gap-2 pl-1"
                  onClick={() => setView({ kind: 'members' })}
                >
                  <Image src={users} alt="" />
                  참여자 확인
                </button>
              )}
            </div>
          </>
        );
      }
      case 'members':
        return <Members roomId={room.id} load={actions.listMembers} close={onClose} />;
      case 'invite':
        return (
          <>
            <Intro
              invite
              title="친구들과 함께 정해요!"
              subtitle={'친구에게 링크를 보내 초대해요 · 최대 ' + room.capacity + '명'}
            />
            <div className="rounded-input bg-background text-body mt-7 flex h-[52px] items-center gap-2.5 px-4">
              <Image src={link} alt="" />
              <span className="truncate">
                {url ? url.replace(/^https?:\/\//, '') : '초대 링크를 불러오지 못했어요.'}
              </span>
            </div>
            <button
              className={primary + ' mt-7'}
              disabled={busy || !url}
              onClick={() => {
                const share = actions.shareKakao;
                if (share && url) void run(() => share(url), false);
                else setError('카카오톡 공유 준비 중이에요. 링크를 복사해 주세요.');
              }}
            >
              카카오톡으로 보내기
            </button>
            <button
              aria-live="polite"
              className={outline + ' mt-2.5 disabled:border-transparent'}
              disabled={busy || !url || copied === url}
              onClick={() =>
                url &&
                run(async () => {
                  await navigator.clipboard.writeText(url);
                  setCopied(url);
                }, false)
              }
            >
              {url && copied === url ? '링크가 복사 되었어요' : '링크 복사'}
            </button>
          </>
        );
      case 'date': {
        const [, month, day] = date.split('-');
        return (
          <>
            <h2 className={heading}>언제 만나요?</h2>
            <p className={hint}>정해진 날짜가 있다면 선택해 주세요.</p>
            <Calendar value={date} onChange={setDate} />
            <button
              className={primary + ' mt-5'}
              disabled={!date || busy}
              onClick={() => run(() => actions.updateDetails(room.id, { date }))}
            >
              {date ? Number(month) + '월 ' + Number(day) + '일 선택' : '날짜 선택'}
            </button>
          </>
        );
      }
      case 'delete': {
        const { course } = view;
        return (
          <>
            <h2 className={heading}>
              {course.name}
              {objectParticle(course.name)} 삭제할까요?
            </h2>
            <p className={hint}>모아둔 장소 {course.placeCount}곳도 함께 삭제돼요.</p>
            <button
              className={button + ' bg-text text-surface mt-5'}
              disabled={busy}
              onClick={() => run(() => actions.deleteCourse(room.id, course.id))}
            >
              삭제하기
            </button>
            <button className={outline + ' mt-2.5'} disabled={busy} onClick={onClose}>
              취소
            </button>
          </>
        );
      }
      case 'region':
      case 'roomName':
      case 'courseName': {
        const region = view.kind === 'region';
        const course = view.kind === 'courseName' ? view.course : null;
        const label = region ? '지역' : course ? '코스 이름' : '약속 이름';
        const value = text.trim();
        const limit = course ? undefined : 20;
        return (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (value)
                void run(() =>
                  region
                    ? actions.updateDetails(room.id, { region: value })
                    : course
                      ? actions.renameCourse(room.id, course.id, value)
                      : actions.renameRoom(room.id, value),
                );
            }}
          >
            <h2 className={heading}>{region ? '어디에서 만나요?' : label + ' 수정'}</h2>
            <p className={hint}>
              {region
                ? '입력한 지역을 장소 검색에 활용해요.'
                : '친구들에게도 변경된 이름이 보여요.'}
            </p>
            <label className="mt-5 block">
              <span
                className={
                  region ? 'text-caption-strong text-text-muted block' : 'text-small-strong block'
                }
              >
                {label}
              </span>
              <span
                className={
                  'rounded-input focus-within:border-text flex items-center gap-2 border px-[15px] ' +
                  (course
                    ? 'border-control-border mt-2 h-[54px]'
                    : region
                      ? 'border-border mt-1.5 h-[52px]'
                      : 'border-border mt-4 h-[52px]')
                }
              >
                <input
                  className="text-body min-w-0 flex-1 outline-none"
                  aria-label={label}
                  value={text}
                  disabled={busy}
                  maxLength={limit}
                  onChange={(e) => setText(e.target.value)}
                />
                {limit && (
                  <span className="text-caption text-text-disabled">
                    {text.length}/{limit}
                  </span>
                )}
              </span>
            </label>
            <button className={primary + ' mt-6'} disabled={busy || !value}>
              {region && !room.region ? '지역 추가' : '저장하기'}
            </button>
          </form>
        );
      }
    }
  }
  return (
    <BottomSheet label="약속방 및 코스 관리" busy={busy} onClose={onClose}>
      {content()}
      {error && (
        <p role="alert" className="text-small text-error mt-2">
          {error}
        </p>
      )}
    </BottomSheet>
  );
}

function Intro({ invite, title, subtitle }: { invite?: boolean; title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <Image
        width={88}
        height={88}
        src={invite ? inviteImage : memberImage}
        alt=""
        className={invite ? 'object-cover' : 'object-contain'}
      />
      <h2 className={heading}>{title}</h2>
      <p className="text-small text-text-muted">{subtitle}</p>
    </div>
  );
}

function Members({
  roomId,
  load,
  close,
}: {
  roomId: Id;
  load: RoomActions['listMembers'];
  close: () => void;
}) {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    load(roomId, signal)
      .then((data) => {
        if (!signal.aborted) setMembers(data);
      })
      .catch(() => {
        if (!signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [load, roomId]);
  return (
    <>
      <Intro
        title={members ? '참여자 ' + members.length + '명' : '참여자 확인'}
        subtitle="친구들과 함께 약속을 만들어요."
      />
      <ul className="mt-6 mb-1.5">
        {members?.map((member) => (
          <li key={member.id} className="flex min-h-11 items-center justify-between gap-3">
            <span className="text-body-strong break-all">{member.name}</span>
            <span className="text-small text-text-muted shrink-0">
              {member.isHost ? '방장' : '참여자'}
            </span>
          </li>
        ))}
      </ul>
      {!members?.length && (
        <p className="text-small mb-4 text-center" role="status">
          {failed ? '참여자를 불러오지 못했어요.' : members ? '참여자가 없어요.' : '불러오는 중…'}
        </p>
      )}
      <button className={outline} onClick={close}>
        닫기
      </button>
    </>
  );
}
