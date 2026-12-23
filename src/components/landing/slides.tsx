import Image, { type StaticImageData } from 'next/image';
import link from '@/assets/landing/link.svg';
import food from '@/assets/landing/food.svg';
import crown from '@/assets/landing/crown.svg';
import roads from '@/assets/landing/roads.svg';
import route from '@/assets/landing/route.svg';
import pin from '@/assets/landing/pin.svg';
import cry from '@/assets/images/ttory/ttory_cry1.png';
import pick from '@/assets/images/ttory/ttory_pick1.png';
import yay from '@/assets/images/ttory/ttory_yay1.png';
import trophy from '@/assets/images/ttory/ttory_trophy1.png';

const links = [
  { url: 'naver.me/5Gx2kQ', y: 0.07, position: 'left-[5.5%] rotate-4' },
  { url: 'kko.to/aB9xQe', y: 0.21, position: 'left-[42.8%] -rotate-5' },
  { url: 'instagr.am/p/Cx7…', y: 0.8, position: 'left-[10.2%] -rotate-3' },
];

const bubbles = [
  { text: '여기 어때?', y: 0.02, position: 'left-[62.2%]' },
  { text: '다 좋아~', y: 0.56, position: 'left-[6%]' },
  { text: '음.. 모르겠다', y: 0.8, position: 'left-[60.7%]' },
  { text: '그래서 어디 가?', y: 1, position: 'left-[31.8%]' },
];

const top = (y: number) => ({ top: `calc((100% - 46px) * ${y})` });

const places = [
  { name: '성수 감자탕', info: '성수역 3분 · “국물 미쳤음”', color: 'bg-primary-soft', votes: 3 },
  { name: '을지 닭한마리', info: '을지로3가 · 웨이팅 없음', color: 'bg-accent-soft', votes: 1 },
  { name: '망원 파스타', info: '망원역 5분 · 분위기 최고', color: 'bg-sky', votes: 0 },
];

const card = 'rounded-card bg-surface shadow-card border';
const list = 'mt-[min(32px,3dvh)] shrink-0 px-5';

