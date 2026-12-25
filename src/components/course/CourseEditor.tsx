import Image from 'next/image';
import { useState } from 'react';
import BottomSheet from '@/components/BottomSheet';
import type { CourseSheet } from '@/types/course';
import trash from '@/assets/course/trash.svg';
import radio from '@/assets/course/radio.svg';

type Props = {
  sheet: CourseSheet;
  busy: boolean;
  error: string;
  close: () => void;
  changeReference: () => void;
  confirm: (text: string) => void;
  requestDelete: () => void;
};

const heading = 'text-h2 tracking-[-0.02em] break-all';
const hint = 'mt-1 text-small text-text-muted';
const action = 'w-full h-14 rounded-button text-body-strong disabled:opacity-50';
function deleteTitle(name: string) {
  const last = name.trim().slice(-1);
  if (!/[가-힣]/.test(last)) return name + ' 삭제할까요?';
  return name + ((last.charCodeAt(0) - 0xac00) % 28 ? '을' : '를') + ' 삭제할까요?';
}
export default function CourseEditor({
  sheet,
  busy,
  error,
  close,
  changeReference,
  confirm,
  requestDelete,
}: Props) {
  const [text, setText] = useState(sheet.kind === 'edit' ? sheet.place.recommendation : '');
  const { place, kind } = sheet;
  const adding = kind === 'add';
  return (
    <BottomSheet
      label={kind === 'reference' ? '기준 장소' : place.name}
      onClose={close}
      busy={busy}
    >
      <fieldset disabled={busy} className="min-w-0">
        {kind === 'reference' ? (
          <>
            <h2 className={heading}>기준 장소</h2>
            <p className={hint}>추가한 장소와 직선 거리 기준으로 계산 돼요</p>
            <button
              className="rounded-input border-border text-body-strong mt-5 flex min-h-[50px] w-full items-center justify-between gap-3 border px-4 text-left"
              onClick={changeReference}
            >
              <span className="break-all">{place.name}</span>
              <span className="text-small-strong text-text-muted shrink-0 underline underline-offset-2">
                변경
              </span>
            </button>
            <button
              className="rounded-input border-border mt-1 flex min-h-[76px] w-full items-center justify-between border px-4 text-left"
              onClick={() => confirm('')}
            >
              <span className="text-body-strong">
                기준 장소 해제<span className={'block ' + hint}>지도는 그대로 볼 수 있어요</span>
              </span>
              <Image src={radio} alt="" />
            </button>
          </>
        ) : kind === 'delete' ? (
          <>
            <h2 className={heading}>{deleteTitle(place.name)}</h2>
            <p className={hint}>목록에서 이 장소가 삭제돼요.</p>
            <button className={action + ' bg-text text-surface mt-5'} onClick={() => confirm('')}>
              삭제하기
            </button>
            <button className={action + ' border-control-border mt-2.5 border'} onClick={close}>
              취소
            </button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              confirm(text.trim());
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className={heading}>{adding ? '이 장소를 추천할까요?' : place.name}</h2>
              {sheet.kind === 'edit' && sheet.place.canDelete !== false && (
                <button
                  type="button"
                  className="grid size-10 shrink-0 place-items-center"
                  aria-label="장소 삭제"
                  onClick={requestDelete}
                >
                  <Image src={trash} alt="" />
                </button>
              )}
            </div>
            {adding && (
              <>
                <p className="text-caption-strong text-text-muted mt-5">장소</p>
                <div className="rounded-input border-border mt-1.5 flex min-h-[72px] items-center justify-between gap-2 border px-4">
                  <div className="text-body-strong break-all">
                    {place.name}
                    <p className="text-caption text-text-muted mt-1">
                      {place.category} · {place.address}
                    </p>
                  </div>
                  <button
                    className="text-small-strong text-text-muted shrink-0 underline underline-offset-2"
                    type="button"
                    onClick={close}
                  >
                    다시 검색
                  </button>
                </div>
              </>
            )}
            <label className="text-caption-strong text-text-muted mt-5 block">
              추천 한마디{!adding && ' 수정'}
              <span className="rounded-input ring-text mt-1.5 flex h-[52px] items-center gap-2 px-[17px] ring-[1.5px] ring-inset">
                <input
                  aria-label="추천 한마디"
                  maxLength={40}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="text-body text-text min-w-0 flex-1 outline-none"
                />
                <span className="text-caption text-control-border">{text.length}/40</span>
              </span>
            </label>
            <button className={action + ' bg-primary mt-6'}>
              {adding ? '장소 추가' : '저장하기'}
            </button>
          </form>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-small text-error mt-2">
          {error}
        </p>
      )}
    </BottomSheet>
  );
}
