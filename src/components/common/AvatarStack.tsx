const colors = ['bg-primary', 'bg-sky', 'bg-accent-soft', 'bg-disabled'];
const sizes = {
  sm: 'text-caption-strong border-surface size-7',
  md: 'text-small-strong border-background size-8',
};

type Props = {
  names: string[];
  size?: keyof typeof sizes;
  dimmed?: boolean[];
};

/** 참여자 목록 */
export default function AvatarStack({ names, size = 'sm', dimmed }: Props) {
  return (
    <ul className="flex">
      {names.map((name, i) => (
        <li
          key={i}
          aria-label={name}
          className={`-ml-2 grid place-items-center rounded-full border-2 first:ml-0 ${sizes[size]} ${colors[i % colors.length]} ${dimmed?.[i] ? 'opacity-35' : ''}`}
        >
          {name.slice(0, 1)}
        </li>
      ))}
    </ul>
  );
}
