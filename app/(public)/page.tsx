import Link from 'next/link';
import { prisma } from '@/lib/db';
import { WhatsappButton } from '@/components/whatsapp-button';
import { ProductCard } from '@/components/product-card';
import { CategoryCard } from '@/components/category-card';
import { toCardProduct, CARD_SELECT } from '@/lib/product-card-props';
import { getSiteSettings } from '@/lib/site-settings';
import {
  ArrowIcon,
  BoltIcon,
  CheckIcon,
  ShieldIcon,
  TruckIcon,
  WhatsappIcon,
  DoorIcon,
  TileIcon,
  BathIcon,
} from '@/components/icons';

export const dynamic = 'force-dynamic';

const TRUST = [
  { Icon: ShieldIcon, label: 'Importé qualité', sub: 'Turquie · Italie · Espagne · Chine' },
  { Icon: BoltIcon, label: 'Réponse rapide', sub: "WhatsApp en moins d'une heure" },
  { Icon: TruckIcon, label: 'Livraison Dakar', sub: '24-48h sur stock' },
  { Icon: CheckIcon, label: 'Devis gratuit', sub: 'Conseil technique inclus' },
];

const ARGS = [
  ['01', 'Importation directe', "Turquie · Italie · Espagne · Chine. Pas d'intermédiaire, prix d'usine."],
  ['02', 'Stock à Dakar', 'Plus de 300 références prêtes à livrer depuis notre entrepôt.'],
  ['03', 'Devis WhatsApp', "Réponse en moins d'une heure ouvrée. Photos et conseil technique inclus."],
  ['04', 'Livraison chantier', 'Dakar et région. Devis livraison sur demande.'],
] as const;

const PROMISE = [
  {
    verb: 'Améliorer',
    target: 'votre habitat',
    body: 'Sécurité et isolation, du seuil à l’ouverture. Portes blindées, fenêtres double vitrage.',
    href: '/catalogue/portes',
    Icon: DoorIcon,
  },
  {
    verb: 'Optimiser',
    target: 'votre confort',
    body: 'Eau et hygiène maîtrisées au quotidien. WC suspendus, meubles vasques, receveurs extra-plats.',
    href: '/catalogue/sanitaires',
    Icon: BathIcon,
  },
  {
    verb: 'Sublimer',
    target: 'votre décor',
    body: 'Sols et finitions qui changent l’ambiance. Grès cérame effet marbre, parquet, mosaïques.',
    href: '/catalogue/carrelage',
    Icon: TileIcon,
  },
] as const;

const CAT_SLUGS = ['portes', 'fenetres', 'carrelage', 'sanitaires'] as const;

const HERO_MSG = 'Bonjour Coko-Home, je voudrais un devis.';
const CTA_MSG = 'Bonjour Coko-Home, je voudrais un devis pour mon chantier.';

/**
 * Sépare un titre multi-ligne (\n) en lignes, la dernière étant l'accent.
 * Si une seule ligne, retourne `{ before: [], accent: title }`.
 */
function splitTitle(title: string): { before: string[]; accent: string } {
  const lines = title.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return { before: [], accent: '' };
  if (lines.length === 1) return { before: [], accent: lines[0]! };
  const accent = lines.pop()!;
  return { before: lines, accent };
}

