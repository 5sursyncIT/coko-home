import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    slug: 'portes',
    name: 'Portes',
    sortOrder: 1,
    description:
      "Portes d'entrée blindées et portes intérieures importées. Turquie, Chine, finitions multiples.",
  },
  {
    slug: 'fenetres',
    name: 'Fenêtres',
    sortOrder: 2,
    description:
      'Fenêtres PVC double vitrage et baies vitrées aluminium. Turquie, Espagne. Performance thermique.',
  },
  {
    slug: 'carrelage',
    name: 'Carrelage',
    sortOrder: 3,
    description:
      'Grès cérame effet marbre, imitation parquet, mosaïques. Italie, Espagne, Turquie. Vendu au m².',
  },
  {
    slug: 'sanitaires',
    name: 'Sanitaires',
    sortOrder: 4,
    description:
      'WC suspendus, meubles vasques, receveurs de douche. Allemagne, Espagne, Italie.',
  },
];

// Stock helpers — match the design's "in" / "low" tags via numeric stock + threshold (5).
const IN = 25;
const LOW = 3;

const PLACEHOLDER = (seed) => {
  if (seed.includes('pt')) return '/images/categories/portes.png';
  if (seed.includes('fn')) return '/images/categories/fenetres.png';
  if (seed.includes('cr')) return '/images/categories/carrelage.png';
  if (seed.includes('sn')) return '/images/categories/sanitaires.png';
  return `https://picsum.photos/seed/${seed}/800/800`;
};

