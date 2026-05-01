# Paiement en ligne — Phase 2

**Statut : non implémenté en MVP.** Document à jour pour préparer la migration sans rework.

## Stratégie

Le paiement complète mais ne remplace pas le funnel WhatsApp. Trois scénarios :

1. **Lien de paiement post-WhatsApp** (recommandé, mode par défaut) — le marchand génère et envoie un lien après accord oral via WhatsApp.
2. **Paiement direct sur fiche produit** (si prix défini, stock disponible) — bouton "Payer maintenant" en complément du bouton WhatsApp.
3. **Acompte** (commandes ≥ seuil configurable, ex. 500 000 FCFA) — paiement partiel au lancement, solde à la livraison.

## Moyens de paiement

| Moyen | Priorité | Fournisseur cible |
|---|---|---|
| Wave | P1 | Via PayTech (intégration plus rapide qu'API Wave directe) |
| Orange Money | P1 | Via PayTech |
| Free Money | P2 | Via agrégateur |
| Visa / Mastercard | P2 | PayTech ou CinetPay |

**Décision recommandée** : agrégateur unique (PayTech ou CinetPay) pour réduire les intégrations à maintenir. Coût ~2-3% par transaction vs intégrations directes plus fragiles. Comparatif à finaliser au début Phase 2.

## Architecture (additions Phase 2)

- Table `payments` (déjà créée vide en MVP)
- File webhook : Redis introduit ici (BullMQ recommandé)
- Endpoint `POST /api/webhooks/payment/[provider]` avec validation signature
- Idempotence sur `provider_transaction_id` (UNIQUE constraint)
- Réservation stock à `pending` au début du checkout (`expires_at = now() + 15 min`)
- Cron de libération des réservations expirées (toutes les 5 min)

## Schéma `payments`

| Colonne | Type | Notes |
|---|---|---|
| id | uuid PK | |
| order_id | uuid FK → orders | (table `orders` à créer Phase 2 ; en MVP les "commandes" sont des `quotes won`) |
| amount_xof | int | montant en FCFA |
| currency | text default 'XOF' | |
| method | text | `wave` \| `orange_money` \| `free_money` \| `card` |
| provider | text | `paytech` \| `cinetpay` \| `direct` |
| provider_transaction_id | text | UNIQUE par `(provider, provider_transaction_id)` |
| status | text | `pending` \| `success` \| `failed` \| `expired` |
| webhook_received_at | timestamptz NULL | |
| failure_reason | text NULL | |
| raw_payload | jsonb | dernier payload webhook reçu (pour audit) |

## Webhooks — règles strictes

- Validation signature obligatoire (HMAC ou clé publique selon provider)
- Idempotence : un même `provider_transaction_id` reçu 2× ne crée qu'un effet
- Réponse HTTP 200 immédiate, traitement effectif en file (BullMQ)
- Retry exponentiel : 1s, 5s, 25s, 2min, 15min — DLQ ensuite, alerte admin
- Logs systématiques (table `payments_webhook_log` ou structured logs Loki)

## Sécurité

- TLS 1.3 obligatoire (déjà en place depuis Phase 1)
- Pas de stockage carte (tokenisation côté provider)
- 3DSecure activé pour cartes
- Rate limit 50 req/min par endpoint webhook (anti-replay)
- Reconciliation quotidienne : cron qui compare `payments.status = success` vs API provider (détection désync)

## UX

### Lien post-WhatsApp (par défaut)

1. Admin marque devis `won` → bouton "Générer lien paiement" apparaît
2. Génération d'un lien `https://coko-home.sn/payer/[token]` avec `payment_link_token` (UUID, expire 7 j)
3. Admin copie le lien et l'envoie via son WhatsApp manuellement (pas d'envoi automatique en Phase 2 sans API Business)
4. Client clique → page checkout → choix moyen → paiement provider → callback → confirmation
5. Email + SMS (si configuré) au client après succès

### Paiement direct fiche produit

- Bouton "Payer maintenant" disponible si : produit publié + prix défini + stock > 0
- Clic → page checkout préremplie avec ce produit
- Idem flux qu'au-dessus à partir du choix moyen

## Migration MVP → Phase 2

Pré-requis cochés en Phase 1 :
- [x] Table `payments` créée (vide)
- [x] `quotes.status` accepte `won` (déclencheur de la génération de lien)
- [x] `stock_reservations.status` accepte `pending`
- [x] Couche `lib/r2.ts` indépendante (pour reçus PDF futurs)

Ajouts en Phase 2 :
- [ ] Table `orders` (extraite des `quotes won` ou directement créée)
- [ ] Redis + BullMQ
- [ ] Adapter PayTech/CinetPay dans `lib/payment/`
- [ ] Pages `/payer/[token]`, `/payer/succes`, `/payer/echec`, `/payer/expire`
- [ ] Cron reconciliation
- [ ] Cron libération réservations expirées

## Déclencheurs Phase 2

À démarrer si **deux des trois** conditions sont vraies après ≥ 1 mois en production :
- ≥ 30 devis WhatsApp / mois
- ≥ 5 demandes clients explicites de paiement en ligne
- Le marchand consacre ≥ 2 h/jour à envoyer manuellement des coordonnées de paiement
