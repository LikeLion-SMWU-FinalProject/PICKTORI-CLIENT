import type { PickingCourse, Vote } from '@/types/picking';
import type { BallotResult } from '@/types/results';
import type { Method } from '@/types/roomMain';
import type { Id } from '@/types/room';
import { apiRequest } from './client';
import { categories, type LiveRoomData } from './roomMain';

type Status = LiveRoomData['status'];
type Course = {
  courseId: number;
  name: string;
  type: keyof typeof categories;
  displayOrder: number;
};
type Decision = 'AUTO' | 'VOTE' | 'ROULETTE';
type Progress = {
  status: Status;
  participantCount: number;
  submittedCount: number;
  unsubmittedNicknames: string[];
  me: { submitted: boolean; canSubmitVote: boolean };
  canClose: boolean;
  canRequestVote: boolean;
  roomUrl: string;
  courses: { courseId: number; decisionMethod: Decision; status: string }[];
};
type Ballot = {
  status: Status;
  canEdit: boolean;
  votes: Vote[];
  votingCourses: (Course & {
    places: { placeId: number; name: string; dong: string | null; recommendation: string }[];
  })[];
};
type Results = {
  submittedCount: number;
  courses: (Course & {
    decisionMethod: Decision;
    confirmationReason: string;
    selectedPlaceId: number;
    rouletteCandidatePlaceIds: number[];
    places: { placeId: number; name: string; voteCount: number }[];
  })[];
};
const path = (id: Id) => '/rooms/' + encodeURIComponent(id);
export function startPicking(id: Id, methods: Record<string, Method>) {
  const courseMethods = Object.entries(methods).map(([key, value]) => ({
    courseId: Number(key),
    method: value.toUpperCase(),
  }));
  return apiRequest<{ status: Status }>(path(id) + '/picking/start', {
    method: 'POST',
    body: { courseMethods },
  });
}
export function submitVotes(id: Id, votes: Vote[]) {
  return apiRequest<{ status: Status }>(path(id) + '/votes/me', { method: 'PUT', body: { votes } });
}
export function closePicking(id: Id) {
  return apiRequest<{ status: Status }>(path(id) + '/picking/close', { method: 'POST' });
}
export function getProgress(id: Id, signal: AbortSignal) {
  return apiRequest<Progress>(path(id) + '/picking', { signal });
}
export async function getBallot(id: Id, signal: AbortSignal) {
  const data = await apiRequest<Ballot>(path(id) + '/votes/me', { signal });
  const courses: PickingCourse[] = data.votingCourses
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((c) => ({
      id: c.courseId,
      name: c.name,
      category: categories[c.type],
      icon: '',
      method: 'vote',
      places: c.places.map((p) => ({
        id: p.placeId,
        name: p.name,
        description: [p.dong, p.recommendation].filter(Boolean).join(' · '),
      })),
    }));
  return { courses, votes: data.votes, canEdit: data.status === 'PICKING' && data.canEdit };
}
export async function getPickingResults(id: Id, signal: AbortSignal): Promise<BallotResult[]> {
  const data = await apiRequest<Results>(path(id) + '/picking/results', { signal });
  return data.courses
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((c): BallotResult => {
      const common = {
        courseId: c.courseId,
        name: c.name,
        category: categories[c.type] ?? 'etc',
        winnerId: c.selectedPlaceId,
      };
      const places = c.places.map((p) => ({ id: p.placeId, name: p.name, votes: p.voteCount }));
      const candidateIds = c.rouletteCandidatePlaceIds;
      switch (c.decisionMethod) {
        case 'AUTO':
          return { ...common, places, method: 'auto' };
        case 'ROULETTE':
          return {
            ...common,
            places,
            method: 'roulette',
            draw: { reason: 'roulette', candidateIds },
          };
        case 'VOTE':
          return {
            ...common,
            places,
            method: 'vote',
            voterCount: data.submittedCount,
            draw:
              c.confirmationReason === 'VOTE_TIE_ROULETTE'
                ? { reason: 'tie', candidateIds }
                : undefined,
          };
      }
    });
}
export type PickingProgress = Awaited<ReturnType<typeof getProgress>>;
