'use client';

import { useRouter } from 'next/navigation';
import { use } from 'react';
import { inviteActions } from '@/api/onboarding';
import JoinRoom from '@/components/onboarding/JoinRoom';

export default function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  return (
    <JoinRoom
      key={code}
      code={code}
      actions={inviteActions}
      onEntered={(id) => router.replace(`/rooms/${id}`)}
      onCreateRoom={() => router.push('/rooms/new')}
    />
  );
}
