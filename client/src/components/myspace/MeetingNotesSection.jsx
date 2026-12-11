import { formatDate } from '../../utils/mySpaceUtils';

export default function MeetingNotesSection({ meetings, onToggle }) {
  const mine = meetings.flatMap((m) =>
    m.actionItems
      .filter((a) => a.assignee === 'You' && !a.done)
      .map((a) => ({ ...a, meetingId: m.id, meetingTitle: m.title }))
  );

  return (
    <section>
      <header>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Meeting notes
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Notes from meetings you attended. Your pending action items are listed first.
        </p>
      </header>

      {mine.length > 0 && (
        <div className="mt-6 border-b border-slate-200 pb-5 dark:border-slate-800">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            Your pending action items
          </h3>
          <ul className="mt-3 space-y-2">
            {mine.map((a) => (
              <li key={a.id} className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={a.done}
                  onChange={() => onToggle(a.meetingId, a.id)}
                  className="h-4 w-4 accent-[#0f7b4f] dark:accent-[#4cc38a]"
                  aria-label={a.text}
                />
                <span className="text-slate-800 dark:text-slate-200">{a.text}</span>
                <span className="text-slate-500 dark:text-slate-400">· {a.meetingTitle}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {meetings.length === 0 ? (
        <p className="mt-10 text-sm text-slate-500 dark:text-slate-400">
          No meeting notes yet. Notes from meetings you attend will appear here.
        </p>
      ) : (
        <ul className="mt-2">
          {meetings.map((m) => (
            <li
              key={m.id}
              className="border-b border-slate-200 py-5 dark:border-slate-800"
            >
              <p className="font-medium text-slate-900 dark:text-slate-100">{m.title}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {formatDate(m.date)}
              </p>
              <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
                {m.learned}
              </p>
              {m.actionItems.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {m.actionItems.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={a.done}
                        onChange={() => onToggle(m.id, a.id)}
                        disabled={a.assignee !== 'You'}
                        className="h-4 w-4 accent-[#0f7b4f] dark:accent-[#4cc38a]"
                        aria-label={a.text}
                      />
                      <span
                        className={
                          a.done
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {a.text}
                      </span>
                      <span
                        className={
                          a.assignee === 'You'
                            ? 'font-medium text-indigo-600'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        · {a.assignee}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}