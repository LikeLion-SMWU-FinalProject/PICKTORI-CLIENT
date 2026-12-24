'use client';
import { useEffect, useState } from 'react';
import { ApiError } from '@/api/client';
import { courseActions, fetchCourse } from '@/api/course';
import type { CourseDetailData } from '@/types/course';
import CourseDetail from './CourseDetail';

export default function LiveCourse({
  roomId,
  courseId,
  onBack,
}: {
  roomId: string;
  courseId: number;
  onBack: () => void;
}) {
  const [data, setData] = useState<CourseDetailData>();
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  function refresh() {
    retry((n) => n + 1);
  }
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;
    async function poll() {
      try {
        const next = await fetchCourse(roomId, courseId, signal);
        if (signal.aborted) return;
        setData(next);
        setError('');
      } catch (err) {
        if (signal.aborted) return;
        if (err instanceof ApiError && [401, 403, 404].includes(err.status)) {
          setData(undefined);
          setError(err.message);
          return;
        }
        setError('코스 정보를 불러오지 못했어요.');
      }
      if (!signal.aborted) timer = window.setTimeout(poll, 5000);
    }
    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [roomId, courseId, attempt]);
  if (!data || error)
    return (
      <main className="grid min-h-dvh content-center gap-5 text-center">
        <p role="status">{error || '불러오는 중…'}</p>
        {error && <button onClick={refresh}>다시 시도하기</button>}
        <button onClick={onBack}>약속방으로</button>
      </main>
    );
  return <CourseDetail data={data} actions={courseActions} onBack={onBack} onSaved={refresh} />;
}
