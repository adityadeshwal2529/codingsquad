export default function InvitePicker({ members, selected, onChange }) {
  const toggle = (id) =>
    onChange(
      selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]
    );

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {selected.length} selected
        </span>
        <div className="flex gap-4 text-sm">
          <button
            type="button"
            onClick={() => onChange(members.map((m) => m.id))}
            className="text-green-700 hover:underline dark:text-green-400"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-gray-600 hover:underline dark:text-gray-400"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {members.map((m) => (
          <label
            key={m.id}
            className="flex cursor-pointer items-center gap-2 text-sm text-gray-800 dark:text-gray-200"
          >
            <input
              type="checkbox"
              checked={selected.includes(m.id)}
              onChange={() => toggle(m.id)}
              className="h-4 w-4 accent-green-600"
            />
            {m.name}
          </label>
        ))}
      </div>
    </div>
  );
}