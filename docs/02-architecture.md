# Architecture technique — Coko-Home

## Décisions clés

### Stack retenu

| Couche | Choix | Justification |
|---|---|---|
| Framework fullstack | **Next.js 14+ (App Router)** + TypeScript | Un seul process, SSR natif (gain SEO décisif), API routes intégrées suffisantes pour le scope MVP |
| ORM | **Prisma** | Migrations propres, types générés, mature sur PostgreSQL |
| Base de données | **PostgreSQL 16** | Relations, JSONB pour images/metadata, FTS natif |
| UI | **Tailwind CSS** | Itération rapide, pas de design system imposé |
| Stockage images | **Cloudflare R2** (S3-compatible) | Egress gratuit, aucun service à administrer sur le VPS |
| CDN / WAF | **Cloudflare** (gratuit) | Latence Sénégal, DDoS basique, cache statique |
| Reverse proxy | **Nginx** | Standard, TLS, compression, cache statique |
| Process manager | **PM2** | Cluster mode, redémarrage auto, logs |
| Auth admin | **JWT** + cookie httpOnly Secure SameSite=Lax | Pas besoin de Redis pour les sessions |
| Validation entrées | **Zod** | Toute API route en MVP |
| Hébergement | **VPS Contabo Ubuntu 22.04** | Décision client (coût + contrôle) |

### Décisions explicitement écartées

**NestJS** — initialement proposé pour "architecture propre", mais surdimensionné pour le scope MVP. Next.js fullstack ship plus vite, un seul déploiement, un seul build. La couche API restant isolée derrière `/api/*`, l'extraction d'un backend séparé en Phase 2 reste possible si le volume le justifie.

**Redis en MVP** — pas de paiement ni de session live à cacher, pas de file webhooks. Postgres tient la charge attendue (< 50 r/s). À introduire en Phase 2 pour la file webhooks paiement (BullMQ ou pgmq).

**MinIO sur le VPS** — ajoute un service à patcher / sauvegarder pour zéro gain vs R2. R2 a aussi un egress gratuit (intéressant pour servir les images via Cloudflare).

## Vue d'ensemble

```
                 ┌───────────────────────────────┐
   Internet ───→ │ Cloudflare (CDN + WAF + TLS)  │
                 └──────────────┬────────────────┘
                                │
                       ┌────────▼────────┐
                       │  Nginx (VPS)    │  TLS Let's Encrypt origin
                       │  reverse proxy  │
                       └────────┬────────┘
                                │
                  ┌─────────────▼─────────────┐
                  │  Next.js (PM2, port 3000) │  pages SSR + API routes
                  └─────┬─────────────┬───────┘
                        │             │
              ┌─────────▼──┐    ┌─────▼─────────────┐
              │ PostgreSQL │    │  Cloudflare R2    │
              │  (local)   │    │  (images publiques)│
              └────────────┘    └───────────────────┘
```

## Découpage applicatif

```
app/
  (public)/                     # site visiteur
    layout.tsx                  # header + footer + bouton flottant WA
    page.tsx                    # accueil
    catalogue/
      page.tsx
      [categorie]/page.tsx
    produits/[slug]/page.tsx
    devis/page.tsx
    a-propos/page.tsx
    contact/page.tsx
    sitemap.ts
    robots.ts
  admin/                        # back-office
    layout.tsx                  # vérifie JWT, redirige sinon
    page.tsx                    # tableau de bord
    produits/...
    categories/...
    devis/...
    clients/...
    metriques/...
  api/
    products/route.ts
    quotes/route.ts             # POST → enregistre quote + customer + renvoie URL wa.me
    track/whatsapp-click/route.ts
    auth/login/route.ts
    auth/logout/route.ts
    admin/products/...
    admin/upload/route.ts       # signed URL R2
    health/route.ts
lib/
  db.ts                         # Prisma client singleton
  whatsapp.ts                   # construction wa.me + templates
  r2.ts                         # client S3 vers Cloudflare R2
  auth.ts                       # JWT issue/verify + middleware
  tracking.ts                   # ingestion events
  validation/                   # schémas Zod partagés
prisma/
  schema.prisma
  migrations/
public/
  fonts/, icons/, ...
```

## Conventions

### Fichiers
- `kebab-case.ts` pour tout (composants, utilitaires, routes)
- Composants React : `kebab-case.tsx` exportant un `PascalCase`

### TypeScript
- Mode strict activé (`noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`)
- `any` proscrit ; utiliser `unknown` + type guards
- Toute entrée API validée par Zod

### Naming
| Élément | Convention | Exemple |
|---|---|---|
| Tables SQL | snake_case pluriel | `whatsapp_events` |
| Colonnes SQL | snake_case | `customer_id` |
| Variables / fonctions | camelCase | `buildWhatsAppUrl` |
| Composants React | PascalCase | `ProductCard` |
| Constantes | UPPER_SNAKE_CASE | `MAX_IMAGE_SIZE` |
| Routes URL | kebab-case | `/produits/...`, `/a-propos` |

### API
- Préfixe `/api/` (pas de versioning en MVP, on versionnera quand un client externe consommera)
- Réponse JSON enveloppée : `{ ok: true, data }` ou `{ ok: false, error: { code, message } }`
- Codes HTTP standards : 200, 201, 204, 400, 401, 403, 404, 422, 429, 500

## Sécurité

- TLS 1.3 obligatoire (Let's Encrypt côté origin, Cloudflare devant)
- En-têtes : HSTS, CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff
- Mots de passe admin : bcrypt salt factor 12
- JWT en cookie `httpOnly` + `Secure` + `SameSite=Lax`, TTL 24h, refresh 7j
- Rate limiting middleware Next.js : 100 req/min/IP global, 5 login/15min/IP
- Validation Zod systématique sur tout body / query
- UFW : ports ouverts 22, 80, 443 uniquement
- fail2ban sur SSH

## Performance

- ISR sur pages produit et catégorie (`revalidate = 60`)
- `next/image` partout, génération WebP/AVIF à l'upload via `sharp`
- Lazy loading natif (`loading="lazy"`) sauf hero
- Cloudflare cache : assets statiques 1 an immutable, HTML 60 s
- Prefetch sur les liens visibles (Next.js par défaut)

## Découplage progressif (option Phase 2+)

Si le volume justifie un backend séparé en Phase 2 :
- Extraire `app/api/*` vers un service Hono ou Fastify dédié
- Conserver Next.js pour la partie SSR public
- Ajouter Redis pour la file webhooks paiement

L'extraction reste possible parce que la couche API est isolée derrière `/api/*` dès la Phase 1, et que Prisma est partageable.
