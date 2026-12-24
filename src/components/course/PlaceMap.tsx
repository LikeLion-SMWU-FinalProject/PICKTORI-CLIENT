import Image from 'next/image';
import type { CourseDetailData } from '@/types/course';
import type { Id } from '@/types/room';
import { project } from './geo';
import pin from '@/assets/course/pin.svg';
import map from '@/assets/course/map.svg';
import origin from '@/assets/course/origin.svg';
import yellow from '@/assets/course/yellow.svg';
import peach from '@/assets/course/peach.svg';
import blue from '@/assets/course/blue.svg';
import active from '@/assets/course/active.svg';
import line1 from '@/assets/course/line1.svg';
import line2 from '@/assets/course/line2.svg';
import line3 from '@/assets/course/line3.svg';

const pins = [yellow, peach, blue];
const lines = [line1, line2, line3];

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
  const points = project(reference ? [...places, reference] : places);
  const base = reference ? points[places.length] : null;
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
      <div className="bg-sky relative h-[min(155px,28dvh)] overflow-hidden">
        <Image src={map} alt="" className="absolute inset-0 h-[116%] w-full" />
        <svg
          aria-hidden
          viewBox="0 0 360 155"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full"
        >
          {base &&
            places.map((p, i) => {
              const { x, y } = points[i];
              const dx = base.x - x,
                dy = base.y - y;
              const line = lines[i % lines.length];
              return (
                <image
                  key={p.id}
                  href={line.src}
                  width={Math.hypot(dx, dy)}
                  height={1}
                  preserveAspectRatio="none"
                  transform={
                    'translate(' +
                    x +
                    ' ' +
                    y +
                    ') rotate(' +
                    (Math.atan2(dy, dx) * 180) / Math.PI +
                    ')'
                  }
                />
              );
            })}
        </svg>
        {base && (
          <Image
            src={origin}
            alt="기준 장소"
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: base.x / 3.6 + '%', top: (100 * base.y) / 155 + '%' }}
          />
        )}
        {places.map((p, i) => {
          const picked = selected === p.id;
          const icon = picked && i % 3 === 1 ? active : pins[i % 3];
          return (
            <button
              key={p.id}
              aria-label={p.name + ' 지도 핀'}
              aria-pressed={picked}
              onClick={() => onSelect(p.id)}
              style={{ left: points[i].x / 3.6 + '%', top: (100 * points[i].y) / 155 + '%' }}
              className={
                'absolute h-10 w-8 origin-bottom -translate-x-1/2 -translate-y-full focus-visible:z-20 ' +
                (picked ? 'z-10 scale-[1.125]' : selected !== null ? 'opacity-55' : '')
              }
            >
              <Image src={icon} alt="" />
              <span className="text-caption-strong absolute inset-x-0 top-2">{i + 1}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
