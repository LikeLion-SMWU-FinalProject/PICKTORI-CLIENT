import Image from 'next/image';
import type { ResultCourse } from '@/types/results';
import logo from '@/assets/picking/logo.png';
import food from '@/assets/results/food.svg';
import cafe from '@/assets/results/cafe.svg';
import play from '@/assets/results/play.svg';
import foodSmall from '@/assets/results/food-small.svg';
import cafeSmall from '@/assets/results/cafe-small.svg';
import playSmall from '@/assets/results/play-small.svg';
import drink from '@/assets/icons/category/drink.svg';
import etc from '@/assets/icons/category/etc.svg';
import yellow from '@/assets/results/yellow.svg';
import peach from '@/assets/results/peach.svg';
import blue from '@/assets/results/blue.svg';

export const categories = {
  food: { icon: food, small: foodSmall, pin: yellow, color: 'bg-primary-soft' },
  cafe: { icon: cafe, small: cafeSmall, pin: peach, color: 'bg-accent-soft' },
  play: { icon: play, small: playSmall, pin: blue, color: 'bg-sky' },
  drink: { icon: drink, small: drink, pin: blue, color: 'bg-[#e9f2e4]' },
  etc: { icon: etc, small: etc, pin: blue, color: 'bg-disabled' },
};

export function CategoryIcon({
  category,
  small = false,
}: {
  category: ResultCourse['category'];
  small?: boolean;
}) {
  const style = categories[category];
  return (
    <span
      className={
        'grid shrink-0 place-items-center ' +
        style.color +
        (small ? ' size-7 rounded-[7px]' : ' size-10 rounded-[10px]')
      }
    >
      <Image
        src={small ? style.small : style.icon}
        alt=""
        className={small ? 'size-[18.2px]' : ''}
      />
    </span>
  );
}

export function ResultLogo() {
  return (
    <div className="relative h-6 w-[68px] overflow-hidden">
      <Image
        alt="픽또리"
        src={logo}
        className="absolute top-[-10.63%] left-[-13.07%] h-[116.59%] w-[126.13%] max-w-none"
      />
    </div>
  );
}
