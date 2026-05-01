export function formatXof(value: number): string {
  return `${value.toLocaleString('fr-FR')} FCFA`;
}

export function priceOrQuote(priceXof: number | null): string {
  return priceXof !== null ? formatXof(priceXof) : 'Sur devis';
}
