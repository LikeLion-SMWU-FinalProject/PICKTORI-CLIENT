'use client';

import { useRouter } from 'next/navigation';
import { createRoom } from '@/api/onboarding';
import CreateRoom from '@/components/onboarding/CreateRoom';

export default function NewRoomPage() {
  const router = useRouter();
  return (
    <CreateRoom
      createRoom={createRoom}
      onBack={() => router.push('/')}
      // TODO: 약속방 메인 화면 연결
      onDone={() => router.push('/')}
    />
  );
}
