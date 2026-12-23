import Image from 'next/image';
import logo from '@/assets/images/pickttory_logo.png';

export default function Logo() {
  return <Image src={logo} alt="픽또리" width={68} loading="eager" className="shrink-0" />;
}
