'use client';

import { useState, type FormEvent } from 'react';
import calendar from '@/assets/icons/onboarding/calendar.svg';
import pinIcon from '@/assets/icons/onboarding/pin.svg';
import type { CreatedRoom, NewRoom } from '@/types/onboarding';
import BottomSheet from '../BottomSheet';
import AppHeader from '../common/AppHeader';
import BottomCTA from '../common/BottomCTA';
import Button from '../common/Button';
import PinInput from '../common/PinInput';
import TextField from '../common/TextField';
import DateStep from '../room/bottomsheet/DateStep';
import InviteShare from '../room/bottomsheet/InviteShare';
import RegionStep from '../room/bottomsheet/RegionStep';
import DetailChip from './DetailChip';
import { formatDate } from '@/utils/date';

type Props = {
  createRoom: (room: NewRoom) => Promise<CreatedRoom>;
  shareKakao?: (url: string) => Promise<void>;
  onBack: () => void;
  onDone: () => void;
};

export default function CreateRoom({ createRoom, shareKakao, onBack, onDone }: Props) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [region, setRegion] = useState('');
  const [nickname, setNickname] = useState('');
  const [pin, setPin] = useState('');
  const [sheet, setSheet] = useState<'date' | 'region' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<CreatedRoom | null>(null);
  const ready = !!name.trim() && !!nickname.trim() && pin.length === 4;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError('');
    try {
      const room = await createRoom({
        name: name.trim(),
        date: date || null,
        region: region || null,
        nickname: nickname.trim(),
        pin,
      });
      setCreated(room);
    } catch {
      setError('약속방을 만들지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="bg-background text-text flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <AppHeader onBack={onBack} hideLogo />
      <form onSubmit={submit} className="flex flex-1 flex-col">
        <div className="px-5 pt-3.5 pb-4">
          <h1 className="text-h1 tracking-[-0.02em]">어떤 약속인가요?</h1>
          <div className="mt-10">
            <TextField
              label="약속 이름"
              placeholder="예: 연말 송년회"
              value={name}
              onChange={setName}
              maxLength={20}
            />
          </div>
          <div className="mt-3 flex gap-3">
            <DetailChip
              label="날짜"
              value={date ? formatDate(date) : null}
              icon={calendar}
              onClick={() => setSheet('date')}
            />
            <DetailChip
              label="지역"
              value={region || null}
              icon={pinIcon}
              onClick={() => setSheet('region')}
            />
          </div>
          <hr className="border-border my-9" />
          <TextField
            label="내 닉네임"
            placeholder="친구들이 알아볼 닉네임"
            value={nickname}
            onChange={setNickname}
            maxLength={10}
          />
          <div className="mt-8">
            <PinInput
              value={pin}
              onChange={setPin}
              hint={
                pin ? (
                  <>
                    다른 폰이나 카톡에서 다시 들어올 때 써요.
                    <br />
                    잊어버리면 다시 찾을 수 없으니 꼭 기억해 주세요.
                  </>
                ) : (
                  '잊어버리면 다시 찾을 수 없으니 꼭 기억해 주세요.'
                )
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
            <Button type="submit" disabled={!ready || busy || !!created}>
              {busy ? '약속방 만드는 중...' : '약속방 만들기'}
            </Button>
          </BottomCTA>
        </div>
      </form>

      {sheet === 'date' && (
        <BottomSheet label="날짜 선택" onClose={() => setSheet(null)}>
          <DateStep
            initial={date}
            onSubmit={(value) => {
              setDate(value);
              setSheet(null);
            }}
          />
        </BottomSheet>
      )}
      {sheet === 'region' && (
        <BottomSheet label="지역 입력" onClose={() => setSheet(null)}>
          <RegionStep
            initial={region}
            hint="친구들과 만날 지역을 입력해 주세요."
            submitLabel={region ? '저장하기' : '지역 추가'}
            onSubmit={(value) => {
              setRegion(value);
              setSheet(null);
            }}
          />
        </BottomSheet>
      )}
      {created && (
        <BottomSheet label="친구 초대" onClose={onDone}>
          <InviteShare
            title="약속방이 만들어졌어요!"
            url={created.inviteUrl}
            capacity={created.capacity}
            shareKakao={shareKakao}
          />
        </BottomSheet>
      )}
    </main>
  );
}
