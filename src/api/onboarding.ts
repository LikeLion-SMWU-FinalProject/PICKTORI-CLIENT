// 임시 API
//   /r/demo       처음 입장          /r/returning  재입장
//   /r/full       인원 초과          /r/done       완성된 약속
//   /r/missing    없는 링크          /r/offline    네트워크 오류
// 비밀번호: 1234
import type { CreatedRoom, InviteActions, NewRoom } from '@/types/onboarding';
import { addRoom } from './room';

const members = ['진하', '민지', '수아'];
const wait = () => new Promise((resolve) => setTimeout(resolve, 500));
let failCount = 0;
let lockedUntil = 0;

export async function createRoom(room: NewRoom): Promise<CreatedRoom> {
  await wait();
  return { id: addRoom(room) };
}

export const inviteActions: InviteActions = {
  async getInvite(code) {
    await wait();
    if (code === 'offline') throw new Error('offline');
    if (code === 'missing') return null;
    return {
      name: '연말 송년회',
      hostName: '진하',
      date: '2026-12-27',
      region: '성수',
      memberNames: code === 'full' ? [...members, '하늘', '도윤', '서준'] : members,
      capacity: 6,
      completed: code === 'done',
      returning: code === 'returning',
    };
  },
  async enterRoom(_code, { mode, nickname, pin }) {
    await wait();
    if (Date.now() < lockedUntil) return { type: 'locked', until: lockedUntil };
    const known = members.includes(nickname);
    if ((mode === 'join' && !known) || (known && pin === '1234')) {
      failCount = 0;
      return { type: 'entered' };
    }
    failCount += 1;
    if (failCount >= 5) {
      failCount = 0;
      lockedUntil = Date.now() + 60_000;
      return { type: 'locked', until: lockedUntil };
    }
    return { type: 'mismatch', failCount };
  },
};
