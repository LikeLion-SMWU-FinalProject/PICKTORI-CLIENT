import Image, { type StaticImageData } from 'next/image';
import plus from '@/assets/icons/onboarding/plus.svg';

type Props = {
  label: string;
  value: string | null;
  icon: StaticImageData;
  onClick: () => void;
};

/** 날짜/지역 선택 칩 - 비어 있으면 점선, 선택하면 값 노출 */
export default function DetailChip({ label, value, icon, onClick }: Props) {
  return (
    <button
      type="button"
      aria-label={value ? `${label} 수정: ${value}` : `${label} 추가`}
      onClick={onClick}
      className={`text-caption rounded-pill flex min-h-8 max-w-full items-center px-2.5 py-1.5 ${
        value
          ? 'bg-primary-soft gap-1'
          : 'bg-surface text-text-muted border-control-border gap-0.5 border border-dashed'
      }`}
    >
      <Image src={value ? icon : plus} alt="" />
      <span className="truncate">{value ?? label}</span>
    </button>
  );
}
