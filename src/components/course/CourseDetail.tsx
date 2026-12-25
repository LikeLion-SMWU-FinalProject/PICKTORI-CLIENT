'use client';

import { ApiError } from '@/api/client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import type { CourseActions, CourseDetailData, CourseSheet } from '@/types/course';
import type { Id } from '@/types/room';
import back from '@/assets/course/back.svg';
import question from '@/assets/course/question.png';
import plus from '@/assets/picking/plus.svg';
import CourseEditor from './CourseEditor';
import PlaceSearch from './PlaceSearch';
import PlaceMap from './PlaceMap';
import PlaceCard from './PlaceCard';

type Props = {
  data: CourseDetailData;
  actions: CourseActions;
  onBack: () => void;
  onSaved?: () => void;
};
type SearchMode = 'place' | 'reference' | null;

// 부모가 API 요청 후 최신 코스 데이터를 전달한다. 방, 코스, 편집 가능 상태가 바뀌면 로컬 입력을 초기화한다.
export default function CourseDetail(props: Props) {
  const { roomId, courseId, readOnly } = props.data;
  return <Detail key={JSON.stringify([roomId, courseId, readOnly])} {...props} />;
}

function Detail({ data, actions, onBack, onSaved }: Props) {
  const { roomId, courseId, readOnly, reference, places } = data;
  const [mode, setMode] = useState<SearchMode>(null);
  const [selected, select] = useState<Id | null>(null);
  const [sheet, setSheet] = useState<CourseSheet | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const isReference = mode === 'reference';
  const title = isReference ? '기준 장소 검색' : data.name + (mode ? ' 장소 추가' : '');
  const current = places.some((p) => p.id === selected) ? selected : null;
  function open(next: CourseSheet | null) {
    setError('');
    setSheet(next);
  }
  function search(next: SearchMode) {
    open(null);
    setMode(next);
  }
  function focusPlace(id: Id) {
    select(current === id ? null : id);
    const index = places.findIndex((p) => p.id === id);
    list.current?.children[index]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  async function save(task: () => Promise<void>) {
    if (readOnly || busy) return;
    setBusy(true);
    setError('');
    try {
      await task();
      onSaved?.();
      search(null);
      select(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '저장하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }
  function confirm(text: string) {
    if (!sheet) return;
    if ((sheet.kind === 'add' || sheet.kind === 'edit') && !text)
      return setError('추천 한마디를 입력해 주세요.');
    switch (sheet.kind) {
      case 'reference':
        return save(() => actions.setReference(roomId, null));
      case 'add':
        if (places.some((p) => p.sourceId === sheet.place.sourceId))
          return setError('이미 추가했어요');
        return save(() => actions.add(roomId, courseId, sheet.place, text));
      case 'delete':
      case 'edit': {
        const id = sheet.place.id;
        if (
          !places.some(
            (p) =>
              p.id === id && (sheet.kind === 'delete' ? (p.canDelete ?? p.canEdit) : p.canEdit),
          )
        )
          return setError('이 장소를 수정할 수 없어요.');
        return save(() =>
          sheet.kind === 'delete'
            ? actions.remove(roomId, courseId, id)
            : actions.edit(roomId, courseId, id, text),
        );
      }
    }
  }
  return (
    <main className="bg-background text-text flex h-dvh flex-col overflow-hidden pt-[var(--course-top,env(safe-area-inset-top))] tracking-[-0.01em]">
      <header
        className={
          'relative shrink-0 px-12 text-center ' +
          (isReference ? 'mb-5' : 'py-[11px] ' + (mode ? 'mb-4' : ''))
        }
      >
        <button
          aria-label="뒤로 가기"
          disabled={busy}
          onClick={() => (mode ? search(null) : onBack())}
          className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center"
        >
          <Image src={back} alt="" />
        </button>
        <h1 className="text-h2 truncate tracking-[-0.02em]">{title}</h1>
        {isReference && (
          <p className="text-small text-text-muted mt-1">
            가기로 정한 장소, 만나기로 한 역 등을 검색해요
          </p>
        )}
      </header>
      {mode ? (
        <PlaceSearch
          data={data}
          reference={isReference}
          search={actions.search}
          busy={busy}
          onSelect={(p) =>
            isReference
              ? save(() => actions.setReference(roomId, p))
              : open({ kind: 'add', place: p })
          }
        />
      ) : places.length === 0 ? (
        <section className="overflow-y-auto px-5 pt-[84px] pb-6 text-center">
          <Image
            src={question}
            alt=""
            width={132}
            height={132}
            className="mx-auto size-[132px] object-cover"
          />
          <h2 className="text-h1 mt-4 tracking-[-0.02em]">어디가 좋을까요?</h2>
          <p className="text-small text-text-muted mt-1">
            {readOnly
              ? '고르기가 시작되어 장소를 수정할 수 없어요.'
              : '가고 싶은 장소를 검색해 추가해요'}
          </p>
          {!readOnly && data.canAddPlace !== false && (
            <button
              className="rounded-button bg-primary text-body-strong mt-6 h-14 w-full"
              onClick={() => search('place')}
            >
              + 장소 추가
            </button>
          )}
        </section>
      ) : (
        <>
          <PlaceMap
            data={data}
            selected={current}
            onSelect={focusPlace}
            onReference={() =>
              reference ? open({ kind: 'reference', place: reference }) : search('reference')
            }
          />
          <div
            ref={list}
            className="mt-5 min-h-0 space-y-2.5 overflow-y-auto overscroll-contain px-5 pb-9"
          >
            {places.map((p, i) => (
              <PlaceCard
                key={p.id}
                place={p}
                reference={reference}
                selected={p.id === current}
                index={i}
                onSelect={() => focusPlace(p.id)}
                onEdit={
                  !readOnly && p.canEdit
                    ? () => open({ kind: 'edit', place: p })
                    : !readOnly && p.canDelete
                      ? () => open({ kind: 'delete', place: p })
                      : undefined
                }
              />
            ))}
            {readOnly || data.canAddPlace === false ? (
              <p className="text-caption text-text-muted pt-2 text-center">
                {readOnly
                  ? '고르기가 시작되어 장소를 수정할 수 없어요.'
                  : '더 이상 장소를 추가할 수 없어요.'}
              </p>
            ) : (
              <button
                className="rounded-card border-control-border text-body-strong text-text-muted mt-3 flex h-[58px] w-full items-center justify-center gap-1.5 border border-dashed"
                onClick={() => search('place')}
              >
                <Image src={plus} alt="" />
                장소 추가
              </button>
            )}
          </div>
        </>
      )}
      {error && !sheet && (
        <p role="alert" className="text-small text-error p-4">
          {error}
        </p>
      )}
      {sheet && (
        <CourseEditor
          sheet={sheet}
          busy={busy}
          error={error}
          close={() => open(null)}
          confirm={confirm}
          changeReference={() => search('reference')}
          requestDelete={() => {
            if (sheet.kind === 'edit') open({ kind: 'delete', place: sheet.place });
          }}
        />
      )}
    </main>
  );
}
