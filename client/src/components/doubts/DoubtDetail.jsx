import { useState } from 'react';
import { DIFFICULTY_STYLE, SOURCE_LABEL } from '../../utils/doubtConstants';
import { timeAgo } from '../../utils/doubtUtils';

export default function DoubtDetail({
  doubt, membersById, currentUserId, onBack, onEdit, onDelete, onReply, onAccept,
}) {
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  const isAuthor = doubt.authorId === currentUserId;
  const nameOf = (id) => (id === currentUserId ? 'You' : membersById[id]?.name || 'Member');

  async function submitReply(e) {
    e.preventDefault();
    if (!text.trim()) return setError('Write something first.');
    setPosting(true);
    setError('');
    try {
      await onReply(doubt.id, text);
      setText('');
    } catch (err) {
      setError(err.message || 'Could not post the reply.');
    } finally {
      setPosting(false);
    }
  }

  async function accept(replyId) {
    try {
      await onAccept(doubt.id, replyId);
    } catch (err) {
      setError(err.message || 'Could not update the answer.');
    }
  }

  return (
    <div>
      <button
        type="button" onClick={onBack}
        className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        Back to doubts
      </button>

      <div className="mt-4 flex items-start justify-between gap-6">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">{doubt.title}</h2>
        {isAuthor && (
          <div className="flex shrink-0 gap-4 text-sm">
            <button type="button" onClick={onEdit} className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
              Edit
            </button>
            <button type="button" onClick={onDelete} className="text-rose-600 hover:text-rose-700 dark:text-rose-400">
              Delete
            </button>
          </div>
        )}
      </div>

      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        <span className={DIFFICULTY_STYLE[doubt.difficulty]}>{doubt.difficulty}</span>
        {' · '}
        {doubt.tags.join(', ')}
        {' · '}
        {SOURCE_LABEL[doubt.source]}
        {doubt.problem && (
          <>
            {' · '}
            {doubt.problem.url ? (
              <a href={doubt.problem.url} target="_blank" rel="noreferrer" className="text-blue-600 underline-offset-4 hover:underline dark:text-blue-400">
                {doubt.problem.name}
              </a>
            ) : (
              doubt.problem.name
            )}
          </>
        )}
      </p>
      <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
        {nameOf(doubt.authorId)} · {timeAgo(doubt.createdAt)}
        {doubt.askedTo !== 'all' ? ` · asked ${doubt.askedTo === currentUserId ? 'you' : nameOf(doubt.askedTo)}` : ''}
        {' · '}
        {doubt.status === 'solved' ? 'Solved' : 'Open'}
      </p>

      <h3 className="mt-8 border-b border-zinc-200 pb-2 text-sm font-semibold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
        {doubt.replies.length} {doubt.replies.length === 1 ? 'reply' : 'replies'}
      </h3>

      {doubt.replies.length === 0 && (
        <p className="py-6 text-sm text-zinc-500 dark:text-zinc-400">No replies yet. Be the first to help.</p>
      )}

      <ul>
        {doubt.replies.map((r) => {
          const accepted = doubt.acceptedReplyId === r.id;
          return (
            <li
              key={r.id}
              className={`border-b border-zinc-200 py-4 dark:border-zinc-800 ${
                accepted ? 'border-l-2 border-l-emerald-600 pl-3' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">{nameOf(r.authorId)}</span>
                  {' · '}
                  {timeAgo(r.createdAt)}
                  {accepted && <span className="ml-2 font-medium text-emerald-600 dark:text-emerald-400">Accepted answer</span>}
                </span>
                {isAuthor && r.authorId !== currentUserId && (
                  <button type="button" onClick={() => accept(r.id)} className="text-blue-600 hover:underline dark:text-blue-400">
                    {accepted ? 'Remove accepted' : 'Accept answer'}
                  </button>
                )}
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-800 dark:text-zinc-200">{r.body}</p>
            </li>
          );
        })}
      </ul>

      <form onSubmit={submitReply} className="mt-6">
        <label htmlFor="reply" className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Your reply
        </label>
        <textarea
          id="reply" rows={5} value={text} onChange={(e) => setText(e.target.value)}
          className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 font-mono text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-zinc-700 dark:text-zinc-100"
        />
        {error && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Plain text. Paste code as it is.</p>
          <button
            type="submit" disabled={posting}
            className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {posting ? 'Posting...' : 'Post reply'}
          </button>
        </div>
      </form>
    </div>
  );
}
