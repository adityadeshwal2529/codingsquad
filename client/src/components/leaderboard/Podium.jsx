export default function Podium({ items }) {
  const slots = [
    { item: items[1], place: 2, height: 'h-20' },
    { item: items[0], place: 1, height: 'h-28' },
    { item: items[2], place: 3, height: 'h-14' },
  ].filter((s) => s.item);

  return (
    <div className="flex items-end justify-center gap-2 pt-2">
      {slots.map(({ item, place, height }) => (
        <div key={item.id} className="flex w-1/3 flex-col items-center">
          <p className="w-full truncate text-center text-sm font-medium text-slate-900 dark:text-slate-100">
            {item.name}
          </p>
          <p className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">{item.value}</p>
          <div
            className={`flex w-full items-start justify-center rounded-t-md pt-2 text-lg font-semibold ${height} ${
              place === 1
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
            }`}
          >
            {place}
          </div>
        </div>
      ))}
    </div>
  );
}