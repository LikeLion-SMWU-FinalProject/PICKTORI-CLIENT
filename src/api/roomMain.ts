import type { Id, RoomActions } from '@/types/room';
import type { ResultCourse } from '@/types/results';
import { apiRequest } from './client';

export const categories = {
  RESTAURANT: 'food',
  CAFE: 'cafe',
  ACTIVITY: 'play',
  BAR: 'drink',
  OTHER: 'etc',
} as const satisfies Record<string, ResultCourse['category']>;

type RoomResponse = {
  roomId: number;
  name: string;
  meetingDate: string | null;
  region: string | null;
  status: 'COLLECTING' | 'PICKING' | 'FINALIZING' | 'COMPLETED';
  memberCount: number;
  maxMembers: number;
  memberAvatars: { initial: string }[];
  me: { memberId: number; role: string };
  inviteUrl: string | null;
  canInvite: boolean;
  canStartPicking: boolean;
  allCoursesHaveSinglePlace: boolean;
  canAddCourse: boolean;
  canManageCourses: boolean;
  courses: {
    courseId: number;
    name: string;
    type: keyof typeof categories;
    displayOrder: number;
    placeCount: number;
  }[];
};
type MemberList = { members: { memberId: number; nickname: string; role: string }[] };
const roomPath = (id: Id) => '/rooms/' + encodeURIComponent(id);

export async function fetchRoom(id: Id, signal?: AbortSignal) {
  const data = await apiRequest<RoomResponse>(roomPath(id), { signal });
  const code = data.inviteUrl?.match(/\/(?:invitations|r)\/([^/?#]+)/)?.[1];
  return {
    room: {
      id: data.roomId,
      name: data.name,
      date: data.meetingDate,
      region: data.region,
      capacity: data.maxMembers,
      inviteUrl: code && data.canInvite ? new URL('/r/' + code, window.location.origin).href : null,
    },
    status: data.status,
    canStartPicking:
      data.status === 'COLLECTING' && data.me.role === 'HOST' && data.canStartPicking,
    allSingle: data.allCoursesHaveSinglePlace,
    canAddCourse: data.status === 'COLLECTING' && data.canAddCourse,
    canManageCourses: data.status === 'COLLECTING' && data.canManageCourses,
    isHost: data.me.role === 'HOST',
    memberCount: data.memberCount,
    initials: data.memberAvatars.map((a) => a.initial),
    courses: [...data.courses]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((c) => ({
        id: c.courseId,
        name: c.name,
        category: categories[c.type] ?? 'etc',
        placeCount: c.placeCount,
      })),
  };
}
export type LiveRoomData = Awaited<ReturnType<typeof fetchRoom>>;

export const managementActions: Pick<RoomActions, 'updateDetails' | 'renameRoom' | 'listMembers'> =
  {
    async updateDetails(id, changes) {
      // 서버가 날짜와 지역을 함께 덮어쓰므로 편집하지 않은 필드도 최신 값으로 전달한다.
      const { room } = await fetchRoom(id);
      await apiRequest(roomPath(id), {
        method: 'PATCH',
        body: {
          meetingDate: 'date' in changes ? changes.date : room.date,
          region: 'region' in changes ? changes.region : room.region,
        },
      });
    },
    async renameRoom(id, name) {
      await apiRequest(roomPath(id) + '/name', { method: 'PATCH', body: { name } });
    },
    async listMembers(id, signal) {
      const { members } = await apiRequest<MemberList>(roomPath(id) + '/members', { signal });
      return members.map((m) => ({ id: m.memberId, name: m.nickname, isHost: m.role === 'HOST' }));
    },
  };
