import type { Id, Room } from './room';
import type { SearchPlace } from './course';
import type { Place, PickingResult } from './picking';

export type ResultCourse = {
  courseId: Id;
  name: string;
  category: 'food' | 'cafe' | 'play' | 'drink' | 'etc';
};

// 공유 링크 조회용. 참여자 및 투표 정보는 이 모델에 포함하지 않는다.
export type SharedResult = Pick<Room, 'name' | 'date' | 'region'> & {
  courses: (ResultCourse & {
    place: Pick<SearchPlace, 'name' | 'address' | 'longitude' | 'latitude' | 'mapUrl'>;
  })[];
};

export type BallotResult = ResultCourse &
  PickingResult &
  (
    | { method: 'vote'; voterCount: number; places: (Place & { votes: number })[] }
    | { method: 'roulette' | 'auto'; places: Place[] }
  );

export type ShareMessage = {
  title: string;
  description: string;
  url: string;
  button: string;
};
