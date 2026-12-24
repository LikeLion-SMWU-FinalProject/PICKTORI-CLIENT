import type { CreatedRoom, InviteActions, NewRoom } from '@/types/onboarding';
import { ApiError, apiRequest } from './client';

type RoomInfo = {
  roomId: number;
  name: string;
  meetingDate: string | null;
  region: string | null;
  status: string;
  memberCount: number;
  maxMembers: number;
  canJoin: boolean;
  joinRestrictionReason: string | null;
};

type RoomLanding = Omit<RoomInfo, 'canJoin' | 'joinRestrictionReason'> & {
  inviteUrl: string | null;
  canInvite: boolean;
  memberAvatars: { initial: string }[];
  courses: { courseId: number; name: string; placeCount: number; displayOrder: number }[];
};

function invitationPath(code: string) {
  return '/rooms/invitations/' + encodeURIComponent(code);
}

export async function createRoom({
  name,
  nickname,
  pin,
  date,
  region,
}: NewRoom): Promise<CreatedRoom> {
  const result = await apiRequest<{ roomId: number }>('/rooms', {
    method: 'POST',
    body: { name, nickname, password: pin, meetingDate: date, region },
  });
  return { id: String(result.roomId) };
}

export const inviteActions: InviteActions = {
  async getInvite(code) {
    try {
      const data = await apiRequest<RoomInfo>(invitationPath(code));
      return {
        name: data.name,
        date: data.meetingDate,
        region: data.region,
        memberCount: data.memberCount,
        capacity: data.maxMembers,
        restriction: data.canJoin
          ? null
          : data.joinRestrictionReason === 'ROOM_FULL'
            ? 'full'
            : data.joinRestrictionReason === 'ROOM_COMPLETED'
              ? 'completed'
              : 'picking',
      };
    } catch (error) {
      if (error instanceof ApiError && error.code === 'ROOM_NOT_FOUND') return null;
      throw error;
    }
  },
  async enterRoom(code, { nickname, pin }) {
    try {
      // 서버가 방과 닉네임을 기준으로 신규 입장과 재입장을 구분한다.
      const result = await apiRequest<{ roomId: number }>(invitationPath(code) + '/join', {
        method: 'POST',
        body: { nickname, password: pin },
      });
      return { type: 'entered', roomId: String(result.roomId) };
    } catch (error) {
      if (error instanceof ApiError) {
        switch (error.code) {
          case 'ROOM_NOT_FOUND':
            return { type: 'missing' };
          case 'INVALID_PASSWORD':
            return { type: 'mismatch' };
          case 'ENTRY_LOCKED':
            return { type: 'locked', until: Date.now() + 60000 };
        }
      }
      throw error;
    }
  },
};

export async function getRoomLanding(id: string, signal: AbortSignal) {
  const data = await apiRequest<RoomLanding>('/rooms/' + encodeURIComponent(id), { signal });
  // 서버의 /invitations/{code}를 프론트 초대 경로로 변환한다.
  const code = data.inviteUrl?.match(/\/(?:invitations|r)\/([^/?#]+)/)?.[1];
  return { ...data, inviteUrl: code ? new URL('/r/' + code, window.location.origin).href : null };
}
