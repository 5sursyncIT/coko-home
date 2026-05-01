import Image from 'next/image';

interface Props {
  /** When true, used on a dark surface (footer) — switches to the white-variant logo. */
  inverse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
}

const HEIGHTS = { sm: 32, md: 44, lg: 52 };
const RATIO_NAVY = 1407 / 576;
const RATIO_WHITE = 1207 / 501;

export function Logo({ inverse = false, size = 'md', priority = false }: Props) {
  const h = HEIGHTS[size];
  const ratio = inverse ? RATIO_WHITE : RATIO_NAVY;
  const w = Math.round(h * ratio);
  const src = inverse ? '/uploads/logo_footer.png' : '/uploads/logo.png';
  return (
    <div className="inline-flex" style={{ height: h }}>
      <Image
        src={src}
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
