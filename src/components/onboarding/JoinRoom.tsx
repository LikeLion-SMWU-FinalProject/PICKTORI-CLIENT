'use client';

import { useCallback, useEffect, useState } from 'react';
import cry from '@/assets/images/ttory/ttory_cry1.png';
import pick from '@/assets/images/ttory/ttory_pick1.png';
import surprised from '@/assets/images/ttory/ttory_surprised1.png';
import type { EnterRequest, InviteActions, InvitePreview } from '@/types/onboarding';
import Button from '../common/Button';
import StateScreen from '../common/StateScreen';
import EnterForm from './EnterForm';

type Props = {
  code: string;
  actions: InviteActions;
  onEntered: (roomId: string) => void;
  onCreateRoom: () => void;
};

type Load =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'offline' }
  | { status: 'ready'; invite: InvitePreview };

/** 입장 화면 및 예외 처리 화면 */
export default function JoinRoom({ code, actions, onEntered, onCreateRoom }: Props) {
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [mode, setMode] = useState<EnterRequest['mode']>('join');

  const fetchInvite = useCallback(
    (isStale: () => boolean = () => false) =>
      actions.getInvite(code).then(
        (invite) => {
          if (isStale()) return;
          setLoad(invite ? { status: 'ready', invite } : { status: 'missing' });
        },
        () => {
          if (!isStale()) setLoad({ status: 'offline' });
        },
      ),
    [actions, code],
  );

  useEffect(() => {
    let stale = false;
    void fetchInvite(() => stale);
    return () => {
      stale = true;
    };
  }, [fetchInvite]);

  if (load.status === 'loading') {
    return (
      <main role="status" className="text-small text-text-muted grid min-h-dvh place-items-center">
        불러오는 중…
      </main>
    );
  }

  // 네트워크 오류
  if (load.status === 'offline') {
    return (
      <StateScreen
        image={cry}
        title="연결이 잠시 끊겼어요"
        description="인터넷 연결을 확인하고 다시 시도해 주세요."
        action={
          <Button
            onClick={() => {
              setLoad({ status: 'loading' });
              void fetchInvite();
            }}
          >
            다시 시도하기
          </Button>
        }
      />
    );
  }

  // 없는 링크
  if (load.status === 'missing') {
    return (
      <StateScreen
        image={cry}
        title="약속방을 찾을 수 없어요"
        description="정확한 링크인지 확인해 주세요"
        action={<Button onClick={onCreateRoom}>새 약속방 만들기</Button>}
      />
    );
  }

  const { invite } = load;
  const joining = mode === 'join';

  // 완성 후 신규 입장 제한
  if (joining && (invite.restriction === 'completed' || invite.restriction === 'picking')) {
    return (
      <StateScreen
        image={pick}
        title={
          invite.restriction === 'completed' ? '이미 완성된 약속이에요' : '이미 고르기가 시작됐어요'
        }
        description="기존 참여자만 다시 들어갈 수 있어요"
        action={
          <>
            <Button onClick={() => setMode('rejoin')}>기존 참여자로 입장</Button>
            <Button variant="outline" onClick={onCreateRoom}>
              새 약속 만들기
            </Button>
          </>
        }
      />
    );
  }

  // 인원 초과
  if (joining && invite.restriction === 'full') {
    return (
      <StateScreen
        image={surprised}
        title="자리가 꽉 찼어요"
        description={`이 약속방은 ${invite.capacity}명이 모두 모였어요`}
        action={<Button onClick={() => setMode('rejoin')}>기존 참여자로 입장</Button>}
      />
    );
  }

  return (
    <EnterForm
      invite={invite}
      mode={mode}
      onModeChange={setMode}
      enter={(request) => actions.enterRoom(code, request)}
      onEntered={onEntered}
      onMissing={() => setLoad({ status: 'missing' })}
    />
  );
}
