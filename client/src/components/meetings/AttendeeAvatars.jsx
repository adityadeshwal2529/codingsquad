export default function AttendeeAvatars({ ids, members, max = 4 }) {
  const people = ids
    .map((id) => members.find((m) => m.id === id))
    .filter(Boolean);
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;

  if (people.length === 0) return null;

  return (
    <div className="flex items-center -space-x-2">
      {shown.map((p) =>
        p.photoUrl ? (
          <img
            key={p.id}
            src={p.photoUrl}
            alt={p.name}
            title={p.name}
            className="h-7 w-7 rounded-full object-cover ring-2 ring-white dark:ring-gray-950"
          />
        ) : (
          <span
            key={p.id}
            title={p.name}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-xs font-medium text-green-800 ring-2 ring-white dark:bg-green-900/50 dark:text-green-200 dark:ring-gray-950"
          >
            {p.name.charAt(0).toUpperCase()}
          </span>
        )
      )}
      {extra > 0 && (
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600 ring-2 ring-white dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-950">
          +{extra}
        </span>
      )}
    </div>
  );
}