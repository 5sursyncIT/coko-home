import Image from 'next/image';

interface Props {
  /** When true, used on a dark surface (footer) — adds a subtle white frame for contrast. */
  inverse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
}

const HEIGHTS = { sm: 32, md: 44, lg: 52 };
const RATIO = 1407 / 576; // intrinsic logo aspect ratio (transparent PNG)

export function Logo({ inverse = false, size = 'md', priority = false }: Props) {
  const h = HEIGHTS[size];
  const w = Math.round(h * RATIO);
  return (
    <div
      className={`inline-flex ${
        inverse ? 'bg-white/95 rounded px-2 py-1' : ''
      }`}
      style={{ height: inverse ? h + 8 : h }}
    >
      <Image
        src="/uploads/logo.png"
        alt="Coko-Home — Le second œuvre africain"
        width={w}
        height={h}
        priority={priority}
        className="h-full w-auto block"
        sizes={`${w}px`}
      />
    </div>
  );
}
