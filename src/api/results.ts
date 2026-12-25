import type { Id } from '@/types/room';
import type { SharedResult } from '@/types/results';
import { apiRequest, ApiError } from './client';
import { categories } from './roomMain';

type ResultResponse = {
  name: string;
  meetingDate: string | null;
  region: string | null;
  courses: {
    courseId?: number;
    name: string;
    type: keyof typeof categories;
    displayOrder: number;
    selectedPlace: SharedResult['courses'][number]['place'] | null;
  }[];
};
type ParticipantResponse = ResultResponse & {
  memberCount: number;
  memberAvatars: { initial: string }[];
};
const path = (id: Id) => '/rooms/' + encodeURIComponent(id) + '/result';

function toResult(data: ResultResponse): SharedResult {
  return {
    name: data.name,
    date: data.meetingDate,
    region: data.region,
    courses: [...data.courses]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .flatMap((c) =>
        c.selectedPlace
          ? [
              {
                courseId: c.courseId ?? c.displayOrder,
                name: c.name,
                category: categories[c.type] ?? 'etc',
                place: c.selectedPlace,
              },
            ]
          : [],
      ),
  };
}
export async function fetchParticipantResult(id: Id, signal: AbortSignal) {
  const data = await apiRequest<ParticipantResponse>(path(id), { signal });
  return {
    result: toResult(data),
    memberCount: data.memberCount,
    members: data.memberAvatars.map(({ initial }, id) => ({ id, name: initial })),
  };
}
export async function fetchSharedResult(code: string, signal: AbortSignal) {
  if (!/^[\w-]+$/.test(code)) throw new ApiError(400, 'INVALID_LINK', '공유 링크를 확인해 주세요.');
  const data = await apiRequest<ResultResponse>('/shared-results/' + encodeURIComponent(code), {
    signal,
  });
  return { result: toResult(data) };
}
export async function createShareLink(id: Id) {
  const { shareUrl } = await apiRequest<{ shareUrl: string }>(path(id) + '/share-link', {
    method: 'POST',
  });
  const url = new URL(shareUrl, window.location.origin);
  if (!/^\/results\/[\w-]+$/.test(url.pathname)) throw new Error('Invalid result link');
  return new URL(url.pathname, window.location.origin).href;
}
