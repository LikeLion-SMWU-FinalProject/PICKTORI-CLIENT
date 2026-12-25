'use client';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import LiveResult from '@/components/results/LiveResult';

export default function SharedResultPage({ params }: { params: Promise<{ shareCode: string }> }) {
  const { shareCode } = use(params);
  const router = useRouter();
  return (
    <LiveResult
      key={shareCode}
      audience="guest"
      code={shareCode}
      onCreate={() => router.push('/rooms/new')}
    />
  );
}
