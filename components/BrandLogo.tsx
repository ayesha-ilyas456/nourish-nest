import Image from 'next/image';

type BrandLogoProps = {
  size?: number;
  className?: string;
};

export default function BrandLogo({ size = 96, className = '' }: BrandLogoProps) {
  return (
    <Image
      src="/nourish-nest-logo.jpeg"
      alt="Nourish Nest by Bano"
      width={size}
      height={size}
      className={`shrink-0 rounded-full object-contain ${className}`}
    />
  );
}
