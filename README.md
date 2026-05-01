# Coko-Home

Plateforme digitale de vente de matériaux de second œuvre au Sénégal — catalogue web mobile-first avec WhatsApp comme canal de conversion central.

**Statut : Phase d'implémentation (MVP).** Le socle technique est en place, les fonctionnalités de la Phase 1 sont en cours de développement.

## Documentation

| # | Doc | Pour qui |
|---|---|---|
| 01 | [Cahier des charges](docs/01-cahier-des-charges.md) | Validation périmètre (client + équipe) |
| 02 | [Architecture technique](docs/02-architecture.md) | Stack, conventions, découpage applicatif |
| 03 | [Modèle de données](docs/03-modele-donnees.md) | Schéma Prisma/PostgreSQL |
| 04 | [Pages et contenu](docs/04-pages-et-contenu.md) | Arborescence + contenu UX |
| 05 | [Intégration WhatsApp](docs/05-integration-whatsapp.md) | Cœur du produit |
| 06 | [Mesure et SEO](docs/06-mesure-et-seo.md) | Tracking, KPIs, plan SEO |
| 07 | [Paiement (Phase 2)](docs/07-paiement.md) | Préparation migration |
| 08 | [Déploiement](docs/08-deploiement.md) | VPS Contabo + Cloudflare |
| 09 | [Roadmap](docs/09-roadmap.md) | Phasage + critères d'acceptation |

Anciennes versions des documents archivées dans [docs/archive/](docs/archive/).

## Stack en bref

Next.js 14+ (App Router) · TypeScript · Prisma · PostgreSQL 16 · Tailwind · Cloudflare R2 · Nginx · PM2 · VPS Contabo Ubuntu 22.04.

Décisions explicitement écartées (par rapport aux propositions initiales) : NestJS (surdimensionné), Redis en MVP (inutile sans paiement), MinIO (R2 plus simple).

## Principe produit non négociable

> **WhatsApp est le canal de conversion central — pas un bouton, pas un complément, le cœur du funnel.**

Toute proposition qui réduit la prominence de WhatsApp ou impose un tunnel de checkout en amont doit être explicitement justifiée.

## Démarrage en développement

Pré-requis : Node 20+, pnpm, Docker.

```bash
pnpm install
cp .env.example .env                  # remplit JWT_SECRET + WhatsApp number si besoin
docker compose up -d                  # Postgres 16 sur localhost:5433
pnpm prisma migrate dev               # applique les migrations
pnpm dev                              # http://localhost:3000
```

Postgres ne tourne en Docker qu'en **développement**. La prod tourne en natif sur le VPS Contabo (voir [docs/08-deploiement.md](docs/08-deploiement.md)).

### Commandes utiles

| Commande | Effet |
|---|---|
| `pnpm typecheck` | TypeScript strict, 0 erreur attendue |
| `pnpm build` | Build production Next.js |
| `pnpm prisma studio` | UI web sur la base (port 5555) |
| `pnpm prisma migrate dev --name X` | Crée + applique une migration |
| `docker compose down` | Stoppe Postgres (données conservées) |
| `docker compose down -v` | **Reset complet** de la base |
