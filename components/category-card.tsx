import Link from 'next/link';
import Image from 'next/image';
import { CATEGORY_ICONS } from './icons';

interface Props {
  slug: 'portes' | 'fenetres' | 'carrelage' | 'sanitaires';
  name: string;
  count: number;
  code: string;
}

export function CategoryCard({ slug, name, count, code }: Props) {
  const Icon = CATEGORY_ICONS[slug];
  return (
    <Link
      href={`/catalogue/${slug}`}
      className="group relative flex flex-col justify-between aspect-[1/1.1] p-5 bg-white border border-paper-2 rounded-lg text-left overflow-hidden transition hover:-translate-y-0.5 hover:border-charcoal hover:shadow-[0_14px_30px_-12px_rgba(14,14,14,0.18)]"
    >
      <div className="absolute inset-0 z-0">
        <Image
          src={`/images/categories/${slug}.png`}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-transparent to-white/90" />
      </div>

      <div className="relative z-10 flex justify-between items-start">
        <span className="ck-stamp bg-white/80 backdrop-blur-sm">{code}</span>
        <span className="text-ocre bg-white/80 backdrop-blur-sm p-0.5 rounded">
          <Icon size={36} />
        </span>
      </div>
      <div className="relative z-10 bg-white/80 backdrop-blur-sm p-2 -mx-2 -mb-2 rounded">
        <div className="font-display font-extrabold uppercase text-[22px] leading-none" style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}>
          {name}
        </div>
        <div className="font-mono text-xs text-steel mt-1">{count} réf.</div>
      </div>
    </Link>
  );
}
