# Mesure et SEO — Coko-Home

## Mesure de conversion

### Principe

WhatsApp étant le seul levier de conversion, mesurer le taux clic → devis → vente **est** la métrique business. Sans elle, impossible de piloter. Le tracking est donc first-class, pas optionnel.

### Événements collectés (table `whatsapp_events`)

| Contexte | Source | Champs spécifiques |
|---|---|---|
| `product` | bouton fiche produit | `product_id` |
| `quote` | bouton page devis | rattaché via `quote.public_ref` (corrélation côté ETL si besoin) |
| `header` | menu top | aucun |
| `floating` | bouton flottant | aucun |
| `footer` | lien footer | aucun |

### Endpoint d'ingestion

`POST /api/track/whatsapp-click`

Body :
```json
{
  "context": "product",
  "productId": "uuid|null"
}
```

- Le `session_id` est lu du cookie httpOnly (créé à la première visite).
- Le numéro de téléphone n'est jamais transmis ici (on l'apprend au formulaire devis).
- Réponse : `204 No Content`. L'ingestion ne doit pas bloquer la redirection.
- Côté client : `navigator.sendBeacon` (survit au unload).

### Réconciliation client

Quand un devis arrive avec un téléphone :
1. Upsert `customers` sur `phone_e164`.
2. UPDATE `whatsapp_events` SET `customer_id = $1` WHERE `session_id = $2 AND customer_id IS NULL`.
3. Recalculer `customers.total_clicks` et `total_quotes` (ou utiliser des vues matérialisées si volume).

Cela donne une vue cohérente : "ce client a cliqué 7 fois avant de demander un devis".

### KPIs back-office (`/admin/metriques`)

- Visiteurs uniques 7 / 30 jours (par `session_id`)
- Clics WhatsApp 7 / 30 jours, par contexte
- Top 10 produits par clics 30 jours
- Taux conversion clic → devis : `quotes_count / whatsapp_events_count` sur la même fenêtre
- Clients récurrents : visiteurs avec ≥ 2 devis ou ≥ 5 clics
- Top 5 catégories par clics

### Exports

CSV téléchargeable depuis chaque vue admin (devis, clients, métriques) — utile pour reporting client.

### Ce qu'on ne mesure PAS

- Conversion devis → vente : impossible de l'inférer côté plateforme (la vente se conclut hors-plateforme via WhatsApp). Solution Phase 1 : le marchand marque manuellement les devis `won` / `lost` dans le back-office.
- Revenus : pas de paiement en ligne en MVP, donc pas de chiffre fiable côté plateforme.

Ces deux mesures deviennent automatiques en Phase 2.

## SEO

Le choix Next.js avec SSR/ISR n'a de valeur que si on l'exploite. Plan SEO concret ci-dessous.

### Métadonnées par page

| Page | `<title>` | `<meta description>` |
|---|---|---|
| Accueil | `Coko-Home — Matériaux de second œuvre au Sénégal` | "Importateur direct de portes, fenêtres, carrelage, sanitaires. Devis WhatsApp rapide à Dakar et au Sénégal." |
| Catégorie | `{{cat.name}} au Sénégal — Coko-Home` | "Découvrez notre sélection de {{cat.name | lowercase}} importés. Prix compétitifs, livraison rapide, devis WhatsApp." |
| Produit | `{{product.name}} — {{cat.name}} \| Coko-Home` | extrait `description` tronqué à 155 caractères |

Implémentation : `generateMetadata()` dans chaque page Next.js App Router. Open Graph et Twitter Card systématiques (image `og-image.jpg` par défaut, image produit dynamique sur fiche).

### Données structurées (JSON-LD)

Sur `/produits/[slug]` :
```json
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "...",
  "image": ["..."],
  "description": "...",
  "sku": "{{product.id}}",
  "category": "{{category.name}}",
  "offers": {
    "@type": "Offer",
    "priceCurrency": "XOF",
    "price": "{{product.priceXof}}",
    "availability": "https://schema.org/InStock|OutOfStock",
    "url": "https://coko-home.sn/produits/{{slug}}"
  }
}
```

Sur `/` : `Organization` + `WebSite` avec `SearchAction` pointant vers `/catalogue?q=...`.

Sur `/catalogue/[categorie]` : `BreadcrumbList`.

### Sitemap & robots

- `app/sitemap.ts` : route dynamique listant toutes les pages statiques + produits publiés + catégories. `lastmod` = `updated_at`.
- `app/robots.ts` : autorise tout sauf `/admin/*` et `/api/*`. Référence le sitemap.
- Soumission Google Search Console post-launch (compte client, pas développeur).

### URLs

- Slugs produits : `kebab-case`, généré depuis le nom à la création, modifiable manuellement
- Slugs catégories : fixés (`portes`, `fenetres`, `carrelage`, `sanitaires`)
- Pas d'IDs UUID dans les URLs publiques
- Si un slug change, créer une redirection 301 (table `redirects` simple : `from_slug` → `to_slug`)

### Performance SEO

- ISR sur fiches produit et pages catégorie (`revalidate = 60`)
- `next/image` partout avec `sizes` adapté
- WebP/AVIF générés à l'upload
- LCP cible : < 2.5 s sur 4G Dakar
- CLS cible : < 0.1
- Lighthouse SEO : ≥ 95
- Lighthouse Performance mobile : ≥ 85

### Stratégie contenu

- Descriptions produit ≥ 150 mots (consigne marchand pour la rédaction)
- Catégorie : intro de 100-150 mots décrivant la gamme et les usages typiques
- Pages "À propos" et "Contact" remplies (fort signal local SEO)
- Mots-clés cibles initiaux : `carrelage Dakar`, `porte d'entrée Sénégal`, `sanitaire pas cher Sénégal`, `fenêtre coulissante Dakar` (à ajuster avec Search Console après quelques semaines)

### Local SEO

- Profil Google Business à créer (côté marchand, hors développement)
- Cohérence NAP (Name, Address, Phone) entre site et profil Google
- Schema.org `LocalBusiness` sur `/contact`
