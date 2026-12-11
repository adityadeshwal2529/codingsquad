import { DIFFICULTIES, DURATIONS, SORTS, SOURCES, TOPICS } from '../../utils/doubtConstants';

function Select({ label, value, onChange, options }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-zinc-300 bg-transparent px-2.5 py-1.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-zinc-700 dark:text-zinc-100"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

const toOptions = (arr) => arr.map((v) => ({ value: v, label: v }));
const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'solved', label: 'Solved' },
];

export default function DoubtFilters({ filters, onChange, onReset }) {
  const active =
    filters.duration !== 'all' || filters.topic !== 'all' || filters.source !== 'all' ||
    filters.difficulty !== 'all' || filters.status !== 'all' || filters.problem;

  return (
    <div className="border-b border-zinc-200 pb-5 dark:border-zinc-800">
      <div className="flex flex-wrap items-end gap-4">
        <Select label="Duration" value={filters.duration} onChange={(v) => onChange('duration', v)} options={DURATIONS} />
        <Select label="Sort by" value={filters.sort} onChange={(v) => onChange('sort', v)} options={SORTS} />
        <Select
          label="Topic" value={filters.topic} onChange={(v) => onChange('topic', v)}
          options={[{ value: 'all', label: 'All topics' }, ...toOptions(TOPICS)]}
        />
        <Select
          label="From" value={filters.source} onChange={(v) => onChange('source', v)}
          options={[{ value: 'all', label: 'Everywhere' }, ...SOURCES]}
        />
        <Select
          label="Difficulty" value={filters.difficulty} onChange={(v) => onChange('difficulty', v)}
          options={[{ value: 'all', label: 'Any' }, ...toOptions(DIFFICULTIES)]}
        />
        {active && (
          <button
            type="button" onClick={onReset}
            className="pb-1.5 text-sm text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-6 text-sm">
        <div className="flex gap-5" role="tablist" aria-label="Status">
          {STATUS_TABS.map((t) => (
            <button
              key={t.value} type="button" role="tab" aria-selected={filters.status === t.value}
              onClick={() => onChange('status', t.value)}
              className={`border-b-2 pb-1 transition-colors ${
                filters.status === t.value
                  ? 'border-blue-600 font-medium text-zinc-900 dark:text-zinc-100'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {filters.problem && (
          <span className="text-zinc-500 dark:text-zinc-400">
            Problem: <span className="font-medium text-zinc-800 dark:text-zinc-200">{filters.problemLabel}</span>
          </span>
        )}
      </div>
    </div>
  );
}