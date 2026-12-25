'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { SearchPlace } from '@/types/course';
import type { Id } from '@/types/room';
import { loadMaps, type Maps, type KakaoMap } from './kakaoMaps';
import origin from '@/assets/course/origin.svg';
import yellow from '@/assets/course/yellow.svg';
import peach from '@/assets/course/peach.svg';
import blue from '@/assets/course/blue.svg';
import active from '@/assets/course/active.svg';

const pins = [yellow, peach, blue];
const colors = ['#e6b838', '#e59777', '#82aee4'];
type Point = Pick<SearchPlace, 'latitude' | 'longitude'>;
type Context = { maps: Maps; map: KakaoMap };
type Props = {
  places: (Point & { id: Id; name: string })[];
  reference: (Point & { name: string }) | null;
  renderPin?: (index: number) => ReactNode;
  selected: Id | null;
  onSelect: (id: Id) => void;
};

function Overlay({
  context: { maps, map },
  point: { latitude, longitude },
  zIndex,
  children,
}: {
  context: Context;
  point: Point;
  zIndex: number;
  children: ReactNode;
}) {
  const [content] = useState(() => document.createElement('div'));
  useEffect(() => {
    const overlay = new maps.CustomOverlay({
      map,
      content,
      position: new maps.LatLng(latitude, longitude),
      clickable: true,
      yAnchor: zIndex === 0 ? 0.5 : 1,
      zIndex,
    });
    return () => overlay.setMap(null);
  }, [maps, map, content, latitude, longitude, zIndex]);
  return createPortal(children, content);
}

export default function KakaoPlaceMap({ places, reference, selected, onSelect, renderPin }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [context, setContext] = useState<Context>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const initial = useRef(places[0]);
  useEffect(() => {
    const element = container.current!;
    let disposed = false;
    loadMaps()
      .then((maps) => {
        if (disposed) return;
        const { latitude, longitude } = initial.current;
        const map = new maps.Map(element, {
          center: new maps.LatLng(latitude, longitude),
          level: 3,
        });
        setContext({ map, maps });
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      element.replaceChildren();
    };
  }, [attempt]);

  // 같은 좌표로 다시 조회된 경우 사용자가 조정한 확대 수준과 위치를 유지한다.
  const coordinates = JSON.stringify(places.map((p) => [p.latitude, p.longitude]));
  const baseLat = reference?.latitude,
    baseLng = reference?.longitude;
  const index = places.findIndex((p) => p.id === selected);
  useEffect(() => {
    if (!context) return;
    const { map, maps } = context;
    const coords: [number, number][] = JSON.parse(coordinates);
    const points = coords.map(([lat, lng]) => new maps.LatLng(lat, lng));
    const base = baseLat != null && baseLng != null ? new maps.LatLng(baseLat, baseLng) : null;
    const lines = base
      ? points.map(
          (point, i) =>
            new maps.Polyline({
              map,
              path: [base, point],
              strokeColor: colors[i % colors.length],
              strokeWeight: 2,
              strokeStyle: 'shortdash',
            }),
        )
      : [];
    const all = base ? [...points, base] : points;
    const bounds = new maps.LatLngBounds();
    all.forEach((p) => bounds.extend(p));
    function fit() {
      map.relayout();
      const focus = points[index];
      if (
        focus ||
        all.every((p) => p.getLat() === all[0].getLat() && p.getLng() === all[0].getLng())
      ) {
        map.setLevel(3);
        map.setCenter(focus ?? all[0]);
      } else map.setBounds(bounds, 48, 24, 20, 24);
    }
    const observer = new ResizeObserver(fit);
    observer.observe(container.current!);
    fit();
    return () => {
      observer.disconnect();
      lines.forEach((line) => line.setMap(null));
    };
  }, [context, coordinates, baseLat, baseLng, index]);

  return (
    <div className="bg-sky relative h-[min(155px,28dvh)] overflow-hidden">
      <div ref={container} className="size-full" />
      {!context && (
        <div
          role="status"
          className="text-small absolute inset-0 grid place-content-center gap-2 text-center"
        >
          {failed ? (
            <>
              <p>지도를 불러오지 못했어요.</p>
              <button
                className="underline"
                onClick={() => {
                  setFailed(false);
                  retry((n) => n + 1);
                }}
              >
                다시 시도하기
              </button>
            </>
          ) : (
            '지도를 불러오는 중…'
          )}
        </div>
      )}
      {context && reference && (
        <Overlay context={context} point={reference} zIndex={0}>
          <Image src={origin} alt={'기준 장소 ' + reference.name} unoptimized />
        </Overlay>
      )}
      {context &&
        places.map((p, i) => {
          const picked = p.id === selected;
          return (
            <Overlay key={p.id} context={context} point={p} zIndex={picked ? 2 : 1}>
              <button
                type="button"
                aria-label={p.name + ' 지도 핀'}
                aria-pressed={picked}
                onClick={() => onSelect(p.id)}
                className={
                  'relative block h-10 w-8 origin-bottom ' +
                  (picked ? 'scale-[1.125]' : selected !== null ? 'opacity-55' : '')
                }
              >
                {renderPin ? (
                  renderPin(i)
                ) : (
                  <>
                    <Image src={picked && i % 3 === 1 ? active : pins[i % 3]} alt="" unoptimized />
                    <span className="text-caption-strong absolute inset-x-0 top-2">{i + 1}</span>
                  </>
                )}
              </button>
            </Overlay>
          );
        })}
    </div>
  );
}
