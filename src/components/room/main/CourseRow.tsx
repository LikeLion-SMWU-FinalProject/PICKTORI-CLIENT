import Image from 'next/image';
import CategoryIcon from '@/components/common/CategoryIcon';
import more from '@/assets/picking/course-more.svg';
import right from '@/assets/picking/right.svg';

type Props = {
  category: Parameters<typeof CategoryIcon>[0]['type'];
  title: string;
  caption: string;
  /** 정해진 항목은 회색 카드 */
  decided?: boolean;
  underline?: boolean;
  onOpen?: () => void;
  onMenu?: () => void;
};

export default function CourseRow(props: Props) {
  const { category, title, caption, decided, underline, onOpen, onMenu } = props;
  return (
    <li
      className={`rounded-card flex items-center gap-2.5 pr-4 pl-3.5 ${decided ? 'bg-disabled' : 'border-border bg-surface shadow-card border'}`}
    >
      <button
        type="button"
        onClick={onOpen}
        disabled={!onOpen}
        className="flex min-w-0 flex-1 items-center gap-2.5 py-3.5 text-left"
      >
        <CategoryIcon type={category} />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-body-strong truncate">{title}</span>
          <span className={`text-caption text-text-muted ${underline ? 'underline' : ''}`}>
            {caption}
          </span>
        </span>
      </button>
      {onMenu && (
        <button
          type="button"
          aria-label={`${title} 관리`}
          onClick={onMenu}
          className="grid size-8 shrink-0 place-items-center"
        >
          <Image src={more} alt="" />
        </button>
      )}
      {onOpen && <Image src={right} alt="" aria-hidden className="shrink-0" />}
    </li>
  );
}