const PRODUCTS = [
  {
    sku: 'PT-2040-CHN',
    slug: 'porte-blindee-chataignier-210x90',
    name: 'Porte blindée Châtaignier 210×90',
    categorySlug: 'portes',
    priceXof: 185000,
    originCountry: 'Turquie',
    stock: IN,
    isFeatured: true,
    description:
      "Porte d'entrée blindée 3 points, finition placage châtaignier. Isolation phonique renforcée.",
    images: [{ url: PLACEHOLDER('coko-pt-2040'), alt: 'Porte blindée châtaignier', sort: 0 }],
    metadata: {
      dim: '210 × 90 cm',
      specs: [
        ['Dimensions', '210 × 90 cm'],
        ['Épaisseur', '70 mm'],
        ['Serrure', '3 points'],
        ['Origine', 'Turquie'],
        ['Garantie', '2 ans'],
      ],
    },
  },
  {
    sku: 'PT-COUL-WG',
    slug: 'porte-coulissante-verre-depoli-210x80',
    name: 'Porte coulissante verre dépoli 210×80',
    categorySlug: 'portes',
    priceXof: 95000,
    originCountry: 'Chine',
    stock: LOW,
    description:
      'Système coulissant aluminium, vitre dépolie 8 mm. Idéal séparation salon/cuisine.',
    images: [{ url: PLACEHOLDER('coko-pt-coul'), alt: 'Porte coulissante verre dépoli', sort: 0 }],
    metadata: {
      dim: '210 × 80 cm',
      specs: [
        ['Dimensions', '210 × 80 cm'],
        ['Verre', 'Dépoli 8 mm'],
        ['Rail', 'Aluminium 2.1 m'],
        ['Origine', 'Chine'],
      ],
    },
  },
  {
    sku: 'FN-DV-120',
    slug: 'fenetre-pvc-double-vitrage-120x100',
    name: 'Fenêtre PVC double vitrage 120×100',
    categorySlug: 'fenetres',
    priceXof: 78000,
    originCountry: 'Turquie',
    stock: IN,
    isFeatured: true,
    description:
      'Châssis PVC blanc, double vitrage 4/16/4, oscillo-battant. Performance thermique élevée.',
    images: [{ url: PLACEHOLDER('coko-fn-dv'), alt: 'Fenêtre PVC double vitrage', sort: 0 }],
    metadata: {
      dim: '120 × 100 cm',
      specs: [
        ['Dimensions', '120 × 100 cm'],
        ['Vitrage', '4/16/4 mm'],
        ['Profil', 'PVC 5 chambres'],
        ['Ouverture', 'Oscillo-battant'],
      ],
    },
  },
  {
    sku: 'FN-ALU-BAY',
    slug: 'baie-vitree-aluminium-300x210',
    name: 'Baie vitrée aluminium 3 m',
    categorySlug: 'fenetres',
    priceXof: 285000,
    originCountry: 'Espagne',
    stock: IN,
    description:
      'Baie coulissante 2 vantaux, profilé aluminium gris anthracite, vitrage trempé.',
    images: [{ url: PLACEHOLDER('coko-fn-bay'), alt: 'Baie vitrée aluminium', sort: 0 }],
    metadata: {
      dim: '300 × 210 cm',
      specs: [
        ['Dimensions', '300 × 210 cm'],
        ['Vantaux', '2'],
        ['Profil', 'Aluminium RAL 7016'],
        ['Origine', 'Espagne'],
      ],
    },
  },
  {
    sku: 'CR-MAR-60',
    slug: 'carrelage-marbre-calacatta-60x60',
    name: 'Carrelage marbre Calacatta 60×60',
    categorySlug: 'carrelage',
    priceXof: 12500,
    originCountry: 'Italie',
    stock: IN,
    isFeatured: true,
    description:
      'Grès cérame effet marbre Calacatta, finition polie brillante. Rectifié.',
    images: [{ url: PLACEHOLDER('coko-cr-mar'), alt: 'Carrelage marbre Calacatta', sort: 0 }],
    metadata: {
      dim: '60 × 60 cm · m²',
      unit: '/m²',
      specs: [
        ['Format', '60 × 60 cm'],
        ['Épaisseur', '10 mm'],
        ['Finition', 'Poli brillant'],
        ['Origine', 'Italie'],
        ['Pièces / m²', '2.78'],
      ],
    },
  },
  {
    sku: 'CR-WD-PIN',
    slug: 'carrelage-imitation-parquet-pin-20x120',
    name: 'Carrelage imitation parquet Pin',
    categorySlug: 'carrelage',
    priceXof: 7800,
    originCountry: 'Espagne',
    stock: IN,
    description: 'Grès cérame imitation bois, format planche. Antidérapant R10.',
    images: [{ url: PLACEHOLDER('coko-cr-wd'), alt: 'Carrelage imitation parquet', sort: 0 }],
    metadata: {
      dim: '20 × 120 cm · m²',
      unit: '/m²',
      specs: [
        ['Format', '20 × 120 cm'],
        ['Épaisseur', '9 mm'],
        ['Glissance', 'R10'],
        ['Origine', 'Espagne'],
      ],
    },
  },
  {
    sku: 'CR-MOZ-HEX',
    slug: 'mosaique-hexagone-noir-mat-30x30',
    name: 'Mosaïque hexagone noir mat',
    categorySlug: 'carrelage',
    priceXof: 9200,
    originCountry: 'Turquie',
    stock: LOW,
    description: 'Mosaïque hexagonale noir mat sur trame, idéale crédence ou douche.',
    images: [{ url: PLACEHOLDER('coko-cr-moz'), alt: 'Mosaïque hexagone noir mat', sort: 0 }],
    metadata: {
      dim: '30 × 30 cm · m²',
      unit: '/m²',
      specs: [
        ['Format', '30 × 30 cm'],
        ['Pose', 'Sur trame'],
        ['Origine', 'Turquie'],
      ],
    },
  },
  {
    sku: 'SN-WC-SUS',
    slug: 'wc-suspendu-complet',
    name: 'WC suspendu complet',
    categorySlug: 'sanitaires',
    priceXof: 145000,
    originCountry: 'Allemagne',
    stock: IN,
    isFeatured: true,
    description:
      'Pack WC suspendu : bâti-support, cuvette céramique sans bride, plaque de commande chromée.',
    images: [{ url: PLACEHOLDER('coko-sn-wc'), alt: 'WC suspendu complet', sort: 0 }],
    metadata: {
      dim: 'Bâti + cuvette',
      specs: [
        ['Type', 'Suspendu sans bride'],
        ['Bâti', '1.12 m'],
        ['Plaque', 'Chrome brillant'],
        ['Origine', 'Allemagne'],
      ],
    },
  },
  {
    sku: 'SN-LV-DBL',
    slug: 'meuble-vasque-double-120',
    name: 'Meuble vasque double 120 cm',
    categorySlug: 'sanitaires',
    priceXof: 168000,
    originCountry: 'Espagne',
    stock: IN,
    description:
      'Meuble salle de bain 2 tiroirs, plan vasque résine double bac, miroir LED inclus.',
    images: [{ url: PLACEHOLDER('coko-sn-lv'), alt: 'Meuble vasque double', sort: 0 }],
    metadata: {
      dim: '120 × 50 cm',
      specs: [
        ['Largeur', '120 cm'],
        ['Vasques', '2'],
        ['Tiroirs', '2 fermeture lente'],
        ['Miroir', 'LED tactile inclus'],
      ],
    },
  },
  {
    sku: 'SN-DCH-90',
    slug: 'receveur-douche-extra-plat-90x90',
    name: 'Receveur douche extra-plat 90×90',
    categorySlug: 'sanitaires',
    priceXof: 52000,
    originCountry: 'Italie',
    stock: IN,
    isFeatured: false,
    description: 'Receveur résine extra-plat 3 cm, finition pierre, antidérapant.',
    images: [{ url: PLACEHOLDER('coko-sn-dch'), alt: 'Receveur douche extra-plat', sort: 0 }],
    metadata: {
      dim: '90 × 90 cm',
      specs: [
        ['Dimensions', '90 × 90 cm'],
        ['Hauteur', '3 cm'],
        ['Matière', 'Résine Solid Surface'],
      ],
    },
  },
];

async function main() {
  console.log('Seeding categories...');
  const categoryBySlug = {};
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder, description: c.description },
      create: c,
    });
    categoryBySlug[c.slug] = cat;
  }

  console.log('Seeding products...');
  for (const p of PRODUCTS) {
    const { categorySlug, ...rest } = p;
    const data = {
      ...rest,
      categoryId: categoryBySlug[categorySlug].id,
      isPublished: true,
    };
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: data,
    });
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@coko-home.sn';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'changeme123';
  console.log(`Seeding admin user (${adminEmail})...`);
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, passwordHash, role: 'admin' },
    update: {},
  });

  console.log(
    `Done. ${CATEGORIES.length} categories, ${PRODUCTS.length} products, admin ready.`,
  );
  if (adminPassword === 'changeme123') {
    console.log('  ⚠️  Default admin password "changeme123" — change ASAP in production.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
