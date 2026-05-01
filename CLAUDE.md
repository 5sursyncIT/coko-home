# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Workspace

The project root is `/opt/home`. Work happens exclusively here — ignore any other folders that may appear in the workspace.

## Project Status: Specification Phase

Coko-Home has **no source code yet**. The repository currently contains the spec set under [docs/](docs/) (French). Until the first code lands, "implementing a feature" means scaffolding the project (frontend, backend, infra) consistent with the docs — there is nothing to extend.

When the user asks to start coding, default to the stack and scenarios fixed in the docs (below) rather than re-litigating choices. Surface a tradeoff only if the user's request actively conflicts with a documented decision.

## Product Brief (read before recommending anything)

Coko-Home is a digital sales platform for an importer/distributor of second-œuvre construction materials (doors, windows, tiling, sanitaryware) sourced from China and sold in **Senegal**. The product is **not** a classical e-commerce funnel.

The single non-negotiable design constraint:

> **WhatsApp is the primary conversion channel — not a feature, not a button, the core of the funnel.**

Concretely:
- Every product card and product detail page has a WhatsApp CTA with a **pre-filled message** built from product data, opened via `https://wa.me/221XXXXXXXXX?text=...`.
- Quote requests aggregate multiple products into one structured WhatsApp message.
- A floating WhatsApp button is globally present.
- **Every WhatsApp click is tracked server-side** before redirection (`whatsapp_events` table) — this is first-class, not optional.
- Phase 1 deliberately keeps online payment OUT of scope — the merchant closes the deal inside WhatsApp.

Do not propose a checkout-first flow that bypasses WhatsApp. If a feature would reduce WhatsApp prominence, flag the tradeoff explicitly.

## Phased Scope

| Phase | Scope |
|---|---|
| **Phase 1 (MVP)** | Catalog, product pages, WhatsApp integration **with server-side tracking**, customers table (first-class), admin back-office, basic stock with manual reservation. **No online payment.** |
| **Phase 2** | Payment links post-WhatsApp (Mobile Money first via PayTech/CinetPay aggregator, cards). Stock reservation on checkout with timeout. Redis introduced for webhook queue. |
| **Phase 3** | Outbound WhatsApp Business API, reseller network, native mobile, automated delivery. |

Phase 2 is gated by usage thresholds defined in [docs/09-roadmap.md](docs/09-roadmap.md) — do not implement speculatively.

## Fixed Stack

Decisions are recorded with rationale in [docs/02-architecture.md](docs/02-architecture.md). Do not propose substitutions without a constraint-backed reason.

| Layer | Choice |
|---|---|
| Framework | **Next.js 14+ App Router** + TypeScript (fullstack — pages + API routes in one process) |
| ORM | Prisma |
| Database | PostgreSQL 16 |
| UI | Tailwind CSS |
| Object storage | **Cloudflare R2** (S3-compatible, free egress) |
| CDN/WAF | Cloudflare (free tier) |
| Reverse proxy | Nginx + Let's Encrypt |
| Process manager | PM2 (cluster mode) |
| Auth | JWT in httpOnly Secure cookie (no Redis) |
| Validation | Zod on every API route |
| Hosting | Contabo VPS Ubuntu 22.04 |
| WhatsApp | `wa.me` link generation (NOT WhatsApp Business API in MVP) |

### Explicitly rejected (do not reintroduce without justification)

- **NestJS** — was in the original third-party recommendation. Rejected as overkill for the MVP scope; Next.js fullstack ships faster. The API layer is still isolated under `/api/*` so a backend extraction remains possible in Phase 2 if volume justifies it.
- **Redis in MVP** — no payments yet, no live sessions, no webhook queue. Postgres is enough. Redis arrives in Phase 2 with BullMQ for payment webhooks.
- **MinIO on the VPS** — extra service to patch and back up for zero gain over R2. R2's free egress is decisive.

## Domain Model (target)

Source of truth: [docs/03-modele-donnees.md](docs/03-modele-donnees.md). Notable points beyond a generic e-commerce schema:

