import type { Id } from './room';

// 검색 제공자의 식별자와 코스에 등록된 장소의 식별자는 별개다.
export type SearchPlace = {
  sourceId: string;
  alreadyAdded?: boolean;
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
  mapUrl: string;
};

export type CoursePlace = SearchPlace & {
  id: Id;
  author: string;
  recommendation: string;
  canEdit: boolean;
  canDelete?: boolean;
};

export type CourseDetailData = {
  roomId: Id;
  courseId: Id;
  name: string;
  readOnly: boolean;
  canAddPlace?: boolean;
  canModifyReferencePlace?: boolean;
  reference: SearchPlace | null;
  places: CoursePlace[];
};

export type CourseActions = {
  search: (
    roomId: Id,
    query: string,
    signal: AbortSignal,
    courseId?: Id,
    page?: number,
  ) => Promise<SearchPlace[] | { items: SearchPlace[]; hasNext: boolean }>;
  add: (roomId: Id, courseId: Id, place: SearchPlace, recommendation: string) => Promise<void>;
  edit: (roomId: Id, courseId: Id, placeId: Id, recommendation: string) => Promise<void>;
  remove: (roomId: Id, courseId: Id, placeId: Id) => Promise<void>;
  setReference: (roomId: Id, place: SearchPlace | null) => Promise<void>;
};

export type CourseSheet =
  | { kind: 'add'; place: SearchPlace }
  | { kind: 'edit' | 'delete'; place: CoursePlace }
  | { kind: 'reference'; place: SearchPlace };
