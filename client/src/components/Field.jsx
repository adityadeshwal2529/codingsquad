// Label + input wrapper with hint and error text
export const inputClass =
  "w-full rounded-md border border-slate-300 bg-transparent px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:text-slate-100";

export default function Field({ id, label, optional, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-center justify-between text-sm font-medium">
        <span>{label}</span>
        {optional && (
          <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Optional</span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}