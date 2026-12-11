import { DIFFICULTY_STYLE, SOURCE_LABEL } from '../../utils/doubtConstants';
import { isNeedsHelp, timeAgo } from '../../utils/doubtUtils';

export default function DoubtRow({ doubt, authorName, askedToName, onOpen }) {
  const needsHelp = isNeedsHelp(doubt);
  const n = doubt.replies.length;

  let statusLabel = 'Open';
  let statusCls = 'text-zinc-500 dark:text-zinc-400';
  if (doubt.status === 'solved') {
    statusLabel = 'Solved';
    statusCls = 'text-emerald-600 dark:text-emerald-400';
  } else if (needsHelp) {
    statusLabel = 'Needs help';
    statusCls = 'text-rose-600 dark:text-rose-400';
  }

  return (
    <li className="border-b border-zinc-200 dark:border-zinc-800">
      <button
        type="button"
        onClick={() => onOpen(doubt.id)}
        className="flex w-full items-start justify-between gap-6 px-1 py-4 text-left transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 dark:hover:bg-zinc-900/50"
      >
        <div className="min-w-0">
          <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{doubt.title}</p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            <span className={DIFFICULTY_STYLE[doubt.difficulty]}>{doubt.difficulty}</span>
            {' · '}
            {doubt.tags.join(', ')}
            {' · '}
            {SOURCE_LABEL[doubt.source]}
          </p>
          <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
            {authorName} · {timeAgo(doubt.createdAt)}
            {askedToName ? ` · asked ${askedToName}` : ''}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className={`text-sm font-medium ${statusCls}`}>{statusLabel}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {n} {n === 1 ? 'reply' : 'replies'}
          </p>
        </div>
      </button>
    </li>
  );
}