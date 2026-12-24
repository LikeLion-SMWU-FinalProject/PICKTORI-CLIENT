'use client';

import { useEffect, useState } from 'react';
import { ApiError } from '@/api/client';
import { getRoomLanding } from '@/api/onboarding';
import AppHeader from '../common/AppHeader';
import AvatarStack from '../common/AvatarStack';
import Button from '../common/Button';
import BottomSheet from '../BottomSheet';
import InviteShare from '../room/bottomsheet/InviteShare';
import { formatDate } from '@/utils/date';

type Props = { id: string; created: boolean; onClose: () => void; onHome: () => void };
type Data = Awaited<ReturnType<typeof getRoomLanding>>;

// 실제 방 ID의 진입 화면. 데모용 메모리 저장소와 분리해 새로고침 시에도 서버에서 조회한다.
export default function RoomLanding({ id, created, onClose, onHome }: Props) {
  const [data, setData] = useState<Data>();
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  const [invite, setInvite] = useState(created);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getRoomLanding(id, signal)
      .then((room) => {
        if (!signal.aborted) setData(room);
      })
      .catch((err) => {
        if (signal.aborted) return;
        setError(
          err instanceof ApiError && [401, 403].includes(err.status)
            ? '약속방 인증을 확인할 수 없어요. 쿠키 설정을 확인한 뒤 초대 링크로 다시 입장해 주세요.'
            : err instanceof ApiError
              ? err.message
              : '약속방을 불러오지 못했어요.',
        );
      });
    return () => controller.abort();
  }, [id, attempt]);
  if (!data)
    return (
      <main className="text-text grid min-h-dvh content-center gap-4 px-5 text-center">
        <p role="status">{error || '불러오는 중…'}</p>
        {error && (
          <>
            <Button
              onClick={() => {
                setError('');
                retry((x) => x + 1);
              }}
            >
              다시 시도하기
            </Button>
            <Button variant="outline" onClick={onHome}>
              홈으로
            </Button>
          </>
        )}
      </main>
    );
  const close = () => {
    setInvite(false);
    if (created) onClose();
  };
  return (
    <main className="text-text min-h-dvh pt-[env(safe-area-inset-top)]">
      <AppHeader onInvite={data.canInvite ? () => setInvite(true) : undefined} />
      <section className="border-border mx-5 grid gap-3 border-b py-5">
        <h1 className="text-display break-all">{data.name}</h1>
        <p className="text-small text-text-muted">
          {data.meetingDate ? formatDate(data.meetingDate) : '날짜 미정'} ·{' '}
          {data.region ?? '지역 미정'}
        </p>
        <div className="flex items-center gap-2">
          <AvatarStack size="md" names={data.memberAvatars.map((a) => a.initial)} />
          {data.memberCount}명 참여 중
        </div>
      </section>
      <ul className="grid gap-3 p-5">
        {[...data.courses]
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((c) => (
            <li className="rounded-card bg-surface text-body-strong p-4" key={c.courseId}>
              {c.name}
              <p className="text-small text-text-muted">장소 {c.placeCount}곳</p>
            </li>
          ))}
      </ul>
      {data.courses.length === 0 && (
        <p className="text-small text-text-muted text-center">아직 추가된 코스가 없어요.</p>
      )}
      {invite && data.canInvite && (
        <BottomSheet label="친구 초대" onClose={close}>
          <InviteShare
            title="친구들과 함께 정해요!"
            url={data.inviteUrl}
            capacity={data.maxMembers}
          />
        </BottomSheet>
      )}
    </main>
  );
}
