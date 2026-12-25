import type { SearchPlace } from '@/types/course';

type Point = Pick<SearchPlace, 'latitude' | 'longitude'>;
const rad = Math.PI / 180;

export function distanceLabel(a: Point, b: Point) {
  const lat = (b.latitude - a.latitude) * rad;
  const lon = (b.longitude - a.longitude) * rad;
  const hav =
    Math.sin(lat / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(lon / 2) ** 2;
  const meters = Math.round(2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(hav))));
  return meters < 1000 ? meters + 'm' : '약 ' + Number((meters / 1000).toFixed(1)) + 'km';
}

// 미니 지도 안에서 핀 끝점이 보이도록 상하좌우 여백을 둔다.
export function project(points: Point[]) {
  const lat = points.map((p) => p.latitude);
  const lon = points.map((p) => p.longitude);
  const minX = Math.min(...lon),
    maxX = Math.max(...lon);
  const minY = Math.min(...lat),
    maxY = Math.max(...lat);
  return points.map((p) => ({
    x: maxX === minX ? 166 : 76 + (230 * (p.longitude - minX)) / (maxX - minX),
    y: maxY === minY ? 84 : 84 + (60 * (maxY - p.latitude)) / (maxY - minY),
  }));
}
