import type { CourseActions, CoursePlace, SearchPlace } from './course';
import type { PickingCourse, Vote } from './picking';
import type { BallotResult, ResultCourse, ShareMessage } from './results';
import type { Id, Member, Room, RoomActions } from './room';

export type Method = NonNullable<PickingCourse['method']>;

export type RoomCourse = Omit<PickingCourse, 'places' | 'icon'> & {
  category: ResultCourse['category'];
  places: CoursePlace[];
};

/** collecting: 장소 모으기, picking: 고르는 중, completed: 약속 완성 */
export type Phase = 'collecting' | 'picking' | 'completed';

export type RoomState = {
  room: Room;
  phase: Phase;
  meId: Id;
  members: Member[];
  courses: RoomCourse[];
  reference: SearchPlace | null;
  /** 선택을 제출한 참여자 */
  votedIds: Id[];
  myVotes: Vote[];
  /** 고르기 시작 후에 들어온 참여자는 false (열람만 가능) */
  canPick: boolean;
  /** completed 상태에서만 채워진다. */
  results: BallotResult[];
};

export type RoomMainActions = RoomActions &
  CourseActions & {
    /** 없는 약속방이면 null, 네트워크 오류면 reject */
    getRoom: (roomId: Id) => Promise<RoomState | null>;
    start: (roomId: Id, methods: Record<string, Method>) => Promise<void>;
    vote: (roomId: Id, votes: Vote[]) => Promise<void>;
    close: (roomId: Id) => Promise<void>;
    addCourse: (roomId: Id, course: Pick<RoomCourse, 'name' | 'category'>) => Promise<void>;
    createShareLink: (roomId: Id) => Promise<string>;
    sendMessage: (message: ShareMessage) => Promise<void>;
  };
