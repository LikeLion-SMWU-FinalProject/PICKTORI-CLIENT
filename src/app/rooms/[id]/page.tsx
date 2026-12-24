'use client';

import { useRouter } from 'next/navigation';
import { use } from 'react';
import { roomActions } from '@/api/room';
import RoomMain from '@/components/room/main/RoomMain';
import RoomLanding from '@/components/onboarding/RoomLanding';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
};

export default function RoomPage({ params, searchParams }: Props) {
  const { id } = use(params);
  const { created } = use(searchParams);
  const router = useRouter();
  if (/^\d+$/.test(id)) {
    return (
      <RoomLanding
        key={id}
        id={id}
        created={created === '1'}
        onClose={() => router.replace(`/rooms/${id}`, { scroll: false })}
        onHome={() => router.replace('/')}
      />
    );
  }
  return (
    <RoomMain
      key={id}
      roomId={id}
      actions={roomActions}
      created={created === '1'}
      // 새로고침해도 초대 시트가 다시 뜨지 않도록 주소를 정리한다.
      onCreatedClose={() => router.replace(`/rooms/${id}`, { scroll: false })}
      onCreateRoom={() => router.push('/rooms/new')}
    />
  );
}
