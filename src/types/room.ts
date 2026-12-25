// 화면용 모델. 서버 응답 필드와 인증 방식은 API 어댑터에서 변환한다.
export type Id = string | number;
export type Member = { id: Id; name: string; isHost: boolean };
export type Course = { id: Id; name: string; placeCount: number };
export type Room = {
  id: Id;
  name: string;
  date: string | null; // YYYY-MM-DD
  region: string | null;
  inviteUrl: string | null;
  capacity: number;
};

export type RoomActions = {
  updateDetails: (roomId: Id, changes: { date: string } | { region: string }) => Promise<void>;
  renameRoom: (roomId: Id, name: string) => Promise<void>;
  listMembers: (roomId: Id, signal: AbortSignal) => Promise<Member[]>;
  renameCourse: (roomId: Id, courseId: Id, name: string) => Promise<void>;
  deleteCourse: (roomId: Id, courseId: Id) => Promise<void>;
  shareKakao?: (url: string) => Promise<void>;
};
export type RoomSheetTarget =
  | { kind: 'manage' | 'date' | 'region' }
  /** created: 방을 만든 직후 */
  | { kind: 'invite'; created?: boolean }
  | { kind: 'course'; course: Course };
