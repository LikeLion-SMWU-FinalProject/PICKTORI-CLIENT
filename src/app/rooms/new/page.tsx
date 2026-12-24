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
      onCreated={({ id }) => router.replace(`/rooms/${id}?created=1`)}
    />
  );
}
