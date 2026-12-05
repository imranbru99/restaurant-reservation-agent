export function BarList({
  rows,
  label,
}: {
  rows: { label: string; value: number; display: string }[];
  label: string;
}) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  if (rows.length === 0) {
    return <p className="text-sm text-muted">No figures yet.</p>;
  }
  return (
    <ul className="grid gap-3" aria-label={label}>
      {rows.map((row) => (
        <li key={row.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span>{row.label}</span>
            <span className="font-semibold">{row.display}</span>
          </div>
          <div className="h-2.5 rounded-full bg-soft" aria-hidden="true">
            <div
              className="h-2.5 rounded-full bg-brand"
              style={{ width: `${row.value <= 0 ? 0 : Math.max(6, (row.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
