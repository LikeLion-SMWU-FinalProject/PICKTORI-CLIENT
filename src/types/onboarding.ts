export type NewRoom = {
  name: string;
  date: string | null; // YYYY-MM-DD
  region: string | null;
  nickname: string;
  pin: string;
};

export type CreatedRoom = { inviteUrl: string; capacity: number };

export type InvitePreview = {
  name: string;
  hostName: string;
  date: string | null; // YYYY-MM-DD
  region: string | null;
  memberNames: string[];
  capacity: number;
  completed: boolean;
  returning: boolean;
};

export type EnterRequest = { mode: 'join' | 'rejoin'; nickname: string; pin: string };

export type EnterResult =
  | { type: 'entered' }
  | { type: 'mismatch'; failCount: number }
  | { type: 'locked'; until: number }
  | { type: 'full' }
  | { type: 'completed' };

export type InviteActions = {
  /** 없는 링크면 null, 네트워크 오류면 reject */
  getInvite: (code: string) => Promise<InvitePreview | null>;
  enterRoom: (code: string, request: EnterRequest) => Promise<EnterResult>;
};
