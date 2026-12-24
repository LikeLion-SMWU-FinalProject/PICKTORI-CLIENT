import type { ResultCourse } from './results';
import type { Id } from './room';
import type { StaticImageData } from 'next/image';

export type Place = { id: Id; name: string; description?: string };
export type PickingCourse = {
  id: Id;
  name: string;
  icon: StaticImageData | string;
  places: Place[];
  /** 룰렛 제목에 쓰는 코스 종류 */
  category?: ResultCourse['category'];
  method?: 'vote' | 'roulette';
};
export type Vote = { courseId: Id; placeIds: Id[] };
// 연출 대상과 당첨자는 결과 조회 응답에서 가져온다. 동률이면 최다 득표 장소만 포함한다.
export type Draw = {
  reason: 'tie' | 'roulette';
  candidateIds: Id[];
};
export type PickingResult = { courseId: Id; winnerId: Id; draw?: Draw };
