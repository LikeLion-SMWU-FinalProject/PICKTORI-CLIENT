'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import yay from '@/assets/images/ttory/ttory_yay1.png';
import type { EnterRequest, EnterResult, InvitePreview } from '@/types/onboarding';
import BottomSheet from '../BottomSheet';
import { ApiError } from '@/api/client';
import BottomCTA from '../common/BottomCTA';
import Button from '../common/Button';
import PinInput from '../common/PinInput';
import TextField from '../common/TextField';
import { formatDate } from '@/utils/date';

type Props = {
  invite: InvitePreview;
  mode: EnterRequest['mode'];
  onModeChange: (mode: EnterRequest['mode']) => void;
  enter: (request: EnterRequest) => Promise<EnterResult>;
  onEntered: (roomId: string) => void;
  onMissing: () => void;
};

function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [until]);
  return Math.max(0, Math.ceil((until - now) / 1000));
}

/** 초대 입장 · 재입장 화면 */
export default function EnterForm({
  invite,
  mode,
  onModeChange,
  enter,
  onEntered,
  onMissing,
}: Props) {
  const [nickname, setNickname] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const [nicknameTaken, setNicknameTaken] = useState(false);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);
  const seconds = useCountdown(lockedUntil);
  const locked = seconds > 0;
  const rejoin = mode === 'rejoin';
  const ready = !!nickname.trim() && pin.length === 4 && !locked;
  const details = [invite.date && formatDate(invite.date), invite.region].filter(Boolean);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await enter({ mode, nickname: nickname.trim(), pin });
      switch (result.type) {
        case 'mismatch':
          setPin('');
          setMismatch(true);
          if (!rejoin) {
            setNicknameTaken(true);
            onModeChange('rejoin');
          }
          break;
        case 'locked':
          setPin('');
          setMismatch(false);
          setLockedUntil(result.until);
          if (!rejoin) onModeChange('rejoin');
          break;
        case 'entered':
          onEntered(result.roomId);
          break;
        case 'missing':
          onMissing();
          break;
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.errors[0]?.message ?? err.message)
          : '입장하지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setBusy(false);
    }
  }

  function startAsNewMember() {
    setNickname('');
    setPin('');
    setMismatch(false);
    setLockedUntil(0);
    setNicknameTaken(false);
    setForgot(false);
    onModeChange('join');
  }

  return (
    <main className="bg-background text-text flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <form onSubmit={submit} className="flex flex-1 flex-col">
        <div className="px-5 pt-10 pb-6">
          <div className="flex flex-col items-center text-center">
            <Image src={yay} alt="" width={160} height={160} loading="eager" />
            <p className="text-caption text-text-muted mt-2">
              {rejoin ? '다시 왔네요! 내 닉네임을 알려 주세요' : '약속에 초대받았어요'}
            </p>
            <h1 className="text-h1 mt-5 tracking-[-0.02em] break-all">{invite.name}</h1>
            {details.length > 0 && (
              <p className="text-caption-strong bg-primary-soft rounded-pill mt-3 min-w-50 px-4 py-1.25">
                {details.join(' · ')}
              </p>
            )}
            <div className="mt-2 flex items-center gap-1.5">
              <p className="text-caption text-text-muted">{invite.memberCount}명 참여 중</p>
            </div>
          </div>
          <div className="mt-12">
            <TextField
              label="내 닉네임"
              placeholder="친구들이 알아볼 닉네임"
              value={nickname}
              onChange={(value) => {
                setNickname(value);
                setMismatch(false);
                setLockedUntil(0);
                setNicknameTaken(false);
              }}
              maxLength={10}
              helper={
                nicknameTaken && '이미 있는 닉네임이에요. 본인이 아니라면 다른 닉네임을 써 주세요.'
              }
            />
          </div>
          <div className="mt-8">
            <PinInput
              value={pin}
              onChange={setPin}
              disabled={locked}
              hint={
                rejoin ? (
                  '처음 정한 비밀번호 4자리를 입력해 주세요.'
                ) : (
                  <>
                    다른 폰이나 카톡에서 다시 들어올 때 써요.
                    <br />
                    잊어버리면 다시 찾을 수 없으니 꼭 기억해 주세요.
                  </>
                )
              }
              error={
                locked
                  ? `5번 틀렸어요. 1분 뒤에 다시 시도해 주세요. (${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')})`
                  : mismatch && !pin && '비밀번호가 달라요. 다시 입력해 주세요.'
              }
            />
          </div>
        </div>
        <div className="mt-auto">
          <BottomCTA
            notice={
              error && (
                <span role="alert" className="text-error">
                  {error}
                </span>
              )
            }
          >
            <div className="w-full">
              <Button type="submit" disabled={!ready || busy}>
                {busy ? '입장하는 중...' : '약속방 들어가기'}
              </Button>
              {rejoin && (
                <Button variant="ghost" onClick={() => setForgot(true)}>
                  비밀번호가 기억 안 나요
                </Button>
              )}
            </div>
          </BottomCTA>
        </div>
      </form>

      {forgot && (
        <BottomSheet label="비밀번호 분실 안내" onClose={() => setForgot(false)}>
          <h2 className="text-h2 tracking-[-0.02em]">비밀번호는 다시 찾을 수 없어요</h2>
          <p className="text-small text-text-muted mt-1">
            방에 자리가 남아 있다면 새 닉네임으로 들어갈 수 있어요.
          </p>
          <Button className="mt-6" onClick={startAsNewMember}>
            새 닉네임으로 들어가기
          </Button>
          <Button variant="ghost" className="mt-2" onClick={() => setForgot(false)}>
            비밀번호 다시 입력하기
          </Button>
        </BottomSheet>
      )}
    </main>
  );
}
