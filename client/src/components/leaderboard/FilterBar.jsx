export default function FilterBar({ filters, values, onChange }) {
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-3 pb-6">
      {filters.map((f) => (
        <label
          key={f.key}
          className="flex flex-col gap-1 text-xs font-medium text-slate-500 dark:text-slate-400"
        >
          {f.label}
          <select
            value={values[f.key] ?? ''}
            onChange={(e) => onChange(f.key, e.target.value)}
            className="min-w-36 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}