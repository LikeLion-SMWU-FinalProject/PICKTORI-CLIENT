type Position = { getLat(): number; getLng(): number };
type Bounds = { extend(point: Position): void };
export type KakaoMap = {
  relayout(): void;
  setBounds(bounds: Bounds, top: number, right: number, bottom: number, left: number): void;
  setCenter(point: Position): void;
  setLevel(level: number): void;
};
type Layer = { setMap(map: KakaoMap | null): void };
export type Maps = {
  load(callback: () => void): void;
  Map: new (container: HTMLElement, options: { center: Position; level: number }) => KakaoMap;
  LatLng: new (latitude: number, longitude: number) => Position;
  LatLngBounds: new () => Bounds;
  CustomOverlay: new (options: {
    map: KakaoMap;
    position: Position;
    content: HTMLElement;
    clickable: boolean;
    yAnchor: number;
    zIndex: number;
  }) => Layer;
  Polyline: new (options: {
    map: KakaoMap;
    path: Position[];
    strokeWeight: number;
    strokeColor: string;
    strokeStyle: string;
  }) => Layer;
};
let pending: Promise<Maps> | undefined;

export function loadMaps() {
  if (pending) return pending;
  const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY?.trim();
  if (!key) return Promise.reject(new Error('Missing Kakao JavaScript key'));
  const script = document.createElement('script');
  pending = new Promise<Maps>((resolve, reject) => {
    const timer = window.setTimeout(fail, 12000);
    function fail() {
      clearTimeout(timer);
      reject(new Error('Kakao Maps SDK unavailable'));
    }
    script.onload = () => {
      const maps = (window as Window & { kakao?: { maps?: Maps } }).kakao?.maps;
      if (!maps?.load) return fail();
      maps.load(() => {
        clearTimeout(timer);
        resolve(maps);
      });
    };
    script.onerror = fail;
    script.src =
      'https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=' + encodeURIComponent(key);
    document.head.append(script);
  }).catch((error) => {
    script.remove();
    pending = undefined;
    throw error;
  });
  return pending;
}
