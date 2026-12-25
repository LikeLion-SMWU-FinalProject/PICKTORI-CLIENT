import Image, { type StaticImageData } from 'next/image';

/** [바텀시트] 상단의 마스코트 + 제목 */
export default function SheetIntro({
  image,
  title,
  subtitle,
}: {
  image: StaticImageData;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <Image
        width={88}
        height={88}
        src={image}
        alt=""
        draggable={false}
        className="pointer-events-none object-contain select-none"
      />
      <h2 className="text-h2 tracking-[-0.02em] break-all">{title}</h2>
      <p className="text-small text-text-muted">{subtitle}</p>
    </div>
  );
}