function Thumb({ color, size }: { color: string; size: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl ${color} ${size}`}>
      <Image src={food} alt="" />
    </span>
  );
}

function Mascot({ src, className }: { src: StaticImageData; className: string }) {
  return (
    <div className="relative mt-2.5 min-h-0 flex-1">
      <Image src={src} alt="" className={`absolute top-0 w-auto object-contain ${className}`} />
    </div>
  );
}

export function WorrySlide() {
  return (
    <div className="pointer-events-none relative mt-2.5 max-h-122.5 min-h-0 flex-1">
      {links.map(({ url, y, position }) => (
        <div
          key={url}
          style={top(y)}
          className={`bg-surface border-border shadow-card text-small text-text-muted absolute flex h-11 w-49 items-center gap-2 rounded-full border px-1.75 tracking-[-0.01em] ${position}`}
        >
          <span className="bg-sky grid size-7 place-items-center rounded-full">
            <Image src={link} alt="" />
          </span>
          {url}
        </div>
      ))}
      {bubbles.map(({ text, y, position }) => (
        <p
          key={text}
          style={top(y)}
          className={`bg-primary-soft text-small-strong rounded-card absolute rounded-bl-sm px-3.5 py-2.5 tracking-[-0.01em] whitespace-nowrap ${position}`}
        >
          {text}
        </p>
      ))}
      <Image
        src={cry}
        alt=""
        loading="eager"
        style={top(0.37)}
        className="absolute left-1/2 h-[min(160px,32%)] w-auto -translate-x-1/2"
      />
    </div>
  );
}

export function CompareSlide() {
  return (
    <>
      <ul className={`${list} space-y-2`}>
        {places.map(({ name, info, color }) => (
          <li
            key={name}
            className={`${card} border-border flex h-[clamp(68px,10dvh,84px)] items-center gap-3.5 pl-3.25`}
          >
            <Thumb color={color} size="size-[clamp(44px,6.6dvh,56px)]" />
            <div>
              <p className="text-body-strong tracking-[-0.01em]">{name}</p>
              <p className="text-caption text-text-muted mt-1">{info}</p>
            </div>
          </li>
        ))}
      </ul>
      <Mascot src={pick} className="right-2.5 h-[min(140px,100%)]" />
    </>
  );
}

export function DecideSlide() {
  return (
    <>
      <ul className={`${list} space-y-3`}>
        {places.map(({ name, color, votes }, i) => (
          <li
            key={name}
            className={`${card} flex h-[clamp(64px,9dvh,72px)] items-center gap-3 ${i === 0 ? 'border-primary-pressed border-2 pl-3' : 'border-border pl-3.25'}`}
          >
            <Thumb color={color} size="size-11" />
            <div className="flex-1">
              <div className="flex h-6 items-center gap-2.5 pr-6.5">
                <p className="text-body-strong flex-1 tracking-[-0.01em]">{name}</p>
                {i === 0 && <Image src={crown} alt="1위" />}
                <p className="text-small-strong w-6 tracking-[-0.01em]">{votes}표</p>
              </div>
              <div className="bg-disabled mt-2.5 mr-16.25 h-2 overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full rounded-full"
                  style={{ width: `${votes * 25}%` }}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Mascot src={yay} className="right-4 h-[min(150px,100%)]" />
    </>
  );
}

export function ResultSlide() {
  return (
    <div className="relative mx-5 mt-[min(42px,3dvh)] mb-8 flex max-h-101.5 min-h-0 flex-1 flex-col">
      <div className="rounded-dialog bg-surface flex min-h-0 flex-1 flex-col gap-2.5 p-4 shadow-[0_8px_24px_rgb(68_55_45/0.1)]">
        <CourseMap />
        <div className="shrink-0">
          <p className="text-h2 tracking-[-0.02em]">연말 송년회</p>
          <p className="text-caption text-text-muted mt-1">12/27 (일) · 성수</p>
        </div>
        <ol className="flex shrink-0 flex-col gap-2.5">
          <CourseItem order={1} name="성수 감자탕" row="bg-primary-soft" badge="bg-primary" />
          <CourseItem order={2} name="카페 어니언" row="bg-[#f7f2e6]" badge="bg-accent" />
        </ol>
      </div>
      <Image
        src={trophy}
        alt=""
        className="absolute -right-1.5 bottom-[calc(100%-16px)] h-[min(120px,14dvh)] w-auto"
      />
    </div>
  );
}

function CourseItem(props: { order: number; name: string; row: string; badge: string }) {
  return (
    <li className={`flex items-center gap-3 rounded-xl px-3 py-[min(12px,1.2dvh)] ${props.row}`}>
      <span
        className={`text-small-strong rounded-button grid size-7 place-items-center ${props.badge}`}
      >
        {props.order}
      </span>
      <span className="text-body-strong tracking-[-0.01em]">{props.name}</span>
    </li>
  );
}

/* TODO: 실제 지도 이미지로 교체 */
function CourseMap() {
  return (
    <div className="bg-sky rounded-card relative min-h-0 flex-1 overflow-hidden" aria-hidden="true">
      <Image src={roads} alt="" className="absolute inset-0 size-full" />
      <div className="absolute top-1/2 left-1/2 h-47.5 w-82.5 -translate-1/2">
        <Image src={route} alt="" className="absolute top-14.5 left-22" />
        {[
          { order: 1, position: 'top-10 left-[70px]' },
          { order: 2, position: 'top-[104px] left-[240px]' },
        ].map(({ order, position }) => (
          <div key={order} className={`absolute ${position}`}>
            <Image src={pin} alt="" />
            <span className="text-small-strong absolute inset-x-0 top-2 text-center">{order}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
