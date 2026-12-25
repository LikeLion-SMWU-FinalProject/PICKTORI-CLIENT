type Props = { count: number; index: number; onSelect: (index: number) => void };

export default function PageDots({ count, index, onSelect }: Props) {
  return (
    <div className="flex justify-center">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`${i + 1}번째 화면`}
          aria-current={i === index}
          onClick={() => onSelect(i)}
          className="flex h-6 items-center px-0.75"
        >
          <span
            className={`h-1.5 rounded-full transition-all duration-700 ${i === index ? 'bg-primary-pressed w-5' : 'bg-border w-1.5'}`}
          />
        </button>
      ))}
    </div>
  );
}
