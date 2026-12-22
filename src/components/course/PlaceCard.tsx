import Image from 'next/image';
import type { CoursePlace, SearchPlace } from '@/types/course';
import { distanceLabel } from './geo';
import location from '@/assets/course/location.svg';
import external from '@/assets/course/external.svg';
import open from '@/assets/course/open.svg';

const tones = ['bg-primary-soft', 'bg-accent-soft', 'bg-sky'];
type Props = {
  place: CoursePlace;
  reference: SearchPlace | null;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onEdit?: () => void;
};

export default function PlaceCard({
  place: p,
  reference,
  index,
  selected,
  onSelect,
  onEdit,
}: Props) {
  const url = /^https?:\/\//i.test(p.mapUrl) ? p.mapUrl : undefined;
  return (
    <article
      className={
        'rounded-card bg-surface relative px-[15px] py-[13px] ring-inset ' +
        (selected ? 'ring-text ring-[1.5px]' : 'ring-border ring')
      }
    >
      <button
        aria-label={p.name + ' 지도에서 선택'}
        aria-pressed={selected}
        className="rounded-card absolute inset-0"
        onClick={onSelect}
      />
      <div className="pointer-events-none relative flex items-center gap-3.5">
        <span
          className={
            'rounded-input text-h1 grid size-14 shrink-0 place-items-center ' +
            tones[index % tones.length]
          }
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-body-strong break-all">
              {p.name}
              {selected && url && (
                <a
                  className="pointer-events-auto ml-1 inline-block"
                  target="_blank"
                  rel="noreferrer"
                  href={url}
                  aria-label="지도앱으로 보기"
                >
                  <Image src={open} alt="" />
                </a>
              )}
            </h2>
            {reference && (
              <span className="text-small shrink-0">{distanceLabel(reference, p)}</span>
            )}
          </div>
          <div className="text-caption text-text-muted mt-1 flex flex-wrap items-center gap-1">
            {selected ? p.category + ' · ' : <Image src={location} alt="" />}
            {p.address}
            {!selected && url && (
              <a
                className="pointer-events-auto ml-1.5 flex items-center gap-1 underline underline-offset-2"
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                <Image src={external} alt="" />
                지도앱으로 보기
              </a>
            )}
          </div>
        </div>
      </div>
      <div
        className={
          'bg-background/50 text-small pointer-events-none relative flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-1.5 ' +
          (selected ? 'mt-2' : 'mt-3')
        }
      >
        {!selected && (
          <span className="bg-primary-soft text-caption-strong grid size-6 shrink-0 place-items-center rounded-full">
            {p.author[0]}
          </span>
        )}
        <span className="flex-1 break-all">{p.recommendation}</span>
        {onEdit && (
          <button
            className="text-text-muted pointer-events-auto shrink-0 underline underline-offset-2"
            onClick={onEdit}
          >
            수정
          </button>
        )}
      </div>
    </article>
  );
}
