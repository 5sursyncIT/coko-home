# Modèle de données — Coko-Home

Schéma cible PostgreSQL via Prisma. Toutes les tables incluent `created_at` et `updated_at` (timestamptz, défaut `now()`).

## Tables

### `categories`
| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| slug | text UNIQUE | indexé, ex: `portes`, `carrelage` |
| name | text | |
| description | text NULL | |
| sort_order | int default 0 | tri admin |

### `products`
| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| slug | text UNIQUE | indexé, utilisé pour SEO + URLs |
| name | text | |
| description | text | markdown autorisé |
| price_xof | int NULL | en FCFA, NULL = "Sur devis" |
| stock | int NOT NULL default 0 | CHECK ≥ 0 |
| stock_threshold | int default 5 | seuil "stock faible" |
| category_id | uuid FK → categories | ON DELETE RESTRICT |
| images | jsonb default '[]' | `[{url, alt, sort}]` ; URLs R2 publiques |
| is_published | bool default false | brouillons côté admin |
| is_featured | bool default false | "produits vedettes" accueil |
| metadata | jsonb default '{}' | dimensions, marque, origine, etc. |
| search_tsv | tsvector GENERATED | FTS sur `name` + `description` |

Index : `(category_id, is_published)`, `(is_published, created_at desc)`, `(is_featured, is_published)`, GIN sur `search_tsv`.

### `customers` ← **first-class, pas optionnel**

Table essentielle : la valeur business de la plateforme est la **relation répétée** avec les artisans / promoteurs.

| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| phone_e164 | text UNIQUE | format `+221XXXXXXXXX`, CHECK regex |
| name | text NULL | renseigné via devis ou édité admin |
| location | text NULL | ville / chantier |
| first_seen_at | timestamptz | premier événement |
| last_seen_at | timestamptz | dernier événement |
| total_clicks | int default 0 | dénormalisé pour la liste admin |
| total_quotes | int default 0 | dénormalisé |
| notes | text NULL | notes admin libres |
| tags | text[] default '{}' | ex: `pro`, `vip`, `mauvais-payeur` |

Création / mise à jour : à chaque événement WhatsApp ou devis transportant un numéro. Sans numéro (clic anonyme), l'événement est rattaché à un `session_id` cookie ; on lie au `customer` rétroactivement quand un numéro arrive.

### `whatsapp_events`

Trace serveur de chaque clic WhatsApp.

| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| product_id | uuid FK → products NULL | NULL si clic header/footer/floating |
| customer_id | uuid FK → customers NULL | renseigné si numéro connu (rétroactif possible) |
| session_id | text NOT NULL | cookie anonyme côté visiteur |
| context | text NOT NULL | `product` \| `quote` \| `header` \| `floating` \| `footer` |
| user_agent | text | |
| ip_country | text NULL | via header Cloudflare `cf-ipcountry` |
| referrer | text NULL | |
| created_at | timestamptz | partition mensuelle dès Phase 2 si volume |

Index : `(product_id, created_at desc)`, `(customer_id, created_at desc)`, `(session_id)`, `(created_at desc)`.

### `quotes`

| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| public_ref | text UNIQUE | court (8 chars), affiché dans le message WhatsApp |
| customer_id | uuid FK → customers | |
| location | text | |
| message | text NULL | message libre du client |
| items | jsonb NOT NULL | `[{product_id, name, quantity, price_xof_snapshot}]` |
| status | text NOT NULL default 'sent' | `sent` \| `responded` \| `won` \| `lost` |
| sent_at | timestamptz | |
| responded_at | timestamptz NULL | |
| closed_at | timestamptz NULL | |

Snapshot des produits dans `items` : si un produit change après envoi, le devis garde la trace.

### `stock_reservations`

Pour la concurrence sur stock faible.

| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| product_id | uuid FK → products | |
| customer_id | uuid FK → customers NULL | |
| quote_id | uuid FK → quotes NULL | |
| quantity | int NOT NULL | CHECK > 0 |
| status | text NOT NULL | `pending` \| `confirmed` \| `released` |
| expires_at | timestamptz NULL | NULL en MVP (validation manuelle) |

**Règle MVP** : aucune décrémentation automatique au clic. L'admin marque le devis `won` → décrément du stock dans une transaction atomique avec création d'une `stock_reservation` `confirmed`. Si `won` puis stock insuffisant, l'opération échoue, l'admin est notifié, le devis reste `responded`.

**Phase 2** : la réservation devient `pending` au début du checkout avec `expires_at = now() + 15min`, puis `confirmed` au callback paiement réussi, ou `released` à expiration (job cron toutes les 5 min).

### `admin_users`

| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| email | text UNIQUE | |
| password_hash | text | bcrypt cost 12 |
| role | text NOT NULL | `admin` \| `editor` |
| last_login_at | timestamptz NULL | |
| disabled_at | timestamptz NULL | NULL = actif |

### `payments` (Phase 2 — créée vide en MVP pour cohérence migration)

Voir [07-paiement.md](07-paiement.md).

## Règles d'intégrité

- Catégorie : suppression refusée si produits liés (forcer migration manuelle)
- Produit : suppression interdite si publié ; passer par `is_published = false`
- `products.stock` : CHECK ≥ 0
- `customers.phone_e164` : CHECK regex `^\+221[0-9]{9}$`
- `quotes.public_ref` : généré côté serveur, alphanum 8 chars, unique

## Migrations

- Local : `prisma migrate dev`
- Prod : `prisma migrate deploy` après backup vérifié
- Toute migration destructive (DROP / ALTER non rétrocompatible) → backup explicite + plan de rollback documenté dans la PR
- Pas de seed automatique en prod ; les catégories initiales sont créées par l'admin dans le back-office

## Stratégie de réconciliation client

Le défi : les clics WhatsApp sont anonymes (numéro inconnu jusqu'au devis). Approche en 3 temps :

1. **Cookie de session** posé à la première visite (`session_id`, `httpOnly`, 1 an).
2. **Tous les events** sont stockés avec ce `session_id`, même sans `customer_id`.
3. **À l'envoi du devis**, on upsert le `customer` sur `phone_e164`, puis on UPDATE tous les `whatsapp_events.customer_id` pour ce `session_id` rétroactivement. Recalcul des compteurs `total_clicks` et `total_quotes`.

Cela donne une vue cohérente de "ce client a cliqué N fois avant de demander un devis".
