import Image from 'next/image';
import type { CourseDetailData } from '@/types/course';
import type { Id } from '@/types/room';
import KakaoPlaceMap from './KakaoPlaceMap';
import pin from '@/assets/course/pin.svg';

type Props = {
  data: CourseDetailData;
  selected: Id | null;
  onSelect: (id: Id) => void;
  onReference: () => void;
};

export default function PlaceMap({
  data: { places, reference, readOnly, canModifyReferencePlace },
  selected,
  onSelect,
  onReference,
}: Props) {
  return (
    <section
      aria-label="장소 지도"
      className="rounded-card border-border bg-surface mx-5 mt-2 shrink-0 overflow-hidden border"
    >
      <div className="flex h-14 items-center gap-3 px-3.5">
        <Image src={pin} alt="" />
        <div className="text-caption text-text-muted min-w-0 flex-1">
          거리 비교 기준
          <p className="text-small-strong text-text mt-0.5 truncate">
            {reference?.name ?? '아직 기준 장소가 없어요'}
          </p>
        </div>
        {!readOnly && canModifyReferencePlace !== false && (
          <button
            className="text-small text-text-muted h-11 underline underline-offset-2"
            onClick={onReference}
          >
            {reference ? '변경' : '설정'}
          </button>
        )}
      </div>
      <KakaoPlaceMap
        places={places}
        reference={reference}
        selected={selected}
        onSelect={onSelect}
      />
    </section>
  );
}
