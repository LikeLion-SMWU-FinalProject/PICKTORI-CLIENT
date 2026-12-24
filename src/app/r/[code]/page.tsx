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
      // 임시 API: 입장한 참여자 화면으로 이동
      onEntered={() => router.push('/rooms/guest')}
      onCreateRoom={() => router.push('/rooms/new')}
    />
  );
}
