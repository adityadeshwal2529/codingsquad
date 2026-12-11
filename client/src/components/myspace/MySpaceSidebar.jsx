import { SECTIONS } from '../../utils/mySpaceUtils';

export default function MySpaceSidebar({ active, onChange, counts }) {
  return (
    <nav
      aria-label="My Space sections"
      className="w-44 shrink-0 border-r border-slate-200 pr-4 dark:border-slate-800"
    >
      <ul className="space-y-1">
        {SECTIONS.map((s) => {
          const isActive = active === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onChange(s.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <span>{s.label}</span>
                {counts[s.id] > 0 && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {counts[s.id]}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}