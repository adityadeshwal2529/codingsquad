export default function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm dark:border-slate-700 dark:bg-slate-900">
      {label !== undefined && label !== '' && (
        <p className="mb-1 font-medium text-slate-900 dark:text-slate-100">{label}</p>
      )}
      {payload.map((p) => (
        <p
          key={`${p.dataKey ?? ''}-${p.name}`}
          className="flex items-center gap-2 text-slate-600 dark:text-slate-300"
        >
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: p.color || p.fill || p.payload?.fill }}
          />
          <span>{p.name}</span>
          <span className="ml-auto pl-3 font-medium text-slate-900 dark:text-slate-100">
            {formatter ? formatter(p.value, p) : p.value}
          </span>
        </p>
      ))}
    </div>
  );
}
