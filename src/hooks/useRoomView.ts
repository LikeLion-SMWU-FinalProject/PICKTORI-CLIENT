'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useRef } from 'react';

export type View =
  | { kind: 'home' | 'add' | 'method' | 'vote' | 'result' | 'ballots' }
  | { kind: 'course'; id: string };

const depth = (): number => window.history.state?.roomDepth ?? 0;

function url(view: View) {
  const params = new URLSearchParams({ view: view.kind });
  if (view.kind === 'course') params.set('course', view.id);
  return `?${params}`;
}

/** 약속방 안의 화면을 주소(?view=)에 담아 브라우저 뒤로 가기를 지원한다. */
export function useRoomView() {
  const params = useSearchParams();
  const kind = params.get('view');
  const view: View =
    kind === 'course'
      ? { kind, id: params.get('course') ?? '' }
      : kind === 'add' ||
          kind === 'method' ||
          kind === 'vote' ||
          kind === 'result' ||
          kind === 'ballots'
        ? { kind }
        : { kind: 'home' };
  const leaving = useRef<Promise<void> | null>(null);

  const open = useCallback((next: View) => {
    window.history.pushState({ roomDepth: depth() + 1 }, '', url(next));
  }, []);

  /** 현재 기록을 다른 화면으로 바꾼다. */
  const swap = useCallback((next: View) => {
    window.history.replaceState({ roomDepth: depth() }, '', url(next));
  }, []);

  const back = useCallback(() => {
    if (depth()) window.history.back();
    else window.history.replaceState(null, '', window.location.pathname);
  }, []);

  /** 방 홈으로 돌아간다. 이동이 끝나면 resolve 된다. */
  const home = useCallback(() => {
    if (leaving.current) return leaving.current;
    // 룰렛이 쌓아 둔 기록은 룰렛이 끝날 때 직접 정리한다.
    if (window.history.state?.held) return Promise.resolve();
    const steps = depth();
    if (!steps) {
      if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
      return Promise.resolve();
    }
    leaving.current = new Promise<void>((resolve) => {
      const done = () => {
        leaving.current = null;
        resolve();
      };
      window.addEventListener('popstate', done, { once: true });
      window.history.go(-steps);
    });
    return leaving.current;
  }, []);

  /** 주소는 그대로 두고 기록만 쌓아, 뒤로 가기가 방을 벗어나지 않게 한다. */
  const hold = useCallback(() => {
    if (!depth())
      window.history.pushState({ roomDepth: 1, held: true }, '', window.location.pathname);
  }, []);

  return { view, open, swap, back, home, hold };
}
