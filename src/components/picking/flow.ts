import type { PickingCourse, PickingResult } from '@/types/picking';

export function startMode(courses: Pick<PickingCourse, 'places'>[]) {
  if (!courses.length || courses.some((c) => !c.places.length)) return 'blocked';
  return courses.every((c) => c.places.length === 1) ? 'confirm' : 'configure';
}

export function votingCourses(courses: PickingCourse[]) {
  return courses.filter((c) => c.method === 'vote' && c.places.length > 1);
}

// 결과 배열의 수신 순서와 무관하게 방에서 정한 코스 순서를 사용한다.
export function drawQueue(courses: PickingCourse[], results: PickingResult[]) {
  return courses.flatMap((course) => {
    const result = results.find((r) => r.courseId === course.id);
    const draw = result?.draw;
    if (!draw || course.places.length < 2) return [];
    const candidates = course.places.filter((p) => draw.candidateIds.includes(p.id));
    const winner = candidates.findIndex((p) => p.id === result.winnerId);
    if (candidates.length < 2 || winner < 0) return [];
    return [{ course, reason: draw.reason, candidates, winner }];
  });
}
