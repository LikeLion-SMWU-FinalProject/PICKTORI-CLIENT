'use client';
import { useEffect, useState } from 'react';
import { loadKakaoShare, sendKakaoMessage } from '@/api/kakaoShare';
import { ApiError } from '@/api/client';
import { fetchParticipantResult, fetchSharedResult, createShareLink } from '@/api/results';
import Button from '@/components/common/Button';
import RoomResult from './RoomResult';

type Props =
  | { audience: 'participant'; id: string; onBack: () => void; onPicking: () => void }
  | { audience: 'guest'; code: string; onCreate: () => void };
type Data = Awaited<
  ReturnType<typeof fetchParticipantResult> | ReturnType<typeof fetchSharedResult>
>;
export default function LiveResult(props: Props) {
  const guest = props.audience === 'guest';
  const key = guest ? props.code : props.id;
  const [data, setData] = useState<Data>();
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!guest) void loadKakaoShare().catch(() => {});
    const controller = new AbortController();
    const { signal } = controller;
    const load = guest ? fetchSharedResult : fetchParticipantResult;
    load(key, signal)
      .then((value) => {
        if (!signal.aborted) setData(value);
      })
      .catch((err) => {
        if (signal.aborted) return;
        if (guest && err instanceof ApiError && [400, 404, 410].includes(err.status))
          setError('공유된 약속 결과를 찾을 수 없어요. 링크를 확인해 주세요.');
        else setError(err instanceof ApiError ? err.message : '약속 결과를 불러오지 못했어요.');
      });
    return () => controller.abort();
  }, [key, guest, attempt]);
  if (!data)
    return (
      <main className="text-text grid min-h-dvh content-center gap-4 px-5 text-center">
        <p role="status">{error || '약속 결과를 불러오는 중…'}</p>
        {error && (
          <Button
            onClick={() => {
              setError('');
              retry((n) => n + 1);
            }}
          >
            다시 시도하기
          </Button>
        )}
        <Button variant="outline" onClick={guest ? props.onCreate : props.onBack}>
          {guest ? '픽또리로 약속 만들기' : '약속방으로'}
        </Button>
      </main>
    );
  if (guest) return <RoomResult audience="guest" result={data.result} onCreate={props.onCreate} />;
  if ('members' in data)
    return (
      <RoomResult
        audience="participant"
        roomId={props.id}
        {...data}
        onBack={props.onBack}
        onPicking={props.onPicking}
        createShareLink={createShareLink}
        sendMessage={sendKakaoMessage}
      />
    );
  return null;
}
