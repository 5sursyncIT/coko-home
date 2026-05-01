interface Props {
  stock: number;
  threshold: number;
}

export function StockBadge({ stock, threshold }: Props) {
  if (stock <= 0) {
    return <span className="ck-tag ck-tag-low">● Rupture</span>;
  }
  if (stock <= threshold) {
    return <span className="ck-tag ck-tag-low">● Stock faible</span>;
  }
  return <span className="ck-tag ck-tag-stock">● En stock</span>;
}
