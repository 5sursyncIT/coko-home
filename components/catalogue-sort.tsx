'use client';

interface Props {
  basePath: string;
  params: { [key: string]: string | undefined };
}

export function CatalogueSort({ basePath, params }: Props) {
  return (
    <form method="get" action={basePath} className="flex">
      {Object.entries(params).map(([k, v]) =>
        k !== 'tri' && v ? <input key={k} type="hidden" name={k} value={v} /> : null,
      )}
      <select
        name="tri"
        defaultValue={params.tri ?? ''}
        className="h-9 px-3 pr-8 rounded border-[1.5px] border-paper-2 bg-white text-[13px] font-medium cursor-pointer focus:border-charcoal outline-none"
        onChange={(e) => e.currentTarget.form?.submit()}
      >
        <option value="">Pertinence</option>
        <option value="prix-asc">Prix ↑</option>
        <option value="prix-desc">Prix ↓</option>
      </select>
    </form>
  );
}
