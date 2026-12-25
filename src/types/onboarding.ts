export type NewRoom = {
  name: string;
  date: string | null; // YYYY-MM-DD
  region: string | null;
  nickname: string;
  pin: string;
};

export type CreatedRoom = { id: string };

export type InvitePreview = {
  name: string;
  date: string | null; // YYYY-MM-DD
  region: string | null;
  memberCount: number;
  capacity: number;
  restriction: 'full' | 'completed' | 'picking' | null;
};

export type EnterRequest = { mode: 'join' | 'rejoin'; nickname: string; pin: string };

export type EnterResult =
  | { type: 'entered'; roomId: string }
  | { type: 'mismatch' }
  | { type: 'locked'; until: number }
  | { type: 'missing' };

export type InviteActions = {
  /** 없는 링크면 null, 네트워크 오류면 reject */
  getInvite: (code: string) => Promise<InvitePreview | null>;
  enterRoom: (code: string, request: EnterRequest) => Promise<EnterResult>;
};
