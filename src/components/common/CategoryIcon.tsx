import Image from 'next/image';
import food from '@/assets/icons/category/food.svg';
import cafe from '@/assets/icons/category/cafe.svg';
import play from '@/assets/icons/category/play.svg';
import drink from '@/assets/icons/category/drink.svg';
import etc from '@/assets/icons/category/etc.svg';

const categories = {
  food: { label: '식당', icon: food, color: 'bg-primary-soft' },
  cafe: { label: '카페', icon: cafe, color: 'bg-accent-soft' },
  play: { label: '놀거리', icon: play, color: 'bg-sky' },
  drink: { label: '술집', icon: drink, color: 'bg-[#e9f2e4]' },
  etc: { label: '기타', icon: etc, color: 'bg-disabled' },
};

export default function CategoryIcon({ type }: { type: keyof typeof categories }) {
  const { label, icon, color } = categories[type];
  return (
    <span className={`rounded-button grid size-13 shrink-0 place-items-center ${color}`}>
      <Image src={icon} alt={label} width={26} height={26} />
    </span>
  );
}
