# Cahier des charges — Coko-Home

## 1. Contexte

Coko-Home est une plateforme digitale destinée à un importateur sénégalais de matériaux de second œuvre (portes, fenêtres, carrelage, sanitaires) approvisionnés depuis la Chine.

L'objectif n'est pas de reproduire un e-commerce classique, mais de **digitaliser la prise de contact commercial** dans un marché où la conversion finale se fait par discussion directe — d'où le rôle central de WhatsApp.

## 2. Objectifs mesurables

| # | Objectif | Indicateur |
|---|---|---|
| O1 | Présenter le catalogue produit en ligne | Nombre de fiches publiées, temps moyen sur fiche |
| O2 | Générer des contacts commerciaux qualifiés | Clics WhatsApp par visite (taux de conversion) |
| O3 | Structurer les demandes (devis multi-produits) | Nombre de devis envoyés, panier moyen demandé |
| O4 | Identifier les clients récurrents | Numéros uniques vs récurrents, nombre de devis/client |
| O5 | Préparer une montée vers paiement en ligne | Schéma compatible Phase 2 dès Phase 1 |

## 3. Périmètre

### Inclus en MVP (Phase 1)

- Site public mobile-first (accueil, catalogue, fiche produit, devis, à propos, contact)
- Back-office admin (CRUD produits, catégories, stock, suivi devis et conversions)
- Intégration WhatsApp avec messages pré-remplis dynamiques
- **Tracking serveur des clics WhatsApp** (table `whatsapp_events`) — pas optionnel
- **Identification client par numéro de téléphone** (table `customers`) — first-class
- Réservation simple du stock à la confirmation admin (pas de réservation au clic en MVP)
- SEO produits (schema.org `Product`, sitemap, slugs propres, métadonnées par page)

### Reporté en Phase 2

- Paiement en ligne (Mobile Money + carte)
- Réservation panier au clic avec timeout
- Statistiques avancées (LTV, cohortes)
- Notifications outbound WhatsApp via API Business

### Reporté en Phase 3

- Réseau de revendeurs / multi-vendeurs
- Application mobile native
- Livraison automatisée

## 4. Utilisateurs

### Visiteur (B2C / B2B léger)
- Particuliers en construction
- Artisans, entrepreneurs, promoteurs immobiliers

### Administrateur (1 à 3 personnes côté client)
- Gestion catalogue et stock
- Suivi des demandes WhatsApp et devis
- Validation des conversions

Deux rôles applicatifs : `admin` (tout) et `editor` (catalogue uniquement, pas de gestion utilisateurs ni de métriques sensibles).

## 5. Fonctionnalités

### 5.1 Catalogue
- Catégories : Portes, Fenêtres, Carrelage, Sanitaires
- Filtres : catégorie, fourchette de prix, disponibilité
- Recherche simple par nom / référence (Postgres FTS)
- Pagination 24 produits / page

### 5.2 Fiche produit
Champs : nom, slug, description (markdown), prix XOF (optionnel), images (1 à 8), stock entier, catégorie, métadonnées libres (dimensions, marque, origine).

Indicateurs UI : `Disponible` (stock > seuil), `Stock faible` (0 < stock ≤ seuil), `Rupture` (stock = 0). Seuil par défaut 5, configurable par produit.

### 5.3 Intégration WhatsApp
Voir [05-integration-whatsapp.md](05-integration-whatsapp.md). Tout clic est tracé serveur avant redirection.

### 5.4 Devis multi-produits
- Sélection libre de N produits depuis le catalogue (persistée en `localStorage`)
- Formulaire : nom, téléphone, localisation chantier, quantité par produit, message libre
- Génération message WhatsApp structuré (preview avant envoi)
- **Enregistrement serveur du devis** (table `quotes`) avant redirection wa.me

### 5.5 Back-office
- Authentification admin (JWT cookie httpOnly)
- CRUD produits + upload images (compression auto serveur en WebP/AVIF via `sharp`)
- CRUD catégories
- File des devis (statuts : `sent`, `responded`, `won`, `lost`)
- Liste des clients (numéros uniques, première vue, dernière vue, nb clics, nb devis)
- Métriques : clics WhatsApp par produit/jour, top 10 produits, taux conversion clic→devis

## 6. Exigences non-fonctionnelles

| Exigence | Cible |
|---|---|
| LCP mobile 4G Dakar | < 2.5 s |
| TTFB depuis Dakar | < 400 ms |
| Taille image servie | ≤ 200 KB (WebP/AVIF, plusieurs `srcset`) |
| Bundle JS public | ≤ 150 KB gzipped |
| Disponibilité | 99% (downtime planifié exclu) |
| Sauvegardes DB | Quotidiennes, rétention 30 j, off-site |
| TLS | 1.3 obligatoire |
| Lighthouse SEO | ≥ 95 |
| Langue UI | Français (i18n prévu mais non utilisé en MVP) |

## 7. Contraintes

- Hébergement auto-géré sur VPS Contabo (décision client validée)
- Pas de dépendance SaaS payante en MVP (hors Cloudflare R2 et Let's Encrypt)
- Format téléphone Sénégal : `+221XXXXXXXXX`
- Toutes les communications UI en français

## 8. Hors-périmètre (à ne pas confondre)

- Pas de panier traditionnel avec checkout (Phase 1)
- Pas de comptes clients en self-service (les clients sont créés implicitement à partir des devis)
- Pas de notifications WhatsApp outbound (seulement inbound vers le marchand)
- Pas de gestion logistique / expédition
