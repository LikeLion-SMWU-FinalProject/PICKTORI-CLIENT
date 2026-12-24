import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { CourseActions, CourseDetailData, SearchPlace } from '@/types/course';
import searchIcon from '@/assets/course/search.svg';
import clear from '@/assets/course/clear.svg';
import mutedClear from '@/assets/course/disabled.svg';
import cry from '@/assets/course/cry.png';

type Props = {
  data: CourseDetailData;
  reference: boolean;
  search: CourseActions['search'];
  onSelect: (place: SearchPlace) => void;
  busy: boolean;
};

export default function PlaceSearch({ data, reference, search, onSelect, busy }: Props) {
  const [input, setInput] = useState('');
  const [attempt, retry] = useState(0);
  const [page, setPage] = useState(1);
  const courseId = reference ? undefined : data.courseId;
  function changePage(next: number) {
    setPage(next);
    setResponse(undefined);
  }
  const query = input.trim();
  const [response, setResponse] = useState<{
    query: string;
    items: SearchPlace[] | null;
    hasNext?: boolean;
  }>();
  const roomId = data.roomId;
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const result = await search(roomId, query, controller.signal, courseId, page);
        const { items, hasNext } = Array.isArray(result)
          ? { items: result, hasNext: false }
          : result;
        if (!controller.signal.aborted) setResponse({ query, items, hasNext });
      } catch {
        if (!controller.signal.aborted) setResponse({ query, items: null });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [roomId, query, search, attempt, page, courseId]);
  const items = response?.query === query ? response.items : undefined;
  const added = new Set(data.places.map((p) => p.sourceId));
  const duplicate = (p: SearchPlace) => !reference && (p.alreadyAdded || added.has(p.sourceId));
  return (
    <>
      <div className="rounded-input bg-surface ring-text mx-5 flex h-[52px] shrink-0 items-center gap-2 px-4 ring-[1.5px] ring-inset">
        <Image src={searchIcon} alt="" />
        <input
          className="text-body placeholder:text-control-border min-w-0 flex-1 outline-none"
          aria-label="장소 이름으로 검색"
          placeholder="장소 이름으로 검색"
          value={input}
          disabled={busy}
          onChange={(e) => {
            setInput(e.target.value);
            if (e.target.value.trim() !== query) changePage(1);
          }}
        />
        {input && (
          <button
            aria-label="검색어 지우기"
            className="flex h-11 items-center"
            onClick={() => {
              setInput('');
              changePage(1);
            }}
          >
            <Image src={items?.some(duplicate) ? mutedClear : clear} alt="" />
          </button>
        )}
      </div>
      {query && (
        <div key={page} className="mt-6 min-h-0 overflow-y-auto px-5 pb-8">
          {items === undefined ? (
            <p role="status">검색 중…</p>
          ) : items === null ? (
            <button
              onClick={() => {
                setResponse(undefined);
                retry((v) => v + 1);
              }}
            >
              검색에 실패했어요. 다시 시도하기
            </button>
          ) : !items.length ? (
            <div className="mt-14 text-center" role="status">
              <Image
                src={cry}
                alt=""
                width={132}
                height={132}
                className="mx-auto size-[132px] object-contain"
              />
              <h2 className="text-h2 mt-1 tracking-[-0.02em]">검색 결과가 없어요</h2>
              <p className="text-small text-text-muted mt-1">장소 이름을 다시 확인해 주세요</p>
            </div>
          ) : (
            items.map((p) => (
              <button
                key={p.sourceId}
                disabled={busy || duplicate(p)}
                onClick={() => onSelect(p)}
                className="border-border flex min-h-[75px] w-full items-center justify-between gap-2 border-b py-3 text-left last:border-0 disabled:opacity-45"
              >
                <span className="text-body-strong break-all">
                  {p.name}
                  <span className="text-small text-text-muted mt-0.5 block">
                    {p.category} · {p.address}
                  </span>
                </span>
                {duplicate(p) && (
                  <span className="text-caption-strong text-text-muted shrink-0">
                    이미 추가했어요
                  </span>
                )}
              </button>
            ))
          )}
          {(page > 1 || response?.hasNext) && (
            <div className="flex justify-around py-4">
              <button
                disabled={busy || page === 1}
                className="disabled:opacity-40"
                onClick={() => changePage(page - 1)}
              >
                이전
              </button>
              <span>{page}</span>
              <button
                disabled={busy || !response?.hasNext}
                className="disabled:opacity-40"
                onClick={() => changePage(page + 1)}
              >
                다음
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
