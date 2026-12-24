// 임시 API
//   방장   /rooms/empty  빈 약속방       /rooms/collect  장소 모으기
//         /rooms/demo  모든 코스 준비    /rooms/progress  진행 현황
//   참여자  /rooms/guest  시작 전        /rooms/pick  투표 전
//         /rooms/voted  제출 완료       /rooms/last  마지막 투표자 (결과, 룰렛 확인)
//         /rooms/late  시작 후 입장
//   공통   /rooms/done  약속 완성
import type { CoursePlace, SearchPlace } from '@/types/course';
import type { Vote } from '@/types/picking';
import type { BallotResult } from '@/types/results';
import type { NewRoom } from '@/types/onboarding';
import type { Id } from '@/types/room';
import type { Method, RoomCourse, RoomMainActions, RoomState } from '@/types/roomMain';

const wait = () => new Promise((resolve) => setTimeout(resolve, 300));
const names = ['진하', '민지', '수아', '하늘'];

function searchPlace(sourceId: string, name: string, i: number): SearchPlace {
  return {
    sourceId,
    name,
    category: '음식점',
    address: `서울 성동구 연무장길 ${i * 7 + 3}`,
    latitude: 37.5427 + i * 0.0011,
    longitude: 127.0544 + ((i * 3) % 5) * 0.0012,
    mapUrl: `https://map.kakao.com/link/search/${encodeURIComponent(name)}`,
  };
}
const catalog = [
  '성수 감자탕',
  '을지 칼국수',
  '망원 파스타',
  '카페 어니언',
  '대림창고',
  '성수 맥주집',
  '성수 볼링장',
].map((name, i) => searchPlace(`place-${i}`, name, i));

const notes = [
  '성수역 3분 · 국물 미쳤음',
  '을지로3가 · 웨이팅 없음',
  '망원역 5분 · 분위기 최고',
  '성수역 2분 · 빵이 맛있음',
  '성수역 6분 · 자리 넓음',
  '뚝섬역 4분 · 안주 푸짐',
  '서울숲 5분 · 단체 가능',
];

let sequence = 0;
function registered(source: SearchPlace, recommendation = '', canEdit = false): CoursePlace {
  sequence += 1;
  return {
    ...source,
    id: `p${sequence}`,
    author: canEdit ? '나' : names[sequence % 4],
    recommendation,
    canEdit,
  };
}
function course(
  id: string,
  name: string,
  category: RoomCourse['category'],
  indexes: number[],
  method?: Method,
): RoomCourse {
  return {
    id,
    name,
    category,
    method,
    places: indexes.map((i) => registered(catalog[i], notes[i])),
  };
}

const scenarios = [
  'empty',
  'collect',
  'demo',
  'progress',
  'guest',
  'pick',
  'voted',
  'last',
  'late',
  'done',
];
const rooms = new Map<Id, RoomState>();

function seed(id: string): RoomState {
  const host = ['empty', 'collect', 'demo', 'progress', 'done'].includes(id);
  const collecting = ['empty', 'collect', 'demo', 'guest'].includes(id);
  const meId = host ? 1 : 2;
  const courses =
    id === 'empty'
      ? []
      : id === 'collect'
        ? [course('c1', '일식당', 'food', [])]
        : [
            course('c1', '식당', 'food', [0, 1, 2], collecting ? undefined : 'vote'),
            course('c2', '2차 카페', 'cafe', [3, 4], collecting ? undefined : 'roulette'),
            course('c3', '술집', 'drink', [5]),
          ];
  const votedIds =
    collecting || id === 'late'
      ? []
      : id === 'progress' || id === 'voted'
        ? [1, 2]
        : id === 'last'
          ? [1, 3, 4]
          : [1, 3];
  const myVotes: Vote[] = votedIds.includes(meId)
    ? [{ courseId: 'c1', placeIds: [courses[0].places[0].id] }]
    : [];
  const state: RoomState = {
    room: {
      id,
      name: '연말 송년회',
      date: id === 'empty' || id === 'collect' ? null : '2026-12-27',
      region: id === 'empty' || id === 'collect' ? null : '성수',
      inviteUrl: null,
      capacity: 6,
    },
    phase: collecting ? 'collecting' : 'picking',
    meId,
    members: names.map((name, i) => ({ id: i + 1, name, isHost: i === 0 })),
    courses,
    reference: null,
    votedIds,
    myVotes,
    canPick: id !== 'late',
    results: [],
  };
  if (id === 'late') state.votedIds = [1, 3];
  if (id === 'done') complete(state);
  return state;
}

/** 방 만들기에서 입력한 내용으로 빈 약속방을 추가한다. */
export function addRoom({ name, date, region, nickname }: NewRoom) {
  const id = `new-${rooms.size + 1}-${Date.now()}`;
  const state = seed('empty');
  state.room = { ...state.room, id, name, date, region };
  state.members = [{ id: state.meId, name: nickname, isHost: true }];
  rooms.set(id, state);
  return id;
}

function find(roomId: Id) {
  let state = rooms.get(roomId);
  if (!state && scenarios.includes(String(roomId))) {
    state = seed(String(roomId));
    rooms.set(roomId, state);
  }
  return state;
}

