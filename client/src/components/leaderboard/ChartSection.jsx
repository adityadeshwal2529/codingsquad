export default function ChartSection({ title, note, children }) {
  return (
    <section className="py-7 first:pt-0">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        {note && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{note}</p>}
      </div>
      {children}
    </section>
  );
}