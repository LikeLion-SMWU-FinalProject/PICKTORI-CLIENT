const colors = ['bg-primary', 'bg-sky', 'bg-accent-soft', 'bg-disabled'];

/** 참여자 목록 */
export default function AvatarStack({ names }: { names: string[] }) {
  return (
    <ul className="flex">
      {names.map((name, i) => (
        <li
          key={i}
          aria-label={name}
          className={`text-caption-strong border-surface -ml-2 grid size-7 place-items-center rounded-full border-2 first:ml-0 ${colors[i % colors.length]}`}
        >
          {name.slice(0, 1)}
        </li>
      ))}
    </ul>
  );
}
