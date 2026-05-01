# Roadmap — Coko-Home

## Phase 1 — MVP (cible : 5-7 semaines de développement)

### Découpage par lot

| Semaine | Lot | Livrable |
|---|---|---|
| S1 | Setup VPS, domaine, Cloudflare, R2, base Next.js, schema Prisma initial, auth admin minimale | VPS prêt, app squelette accessible, login admin fonctionnel |
| S2 | CRUD produits + catégories, upload images R2 (compression `sharp`) | Admin peut créer un catalogue de test |
| S3 | Pages publiques : accueil, catalogue, fiche produit, listing par catégorie | Site visiteur navigable |
| S4 | Page devis multi-produits + intégration WhatsApp + tracking serveur (`whatsapp_events`) | Conversion WhatsApp opérationnelle de bout en bout |
| S5 | Back-office : devis, clients, métriques. Sitemap + schema.org Product. | Marchand peut suivre son activité |
| S6 | Recette, optimisations performance (LCP, images), corrections, contenu réel | Site avec ≥ 20 produits réels, Lighthouse validé |
| S7 | Mise en production, formation marchand, monitoring | Site en ligne, marchand autonome |

### Critères d'acceptation Phase 1

- [ ] Catalogue avec ≥ 20 produits réels publiés
- [ ] Lighthouse mobile : Performance ≥ 85, SEO ≥ 95, Accessibilité ≥ 90
- [ ] LCP 4G Dakar < 2.5 s sur fiche produit (mesuré WebPageTest, location DKR)
- [ ] Tracking WhatsApp opérationnel : un clic en visiteur apparaît dans `/admin/metriques` < 1 min après
- [ ] Réconciliation client testée : un même téléphone via 2 devis distincts crée 1 seul `customer`
- [ ] Sauvegardes DB testées (restauration sur instance staging réussie)
- [ ] HTTPS + HSTS actifs, score SSL Labs ≥ A
- [ ] Admin formé sur CRUD + suivi devis (session 1h enregistrée)
- [ ] Documentation utilisateur (PDF court) remise au marchand

## Phase 2 — Paiement (cible : 3-4 semaines, après ≥ 1 mois en production stable)

### Lots

- Intégration agrégateur paiement (PayTech ou CinetPay, choix arrêté en début de phase)
- Génération de liens paiement post-WhatsApp (côté admin)
- Webhooks idempotents + Redis/BullMQ pour la file
- Pages checkout (succès, échec, expiration)
- Acompte (paiement partiel sur commandes ≥ seuil)
- Reconciliation quotidienne automatisée
- Cron de libération des réservations expirées

### Déclencheurs Phase 2

À démarrer si **deux des trois** conditions sont vraies :
- ≥ 30 devis WhatsApp / mois
- ≥ 5 demandes clients explicites de paiement en ligne
- Le marchand consacre ≥ 2 h/jour à envoyer manuellement des coordonnées de paiement

### Critères d'acceptation Phase 2

- [ ] Webhook idempotent vérifié (replay 10× → 1 seule transaction enregistrée)
- [ ] Reconciliation quotidienne (zero désync sur 7 j de production)
- [ ] Tests de charge : 50 paiements concurrents sans perte
- [ ] Documentation marchand mise à jour (flux paiement)

## Phase 3 — Échelle (12+ mois, conditionné à la traction)

Évalué selon les métriques réelles. Lots envisagés :
- API WhatsApp Business (notifications outbound : confirmation devis, relance, statut commande)
- Réseau de revendeurs / multi-vendeurs (ajout `seller_id` sur produits, RLS Postgres)
- Application mobile (React Native si volume mobile dominant et cas d'usage qui le justifient)
- Livraison automatisée (intégration logistique tierce, suivi commande)
- Statistiques avancées : LTV, cohortes, attribution multi-touch
- Internationalisation (Wolof, anglais — si expansion)

## Risques & contre-mesures

| Risque | Probabilité | Impact | Contre-mesure |
|---|---|---|---|
| Catalogue mal alimenté (peu de produits, photos médiocres) | Élevée | Élevé | Cadrage avec marchand : ≥ 20 produits + photos pro avant S6 ; refus de mise en production sinon |
| WhatsApp non répondu rapidement | Moyenne | Élevé | SLA marchand explicite : 1 h en heures ouvrées ; alerte admin si > 5 devis non répondus en 24 h |
| VPS Contabo down sans redondance | Faible | Élevé | Sauvegardes off-site quotidiennes (R2), runbook documenté, DNS Cloudflare TTL bas pour bascule rapide |
| Paiement Phase 2 non rentabilisé (volume insuffisant) | Moyenne | Moyen | Phase 2 déclenchée par seuils chiffrés ; pas de Phase 2 spéculative |
| SEO faible (concurrence locale, contenu mince) | Moyenne | Moyen | Plan rédactionnel par catégorie ; descriptions ≥ 150 mots ; schema.org ; profil Google Business |
| Concurrence directe (Jumia, Niokobok) | Élevée | Moyen | Différenciation : focus second œuvre + WhatsApp natif + relation directe (pas marketplace) |
| Marchand peu autonome sur back-office | Moyenne | Faible | Formation S7 + doc utilisateur courte ; mois 1 : suivi hebdo |
| Stock mal synchronisé (vente offline non répercutée) | Élevée | Moyen | UI back-office "ajustement rapide stock" ; rappel marchand systématique |

## Ce qui n'est PAS dans la roadmap

À expliciter pour éviter le scope creep :

- **Pas de panier traditionnel avec checkout** en Phase 1 (le devis WhatsApp joue ce rôle)
- **Pas de comptes clients self-service** (les clients sont créés implicitement)
- **Pas de marketplace** avant Phase 3, et seulement si traction
- **Pas de blog / actualités** (sauf si stratégie SEO le justifie après 3 mois)
- **Pas d'application mobile native** avant Phase 3
- **Pas de chatbot** (la valeur est la conversation humaine, pas l'automatisation)
