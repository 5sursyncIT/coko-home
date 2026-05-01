# Intégration WhatsApp — Coko-Home

WhatsApp est le canal de conversion central. Cette intégration n'est pas un détail technique, c'est le cœur du produit.

## Approche : `wa.me` (pas l'API Business)

En MVP on n'utilise **pas** l'API WhatsApp Business (coût, certification entreprise nécessaire, complexité d'intégration). On génère des liens `wa.me` côté client avec un message pré-rempli :

```
https://wa.me/221XXXXXXXXX?text=<message-encodé-URI>
```

L'API Business pourra être introduite en Phase 3 si on veut envoyer des notifications outbound (confirmation devis, relance, statut commande).

## Numéro destinataire

- Format wa.me : `221XXXXXXXXX` (sans `+`, indicatif Sénégal puis 9 chiffres)
- Stocké dans `WHATSAPP_BUSINESS_NUMBER` (env)
- Format affiché à l'utilisateur : `+221 XX XXX XX XX`

Toutes les utilisations passent par `lib/whatsapp.ts` (zéro littéral hardcodé hors de ce module).

## Templates

Tous les messages sont construits par des fonctions pures dans `lib/whatsapp.ts`. Pas de moteur de templating.

### `productMessage` — depuis fiche produit

```
Bonjour, je suis intéressé(e) par :

📦 {{product.name}}
🔗 {{product.url}}
🏷️ {{product.price | "Sur devis"}}

Pouvez-vous me confirmer la disponibilité ?
```

### `quoteMessage` — depuis demande de devis

```
Bonjour, je souhaite un devis pour :

{{#each items}}
• {{name}} — quantité : {{quantity}}
{{/each}}

📍 Lieu du chantier : {{location}}
{{#if message}}
💬 {{message}}
{{/if}}

Référence : {{quote.publicRef}}

Merci.
```

La référence `publicRef` permet au marchand de retrouver le devis dans le back-office sans demander d'infos supplémentaires au client.

### `genericMessage` — header / footer / floating

```
Bonjour, j'ai une question concernant vos produits.
```

## Code de référence

```ts
// lib/whatsapp.ts
const PHONE = process.env.WHATSAPP_BUSINESS_NUMBER!;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
}

export function productMessage(p: { name: string; slug: string; priceXof: number | null }, baseUrl: string): string {
  const price = p.priceXof
    ? `${p.priceXof.toLocaleString('fr-FR')} FCFA`
    : 'Sur devis';
  return [
    'Bonjour, je suis intéressé(e) par :',
    '',
    `📦 ${p.name}`,
    `🔗 ${baseUrl}/produits/${p.slug}`,
    `🏷️ ${price}`,
    '',
    'Pouvez-vous me confirmer la disponibilité ?',
  ].join('\n');
}

export function quoteMessage(q: {
  publicRef: string;
  location: string;
  message: string | null;
  items: { name: string; quantity: number }[];
}): string {
  const lines = [
    'Bonjour, je souhaite un devis pour :',
    '',
    ...q.items.map(i => `• ${i.name} — quantité : ${i.quantity}`),
    '',
    `📍 Lieu du chantier : ${q.location}`,
  ];
  if (q.message) lines.push(`💬 ${q.message}`);
  lines.push('', `Référence : ${q.publicRef}`, '', 'Merci.');
  return lines.join('\n');
}
```

## Tracking obligatoire (pas optionnel)

Tout clic WhatsApp passe par un endpoint serveur **avant** d'ouvrir wa.me, pour garantir l'enregistrement même si l'utilisateur quitte la page rapidement.

### Implémentation côté client

```ts
function openWhatsApp(url: string, context: string, productId?: string) {
  // sendBeacon survit au unload, mais en cas d'échec on a aussi un fetch
  navigator.sendBeacon(
    '/api/track/whatsapp-click',
    new Blob(
      [JSON.stringify({ context, productId })],
      { type: 'application/json' },
    ),
  );
  window.location.href = url;
}
```

### Endpoint

`POST /api/track/whatsapp-click`

Body validé Zod :
```ts
{
  context: 'product' | 'quote' | 'header' | 'floating' | 'footer',
  productId?: string,    // UUID
}
```

Lit `session_id` du cookie (créé à la première visite si absent), `user-agent`, `cf-ipcountry`, `referer`. Insert dans `whatsapp_events`. Réponse `204 No Content`. Asynchrone, n'attend pas la confirmation Postgres avant de répondre (200 OK même si l'insert est différé via `setImmediate` ; on tolère la perte d'un event en cas de crash).

## Pas de tracking client tiers

On n'utilise **pas** GA4 ni Meta Pixel pour le tracking de conversion WhatsApp en MVP. Raisons :
- Bloqués par les ad-blockers (forte pénétration mobile en Afrique)
- Latence ajoutée (DNS lookup + payload externe)
- Données fragmentées vs une table SQL contrôlée
- Conformité RGPD plus simple sans tiers

Le tracking serveur dans `whatsapp_events` est suffisant et exploitable directement dans le back-office. GA4 pourra être ajouté plus tard pour l'audience générale (pas pour la conversion WhatsApp).

## UX

- **Bouton flottant** : toutes pages publiques, bas-droite, 56×56 px mobile, z-index élevé, ne masque pas les CTA principaux.
- **Bouton fiche produit** : pleine largeur sur mobile, vert WhatsApp `#25D366` (ou primaire de marque si charte différente).
- **Bouton catalogue** : icône WhatsApp + texte court "Demander", inline dans la carte produit.
- **Aucun délai artificiel** : pas de modale "êtes-vous sûr", pas de confirmation. Zéro friction.

## Limites

- L'utilisateur sans WhatsApp installé arrive sur une page web wa.me — UX dégradée mais fonctionnelle (peut envoyer un SMS depuis le numéro affiché en fallback).
- Pas de garantie de réception côté marchand (canal client-géré).
- iOS limite la longueur d'URL ; le message devis avec beaucoup de produits peut être tronqué. Mitigation : limiter à 30 produits max par devis (validation Zod).
