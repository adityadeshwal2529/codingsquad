import DoubtRow from './DoubtRow';

export function DoubtListSkeleton() {
  return (
    <ul aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <li key={i} className="animate-pulse border-b border-zinc-200 py-4 dark:border-zinc-800">
          <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-2 h-3 w-1/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-2 h-3 w-1/4 rounded bg-zinc-200 dark:bg-zinc-800" />
        </li>
      ))}
    </ul>
  );
}

export default function DoubtList({ doubts, membersById, currentUserId, onOpen, hasAny, onAsk, onReset }) {
  if (doubts.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">
          {hasAny ? 'No doubts match these filters' : 'No doubts yet'}
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {hasAny ? 'Try clearing a filter.' : 'Stuck somewhere? Ask the team.'}
        </p>
        <button
          type="button"
          onClick={hasAny ? onReset : onAsk}
          className="mt-4 rounded-md border border-zinc-300 px-4 py-2 text-sm text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {hasAny ? 'Clear filters' : 'Ask a doubt'}
        </button>
      </div>
    );
  }

  return (
    <ul>
      {doubts.map((d) => (
        <DoubtRow
          key={d.id}
          doubt={d}
          authorName={d.authorId === currentUserId ? 'You' : membersById[d.authorId]?.name || 'Member'}
          askedToName={d.askedTo !== 'all' ? (d.askedTo === currentUserId ? 'you' : membersById[d.askedTo]?.name) : ''}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}