export default async function HomePage() {
  const [categories, featured, totalProducts, settings] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: { where: { isPublished: true } } } } },
    }),
    prisma.product.findMany({
      where: { isPublished: true, isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take: 4,
      select: CARD_SELECT,
    }),
    prisma.product.count({ where: { isPublished: true } }),
    getSiteSettings(),
  ]);

  const { before: titleBefore, accent: titleAccent } = splitTitle(settings.heroTitle);

  return (
    <>
      {/* HERO */}
      <section className="relative bg-charcoal text-white overflow-hidden min-h-[560px] sm:min-h-[640px]">
        <div
          className="absolute inset-0 bg-charcoal"
          style={{
            backgroundImage:
              'repeating-linear-gradient(135deg, transparent 0 14px, rgba(255,255,255,.04) 14px 15px)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.55) 50%, rgba(0,0,0,.2) 100%)',
          }}
        />
        <div className="ck-tape absolute top-0 left-0 right-0" />
        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-8 pt-20 pb-14 sm:pt-[90px] sm:pb-[70px] grid gap-10 lg:grid-cols-[1.4fr_1fr] items-end">
          <div>
            <div className="ck-eyebrow text-ocre">{settings.heroEyebrow}</div>
            <h1
              className="ck-display mt-4 text-white"
              style={{ fontSize: 'clamp(48px, 7vw, 96px)', fontWeight: 900 }}
            >
              {titleBefore.map((line, i) => (
                <span key={i}>
                  {line}
                  <br />
                </span>
              ))}
              <span className="text-ocre">{titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-lg text-base sm:text-[17px] leading-relaxed text-white/80">
              {settings.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-2 h-[54px] px-6 rounded bg-ocre text-white font-semibold text-base hover:bg-ocre-deep transition-colors"
              >
                Voir les produits
                <ArrowIcon size={18} />
              </Link>
              <WhatsappButton
                context="quote"
                message={HERO_MSG}
                className="inline-flex items-center gap-2 h-[54px] px-6 rounded bg-whatsapp text-white font-bold text-base hover:bg-[#1ebe5d] transition-colors"
              >
                <WhatsappIcon size={18} />
                Demander un devis
              </WhatsappButton>
            </div>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            {[
              [String(totalProducts), 'Références en stock'],
              ['<1h', 'Réponse WhatsApp'],
              ['24-48h', 'Livraison Dakar'],
            ].map(([n, l]) => (
              <div
                key={l}
                className="rounded backdrop-blur-md px-[18px] py-[14px] min-w-[220px]"
                style={{
                  background: 'rgba(244,241,236,.08)',
                  border: '1px solid rgba(244,241,236,.15)',
                }}
              >
                <div
                  className="font-display font-extrabold text-ocre leading-none text-[36px]"
                  style={{ fontStretch: '75%' }}
                >
                  {n}
                </div>
                <div className="font-mono text-[12px] text-white/70 mt-1 uppercase tracking-wider">
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST */}
      <div className="bg-charcoal text-paper py-7 border-t border-paper/10">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ Icon, label, sub }) => (
            <div key={label} className="flex items-center gap-3.5">
              <span className="text-ocre shrink-0">
                <Icon size={32} />
              </span>
              <div>
                <div
                  className="font-display font-bold uppercase text-[17px]"
                  style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
                >
                  {label}
                </div>
                <div className="text-xs text-paper/60 mt-0.5">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-8 py-14 sm:py-20">
        <div className="flex items-end justify-between gap-8 mb-9">
          <div>
            <div className="ck-eyebrow text-ocre">{'// 01 — Catégories'}</div>
            <h2
              className="ck-display mt-1.5 text-charcoal"
              style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}
            >
              Tout pour le
              <br className="hidden sm:inline" /> second œuvre.
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="hidden sm:inline-flex items-center gap-2 h-12 px-4 rounded border-[1.5px] border-charcoal text-charcoal font-semibold text-sm hover:bg-charcoal hover:text-paper transition-colors"
          >
            Voir tout le catalogue
            <ArrowIcon size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {categories
            .filter((c) => CAT_SLUGS.includes(c.slug as (typeof CAT_SLUGS)[number]))
            .map((c, i) => (
              <CategoryCard
                key={c.slug}
                slug={c.slug as (typeof CAT_SLUGS)[number]}
                name={c.name}
                count={c._count.products}
                code={`C-${String(i + 1).padStart(2, '0')}`}
              />
            ))}
        </div>
      </section>

      {/* PROMISE — slogan ternaire */}
      <section className="bg-charcoal text-paper">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-16 sm:py-20">
          <div className="ck-eyebrow text-ocre">{'// 02 — Notre promesse'}</div>
          <h2
            className="ck-display mt-1.5 text-paper"
            style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}
          >
            Améliorer. Optimiser.
            <br className="hidden sm:inline" /> <span className="text-ocre">Sublimer.</span>
          </h2>
          <p className="mt-3 text-paper/70 max-w-xl text-[15px] leading-relaxed">
            Trois verbes, un objectif : faire de votre chantier un lieu plus sûr, plus confortable,
            plus beau. Chaque catégorie de notre catalogue répond à l&apos;un de ces trois moments.
          </p>
          <div className="mt-10 grid gap-px md:grid-cols-3 bg-paper/10 border border-paper/10 rounded-[10px] overflow-hidden">
            {PROMISE.map(({ verb, target, body, href, Icon }, i) => (
              <Link
                key={verb}
                href={href}
                className="group bg-charcoal hover:bg-graphite px-7 py-9 flex flex-col gap-4 transition-colors min-h-[260px]"
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[13px] text-ocre font-semibold">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-ocre group-hover:scale-110 transition-transform">
                    <Icon size={36} />
                  </span>
                </div>
                <div>
                  <div
                    className="font-display font-extrabold uppercase text-[28px] leading-none"
                    style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
                  >
                    {verb}.
                  </div>
                  <div className="mt-1 font-mono text-[12px] text-paper/60 uppercase tracking-wider">
                    {target}
                  </div>
                </div>
                <p className="text-[14px] text-paper/70 leading-relaxed">{body}</p>
                <div className="mt-auto flex items-center gap-1.5 text-ocre text-[13px] font-semibold">
                  Voir le rayon
                  <ArrowIcon size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-4 sm:px-8 py-14 sm:py-20">
          <div className="mb-9">
            <div className="ck-eyebrow text-ocre">{'// 03 — Populaires'}</div>
            <h2
              className="ck-display mt-1.5 text-charcoal"
              style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}
            >
              Les plus demandés.
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-[18px]">
            {featured.map((p) => (
              <ProductCard key={p.id} product={toCardProduct(p)} />
            ))}
          </div>
        </section>
      )}

      {/* ARGS */}
      <div className="bg-paper-2 py-14 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 mb-9">
          <div className="ck-eyebrow text-ocre">{'// 04 — Pourquoi nous'}</div>
          <h2
            className="ck-display mt-1.5 text-charcoal"
            style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}
          >
            Pourquoi
            <br />
            Coko-Home.
          </h2>
        </div>
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <div className="grid gap-px sm:grid-cols-2 lg:grid-cols-4 bg-paper-3 border border-paper-3 rounded-[10px] overflow-hidden">
            {ARGS.map(([n, t, d]) => (
              <div
                key={n}
                className="bg-white px-6 py-8 flex flex-col gap-2.5 min-h-[220px]"
              >
                <div className="font-mono text-[13px] text-ocre font-semibold">{n}</div>
                <div
                  className="font-display font-extrabold uppercase text-[22px]"
                  style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
                >
                  {t}
                </div>
                <div className="text-sm text-steel leading-relaxed">{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BIG CTA */}
      <div className="relative bg-charcoal text-paper py-16 sm:py-[90px] overflow-hidden">
        <div className="ck-tape absolute top-0 left-0 right-0" />
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 grid gap-10 lg:grid-cols-[1.6fr_1fr] items-center">
          <div>
            <div className="ck-eyebrow text-ocre">{'// Devis gratuit'}</div>
            <h2
              className="ck-display mt-3 text-paper"
              style={{ fontSize: 'clamp(36px, 5.5vw, 80px)', fontWeight: 900 }}
            >
              Décrivez votre chantier.
              <br />
              On chiffre tout.
            </h2>
            <p className="mt-4 text-base text-paper/70 max-w-xl">
              Envoyez vos plans, photos ou simplement votre besoin. Notre équipe vous répond en
              moins d&apos;une heure ouvrée sur WhatsApp.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <WhatsappButton
              context="quote"
              message={CTA_MSG}
              className="inline-flex items-center justify-center gap-2 h-14 px-6 rounded bg-whatsapp text-white font-bold text-base hover:bg-[#1ebe5d] transition-colors"
            >
              <WhatsappIcon size={20} />
              Demander un devis WhatsApp
            </WhatsappButton>
            <Link
              href="/devis"
              className="inline-flex items-center justify-center h-14 px-6 rounded border-[1.5px] border-paper/40 text-paper font-semibold text-base hover:bg-paper/10 transition-colors"
            >
              Formulaire détaillé
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