/** 저장 전 지연을 준 뒤 방 상태를 변경한다. */
async function update(roomId: Id, change: (state: RoomState) => void) {
  await wait();
  const state = find(roomId);
  if (!state) throw new Error('room not found');
  change(state);
}

function editCourse(roomId: Id, courseId: Id, change: (course: RoomCourse) => void) {
  return update(roomId, (state) => {
    const target = state.courses.find((c) => c.id === courseId);
    if (state.phase !== 'collecting' || !target) throw new Error('course is locked');
    change(target);
  });
}

function complete(state: RoomState) {
  const voterCount = state.votedIds.length;
  state.phase = 'completed';
  state.results = state.courses.map((c): BallotResult => {
    const base = { courseId: c.id, name: c.name, category: c.category };
    const places = c.places.map(({ id, name }) => ({ id, name }));
    if (places.length === 1) return { ...base, method: 'auto', places, winnerId: places[0].id };
    if (c.method === 'roulette') {
      const candidateIds = places.map((p) => p.id);
      const winnerId = candidateIds[candidateIds.length - 1];
      return {
        ...base,
        method: 'roulette',
        places,
        winnerId,
        draw: { reason: 'roulette', candidateIds },
      };
    }
    // 내 선택을 반영하고, 다른 참여자의 표는 첫 번째 장소에 모은다.
    const mine = state.myVotes.find((v) => v.courseId === c.id)?.placeIds ?? [];
    const counted = places.map((place, i) => ({
      ...place,
      votes: (mine.includes(place.id) ? 1 : 0) + (i === 0 ? Math.max(0, voterCount - 1) : 0),
    }));
    const top = Math.max(...counted.map((p) => p.votes));
    const leaders = counted.filter((p) => p.votes === top).map((p) => p.id);
    return {
      ...base,
      method: 'vote',
      voterCount,
      places: counted,
      winnerId: leaders[0],
      ...(leaders.length > 1 && { draw: { reason: 'tie' as const, candidateIds: leaders } }),
    };
  });
}

export const roomActions: RoomMainActions = {
  async getRoom(roomId) {
    await wait();
    const state = find(roomId);
    if (!state) return null;
    state.room.inviteUrl = `${window.location.origin}/r/demo`;
    return structuredClone(state);
  },
  start: (roomId, methods) =>
    update(roomId, (state) => {
      state.courses = state.courses.map((c) => ({ ...c, method: methods[String(c.id)] }));
      state.phase = 'picking';
      // 투표할 코스가 없으면 바로 확정한다.
      if (!state.courses.some((c) => c.method === 'vote' && c.places.length > 1)) complete(state);
    }),
  vote: (roomId, votes) =>
    update(roomId, (state) => {
      if (state.phase !== 'picking' || !state.canPick) throw new Error('voting is closed');
      state.myVotes = votes;
      if (!state.votedIds.includes(state.meId)) state.votedIds.push(state.meId);
      if (state.votedIds.length === state.members.length) complete(state);
    }),
  close: (roomId) =>
    update(roomId, (state) => {
      if (!state.votedIds.length) throw new Error('no votes');
      complete(state);
    }),
  addCourse: (roomId, { name, category }) =>
    update(roomId, (state) => {
      if (state.phase !== 'collecting') throw new Error('course is locked');
      sequence += 1;
      state.courses.push({ id: `added-${sequence}`, name, category, places: [] });
    }),
  updateDetails: (roomId, changes) => update(roomId, (state) => Object.assign(state.room, changes)),
  renameRoom: (roomId, name) =>
    update(roomId, (state) => {
      state.room.name = name;
    }),
  async listMembers(roomId) {
    await wait();
    return structuredClone(find(roomId)?.members ?? []);
  },
  renameCourse: (roomId, courseId, name) =>
    editCourse(roomId, courseId, (c) => {
      c.name = name;
    }),
  deleteCourse: (roomId, courseId) =>
    update(roomId, (state) => {
      if (state.phase !== 'collecting') throw new Error('course is locked');
      state.courses = state.courses.filter((c) => c.id !== courseId);
    }),
  async search(_roomId, query) {
    await wait();
    return catalog.filter((p) => p.name.includes(query.trim()));
  },
  add: (roomId, courseId, place, recommendation) =>
    editCourse(roomId, courseId, (c) => {
      c.places.push(registered(place, recommendation, true));
    }),
  edit: (roomId, courseId, placeId, recommendation) =>
    editCourse(roomId, courseId, (c) => {
      c.places = c.places.map((p) => (p.id === placeId ? { ...p, recommendation } : p));
    }),
  remove: (roomId, courseId, placeId) =>
    editCourse(roomId, courseId, (c) => {
      c.places = c.places.filter((p) => p.id !== placeId);
    }),
  setReference: (roomId, place) =>
    update(roomId, (state) => {
      state.reference = place;
    }),
  async createShareLink() {
    await wait();
    return `${window.location.origin}/r/done`;
  },
  // 카카오톡 SDK 연동 전까지는 메시지를 클립보드에 복사한다.
  async sendMessage({ title, url }) {
    await navigator.clipboard.writeText(`${title} ${url}`);
  },
};
