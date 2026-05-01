interface DayPoint {
  day: Date;
  count: number;
}

export function ClicksChart({ data }: { data: DayPoint[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div>
      <div className="flex h-32 items-end gap-px">
        {data.map((d, idx) => (
          <div
            key={idx}
            className="group relative flex h-full flex-1 items-end"
            title={`${d.count} clic${d.count > 1 ? 's' : ''} le ${d.day.toLocaleDateString('fr-FR')}`}
          >
            <div
              className="w-full rounded-t bg-primary transition group-hover:bg-primary-light"
              style={{
                height: `${(d.count / max) * 100}%`,
                minHeight: d.count > 0 ? '2px' : '0',
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-stone-500">
        <span>
          {data[0]?.day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </span>
        <span>{total} clics au total</span>
        <span>
          {data[data.length - 1]?.day.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
          })}
        </span>
      </div>
    </div>
  );
}
