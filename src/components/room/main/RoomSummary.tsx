import Image from 'next/image';
import AvatarStack from '@/components/common/AvatarStack';
import calendar from '@/assets/picking/calendar.svg';
import more from '@/assets/picking/more.svg';
import pin from '@/assets/picking/pin.svg';
import type { RoomState } from '@/types/roomMain';
import { formatDate } from '@/utils/date';

type Props = {
  state: RoomState;
  /** 방장에게만 전달. 없으면 날짜와 지역은 읽기 전용 */
  onEdit?: (kind: 'manage' | 'date' | 'region') => void;
};

/** 약속 이름, 날짜, 지역, 참여자 */
export default function RoomSummary({ state, onEdit }: Props) {
  const { room, members, votedIds, phase } = state;
  const details = [
    {
      kind: 'date' as const,
      icon: calendar,
      text: room.date ? formatDate(room.date) : onEdit ? '날짜 추가' : '날짜 미정',
    },
    {
      kind: 'region' as const,
      icon: pin,
      text: room.region ?? (onEdit ? '지역 추가' : '지역 미정'),
    },
  ];
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-display tracking-[-0.03em] break-all">{room.name}</h1>
        {onEdit && (
          <button
            type="button"
            aria-label="약속방 관리"
            onClick={() => onEdit('manage')}
            className="grid size-8 shrink-0 place-items-center"
          >
            <Image src={more} alt="" />
          </button>
        )}
      </div>
      <div className="flex flex-col items-start gap-1.5">
        <div className="flex flex-wrap gap-3">
          {details.map(({ kind, icon, text }) => (
            <button
              key={kind}
              type="button"
              disabled={!onEdit}
              onClick={() => onEdit?.(kind)}
              className="text-small text-text-muted flex h-9 items-center gap-1.5 pr-2 font-medium"
            >
              <Image src={icon} alt="" />
              {text}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <AvatarStack
            size="md"
            names={members.slice(0, 4).map((m) => m.name)}
            dimmed={
              phase === 'picking' ? members.slice(0, 4).map((m) => !votedIds.includes(m.id)) : []
            }
          />
          <span className="text-body text-text-muted">{members.length}명 참여 중</span>
        </div>
      </div>
    </section>
  );
}
