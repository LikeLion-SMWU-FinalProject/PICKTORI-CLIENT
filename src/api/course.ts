import type { CourseActions, CourseDetailData, SearchPlace } from '@/types/course';
import type { Id, RoomActions } from '@/types/room';
import type { RoomCourse } from '@/types/roomMain';
import { apiRequest } from './client';
import { categories, managementActions } from './roomMain';

const room = (id: Id) => '/rooms/' + encodeURIComponent(id);
const course = (id: Id, cid: Id) => room(id) + '/courses/' + encodeURIComponent(cid);
const place = (id: Id, cid: Id, pid: Id) => course(id, cid) + '/places/' + encodeURIComponent(pid);

export async function addCourse(id: Id, { name, category }: Pick<RoomCourse, 'name' | 'category'>) {
  const type = Object.keys(categories).find(
    (key) => categories[key as keyof typeof categories] === category,
  );
  await apiRequest(room(id) + '/courses', { method: 'POST', body: { name, type } });
}
export const roomActions: RoomActions = {
  ...managementActions,
  async renameCourse(id, cid, name) {
    await apiRequest(course(id, cid) + '/name', { method: 'PATCH', body: { name } });
  },
  async deleteCourse(id, cid) {
    await apiRequest(course(id, cid), { method: 'DELETE' });
  },
};

type LocationData = { kakaoPlaceId: string; name: string; latitude: number; longitude: number };
type Result = LocationData & {
  address: string;
  category: string;
  mapUrl: string;
  alreadyAdded?: boolean;
};
type Detail = {
  roomId: number;
  courseId: number;
  name: string;
  status: string;
  referencePlace: LocationData | null;
  canModifyReferencePlace: boolean;
  canAddPlace: boolean;
  places: (Result & {
    placeId: number;
    recommendation: string;
    author: { initial: string } | null;
    canEditRecommendation: boolean;
    canDelete: boolean;
  })[];
};
function toPlace(p: LocationData & Partial<Result>): SearchPlace {
  return {
    sourceId: p.kakaoPlaceId,
    name: p.name,
    latitude: p.latitude,
    longitude: p.longitude,
    address: p.address ?? '',
    category: p.category ?? '',
    mapUrl: p.mapUrl ?? '',
    alreadyAdded: p.alreadyAdded,
  };
}
export async function fetchCourse(id: Id, cid: Id, signal: AbortSignal): Promise<CourseDetailData> {
  const d = await apiRequest<Detail>(course(id, cid), { signal });
  return {
    roomId: d.roomId,
    courseId: d.courseId,
    name: d.name,
    readOnly: d.status !== 'COLLECTING',
    canAddPlace: d.canAddPlace,
    canModifyReferencePlace: d.canModifyReferencePlace,
    reference: d.referencePlace ? toPlace(d.referencePlace) : null,
    places: d.places.map((p) => ({
      ...toPlace(p),
      id: p.placeId,
      author: p.author?.initial ?? '',
      recommendation: p.recommendation,
      canEdit: p.canEditRecommendation,
      canDelete: p.canDelete,
    })),
  };
}
export const courseActions: CourseActions = {
  async search(id, query, signal, courseId, page) {
    const result = await apiRequest<{ places: Result[]; hasNext: boolean }>(
      room(id) + '/places/search',
      { signal, query: { query, courseId, page } },
    );
    return { items: result.places.map(toPlace), hasNext: result.hasNext };
  },
  async add(id, cid, p, recommendation) {
    await apiRequest(course(id, cid) + '/places', {
      method: 'POST',
      body: { kakaoPlaceId: p.sourceId, recommendation },
    });
  },
  async edit(id, cid, pid, recommendation) {
    await apiRequest(place(id, cid, pid) + '/recommendation', {
      method: 'PATCH',
      body: { recommendation },
    });
  },
  async remove(id, cid, pid) {
    await apiRequest(place(id, cid, pid), { method: 'DELETE' });
  },
  async setReference(id, p) {
    await apiRequest(
      room(id) + '/reference-place',
      p ? { method: 'PUT', body: { kakaoPlaceId: p.sourceId } } : { method: 'DELETE' },
    );
  },
};
