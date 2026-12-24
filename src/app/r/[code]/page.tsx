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
      // TODO: 약속방 메인 화면 연결
      onEntered={() => router.push('/')}
      onCreateRoom={() => router.push('/rooms/new')}
    />
  );
}
