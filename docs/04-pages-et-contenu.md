# Pages et contenu — Coko-Home

## Arborescence

### Public
| Route | Page | Rôle |
|---|---|---|
| `/` | Accueil | Hero, catégories, produits vedettes, CTA WhatsApp |
| `/catalogue` | Catalogue global | Liste paginée + filtres |
| `/catalogue/[categorie]` | Catalogue par catégorie | Idem filtré sur slug catégorie |
| `/produits/[slug]` | Fiche produit | Détail, images, CTA WhatsApp + ajout devis |
| `/devis` | Demande de devis | Formulaire multi-produits |
| `/a-propos` | À propos | Présentation entreprise |
| `/contact` | Contact | Téléphone, WhatsApp, adresse, carte |

### Admin (sous `/admin`, JWT requis)
| Route | Rôle |
|---|---|
| `/admin` | Tableau de bord (clics 7j, devis en attente) |
| `/admin/produits` | CRUD produits + upload images |
| `/admin/categories` | CRUD catégories |
| `/admin/devis` | File des devis avec filtres par statut |
| `/admin/clients` | Liste clients, récurrence |
| `/admin/metriques` | Clics WhatsApp par produit/jour, top 10, taux conversion |

## Éléments globaux

### Header
- Logo (lien vers `/`)
- Menu : Catalogue, Devis, À propos, Contact
- Bouton WhatsApp visible (toujours, contexte `header`)

### Footer
- Coordonnées (téléphone, WhatsApp, adresse)
- Liens rapides catégories
- Mentions légales

### Bouton flottant WhatsApp
- Visible sur toutes les pages publiques
- Position : bas-droite, 56×56 px (mobile), z-index élevé
- Ouvre wa.me avec message générique (contexte `floating`)
- Émet un événement `whatsapp_events` côté serveur via `sendBeacon`

## Contenu page par page

### Accueil

**Hero**
- Image : chantier ou intérieur fini (optimisée WebP, ratio 16:9 desktop / 4:3 mobile)
- Titre : *"Vos matériaux de second œuvre, livrés au Sénégal"*
- Sous-titre : importateur direct, qualité contrôlée, contact rapide via WhatsApp
- CTA principal : `Voir les produits` → `/catalogue`
- CTA secondaire : `Discuter sur WhatsApp` → wa.me

**Catégories** — 4 cartes (Portes, Fenêtres, Carrelage, Sanitaires) avec icône SVG ou image et lien vers `/catalogue/[slug]`.

**Produits vedettes** — 4 à 8 produits filtrés par `is_featured = true AND is_published = true`, ordonnés par `created_at desc`. Carte avec image, nom, indicateur stock, bouton WhatsApp inline.

**Pourquoi nous choisir** — 4 points : import direct, qualité, prix, réactivité.

**CTA bas de page** — *"Demandez votre devis sur WhatsApp"*.

### Catalogue

- Grille responsive : 2 col mobile / 3 col tablette / 4 col desktop
- Carte produit : image, nom, prix (ou "Sur devis"), badge stock, bouton WhatsApp
- Filtres latéraux (mobile : drawer) : catégorie, fourchette prix, disponibilité
- Tri : pertinence, prix croissant, prix décroissant, nouveautés
- Pagination 24/page
- Empty state : "Aucun produit ne correspond à vos critères. Essayez de retirer un filtre."

### Catalogue par catégorie

Identique mais filtre catégorie pré-appliqué et titre H1 = nom de la catégorie. Description de la catégorie en intro (depuis `categories.description`).

### Fiche produit

Layout :
- Galerie images (swipe mobile, zoom desktop, vignettes)
- Bloc info : nom (H1), catégorie (lien), prix ou "Sur devis", badge stock
- CTA principal : `Commander via WhatsApp` (pleine largeur mobile, vert WhatsApp)
- CTA secondaire : `Ajouter au devis` (sélection multi-produits, persisté `localStorage`)
- Description (markdown rendu, headings ≤ H3)
- Caractéristiques techniques (depuis `metadata`, table clé/valeur)
- "Produits similaires" : 4 produits même catégorie, hors produit courant
- Données structurées : schema.org `Product` + `Offer` (voir [06-mesure-et-seo.md](06-mesure-et-seo.md))

### Demande de devis

Flux 3 étapes :

**Étape 1 — Sélection produits**
- Si arrivée depuis "Ajouter au devis", produits déjà présents
- Possibilité de modifier quantités, retirer un produit
- Possibilité d'ajouter un nouveau produit (mini-recherche)

**Étape 2 — Coordonnées**
- Champs : nom (requis), téléphone (requis, format `+221XXXXXXXXX`), localisation (requis), message libre (optionnel)
- Validation Zod côté client + serveur

**Étape 3 — Confirmation**
- Preview du message WhatsApp généré
- Bouton `Envoyer via WhatsApp`
- Au clic : POST `/api/quotes` → enregistre `quote` + upsert `customer` + retourne URL wa.me
- Redirection wa.me dans la même fenêtre (le retour depuis WhatsApp se fait par historique navigateur)

### À propos

- Présentation entreprise (1-2 paragraphes)
- Origine produits (Chine, importation directe, contrôles qualité)
- Engagement (qualité, prix, délais)
- Photo équipe ou entrepôt (optionnel mais fortement recommandé pour la confiance)

### Contact

- Téléphone, WhatsApp, e-mail
- Adresse + carte Google Maps embed (lazy, n'affecte pas le LCP)
- CTA principal WhatsApp
- Horaires d'ouverture si pertinent

## Templates de messages WhatsApp

Définis dans [05-integration-whatsapp.md](05-integration-whatsapp.md).

## Règles UX globales

- Mobile-first : toutes les maquettes valident d'abord en 375 px
- Touch targets ≥ 44 px
- Aucune modale "êtes-vous sûr" sur les CTA WhatsApp (zéro friction)
- Loading states explicites sur toute action async
- Erreurs formulaire en français, sous le champ
- Aucune popup intrusive, aucun cookie banner non-RGPD-strict (à valider légalement)