- **`customers`** is first-class, keyed by `phone_e164`. The relational value of this business *is* the repeat customer (artisans, real estate developers).
- **`whatsapp_events`** logs every WhatsApp click server-side with `session_id`, `context` (`product` / `quote` / `header` / `floating` / `footer`), and an optional `customer_id` filled retroactively when a phone number arrives via a quote.
- **`quotes`** snapshot the items at send time (so later product edits don't rewrite history) and have a short `public_ref` exposed in the WhatsApp message.
- **`stock_reservations`** model the concurrency rule. **MVP rule**: no auto-decrement on click; the admin marks a quote `won` → atomic decrement. Phase 2 adds `pending` reservations with `expires_at` for online checkout.

## Site Structure

Source of truth: [docs/04-pages-et-contenu.md](docs/04-pages-et-contenu.md).

Public: `/`, `/catalogue`, `/catalogue/[categorie]`, `/produits/[slug]`, `/devis`, `/a-propos`, `/contact`.
Admin (`/admin/*`, JWT-protected): dashboard, produits, categories, devis, clients, metriques.

Header / footer always expose a WhatsApp CTA; a floating WhatsApp button persists on every public page.

## Reference Documents

| # | File | When to use |
|---|---|---|
| 01 | [docs/01-cahier-des-charges.md](docs/01-cahier-des-charges.md) | Authoritative requirements (scope, users, features, NFRs). Tie-breaker if specs disagree. |
| 02 | [docs/02-architecture.md](docs/02-architecture.md) | Stack rationale, conventions, app layout, security |
| 03 | [docs/03-modele-donnees.md](docs/03-modele-donnees.md) | Tables, indexes, integrity rules, reconciliation strategy |
| 04 | [docs/04-pages-et-contenu.md](docs/04-pages-et-contenu.md) | Per-page content, layout, UX rules |
| 05 | [docs/05-integration-whatsapp.md](docs/05-integration-whatsapp.md) | Templates, click tracking, UX. Heart of the product. |
| 06 | [docs/06-mesure-et-seo.md](docs/06-mesure-et-seo.md) | Tracking events, KPIs, schema.org, sitemap, performance targets |
| 07 | [docs/07-paiement.md](docs/07-paiement.md) | Phase 2 prep — read only when payment work starts |
| 08 | [docs/08-deploiement.md](docs/08-deploiement.md) | VPS setup, Nginx, PM2, R2, backups, runbook |
| 09 | [docs/09-roadmap.md](docs/09-roadmap.md) | Phase boundaries, acceptance criteria, scope creep guardrails |

Old (pre-revision) versions are in [docs/archive/](docs/archive/) — for historical reference only; do not cite as authoritative.

## Local Development

- Postgres 16 runs in **Docker (dev only)** via `docker-compose.yml` at the repo root, exposed on host port `5433` (5432 is taken by an unrelated container on this machine — do not change without checking). The app itself runs natively (`pnpm dev`) for fast HMR.
- Production uses native Postgres on the VPS, not Docker — see [docs/08-deploiement.md](docs/08-deploiement.md).
- A dev `.env` is committed-ignored; see `.env.example` for the canonical shape.
- `pnpm prisma migrate dev --name <slug>` to create + apply migrations during development.

## Operating Notes

- Specs are in **French**. UI copy must be French; code identifiers and comments can be either. Reuse the WhatsApp message templates and hero text already drafted — don't invent variants.
- Target market is Senegal: mobile-first, 4G, intermittent connectivity. LCP < 2.5 s on 4G Dakar, JS bundle ≤ 150 KB gzipped, images ≤ 200 KB WebP/AVIF.
- Phone format in `wa.me` links: `221XXXXXXXXX` (no `+`); displayed format: `+221 XX XXX XX XX`.
- Self-hosted on a single Contabo VPS — assume no managed cloud services. UFW + fail2ban + automated daily DB backups (off-site to R2) are explicit requirements.
- `customers` is updated on every event with a phone number; clicks without phone are stored against `session_id` and reconciled retroactively when a quote arrives.
- No GA4 / Meta Pixel for conversion tracking in MVP — server-side only (ad-block resilience, RGPD simplicity).
