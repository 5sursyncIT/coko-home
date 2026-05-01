import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { StockBadge } from '@/components/stock-badge';
import { ProductGallery } from '@/components/product-gallery';
import { ProductActions } from '@/components/product-actions';
import { ProductCard } from '@/components/product-card';
import { BoltIcon, ShieldIcon, TruckIcon } from '@/components/icons';
import { formatXof } from '@/lib/format';
import { parseImages } from '@/lib/product-image';
import { readDisplay } from '@/lib/product-display';
import { toCardProduct, CARD_SELECT } from '@/lib/product-card-props';

export const revalidate = 60;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://coko-home.sn';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!product || !product.isPublished) return {};
  const description = product.description.slice(0, 155);
  const images = parseImages(product.images);
  return {
    title: `${product.name} — ${product.category.name}`,
    description,
    openGraph: {
      title: product.name,
      description,
      images: images.map((i) => ({ url: i.url, alt: i.alt ?? product.name })),
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!product || !product.isPublished) notFound();

  const similar = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      isPublished: true,
      NOT: { id: product.id },
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
    select: CARD_SELECT,
  });

  const images = parseImages(product.images);
  const display = readDisplay(product.metadata);

  const jsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: images.map((i) => i.url),
    description: product.description,
    sku: product.sku ?? product.id,
    category: product.category.name,
    ...(product.originCountry && { brand: { '@type': 'Brand', name: product.originCountry } }),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'XOF',
      ...(product.priceXof !== null && { price: product.priceXof }),
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${SITE_URL}/produits/${product.slug}`,
    },
  };

  return (
    <article className="mx-auto max-w-[1320px] px-4 sm:px-8 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav className="font-mono text-[11px] uppercase tracking-wider text-steel mb-5">
        <Link href="/" className="hover:text-ocre">Accueil</Link>
        <span className="mx-2 text-paper-3">/</span>
        <Link href="/catalogue" className="hover:text-ocre">Catalogue</Link>
        <span className="mx-2 text-paper-3">/</span>
        <Link href={`/catalogue/${product.category.slug}`} className="hover:text-ocre">
          {product.category.name}
        </Link>
        <span className="mx-2 text-paper-3">/</span>
        <span className="text-charcoal">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:gap-12 lg:grid-cols-[1.2fr_1fr]">
        <ProductGallery
          images={images}
          productName={product.name}
          sku={product.sku}
          origin={product.originCountry}
        />

        <div>
          <div className="ck-eyebrow text-ocre">
            {product.sku ? `// ${product.sku}` : '// PRODUIT'}
          </div>
          <h1
            className="ck-display mt-2 text-charcoal"
            style={{ fontSize: 'clamp(28px, 3.5vw, 44px)' }}
          >
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-4 flex-wrap">
            <span
              className="font-display font-extrabold text-[36px] sm:text-[44px] leading-none"
              style={{ fontStretch: '75%' }}
            >
              {product.priceXof !== null ? formatXof(product.priceXof) : 'Sur devis'}
              {display.unit && (
                <span className="ml-1 text-base font-medium text-steel">{display.unit}</span>
              )}
            </span>
            <StockBadge stock={product.stock} threshold={product.stockThreshold} />
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-graphite whitespace-pre-line">
            {product.description}
          </p>

          {display.specs && display.specs.length > 0 && (
            <div className="mt-6 bg-paper rounded-lg px-4 py-1">
              {display.specs.map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between py-3 text-sm border-b border-paper-2 last:border-0"
                >
                  <span className="text-steel">{k}</span>
                  <span className="font-semibold">{v}</span>
                </div>
              ))}
            </div>
          )}

          <ProductActions
            product={{
              id: product.id,
              slug: product.slug,
              sku: product.sku,
              name: product.name,
              priceXof: product.priceXof,
              unit: display.unit ?? null,
            }}
          />

          <div className="mt-6 flex gap-5 flex-wrap text-[13px] text-steel">
            <span className="inline-flex items-center gap-1.5">
              <TruckIcon size={14} />
              Livraison 24-48h Dakar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldIcon size={14} />
              Garantie 2 ans
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BoltIcon size={14} />
              Réponse {'<'} 1h
            </span>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <div className="ck-eyebrow text-ocre">{'// Produits similaires'}</div>
          <h2
            className="ck-display mt-1.5 text-charcoal text-[28px] sm:text-[36px]"
          >
            Dans la même catégorie.
          </h2>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-[18px]">
            {similar.map((p) => (
              <ProductCard key={p.id} product={toCardProduct(p)} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
