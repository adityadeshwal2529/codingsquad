import { useState } from "react";
import { DIFFICULTY_CLASSES, formatDay } from "../../utils/potdHelpers";

export default function ProblemCard({ potd, feed, submitted, onAddRevision, onAskHint }) {
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const run = async (key, fn, message) => {
    setBusy(key);
    setNotice("");
    try {
      const res = await fn();
      setNotice(res?.alreadyAdded ? "Already in your revision list." : message);
    } catch {
      setNotice("Something went wrong. Please try again.");
    } finally {
      setBusy("");
    }
  };

  return (
    <section className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            LeetCode POTD, {formatDay(potd.date)}
          </p>
          <h2 className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">{potd.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className={`font-medium ${DIFFICULTY_CLASSES[potd.difficulty] || ""}`}>
              {potd.difficulty}
            </span>
            {potd.tags.map((t) => (
              <span
                key={t}
                className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="text-right">
          <p className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {feed.solvedCount}/{feed.eligibleCount}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">solved by the team</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <a
          href={potd.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300 dark:focus-visible:ring-offset-zinc-950"
        >
          Open on LeetCode
        </a>
        <button
          type="button"
          disabled={busy === "hint" || submitted}
          onClick={() => run("hint", onAskHint, "Hint request posted to Doubts.")}
          className="px-2 py-2 text-sm text-zinc-600 underline-offset-2 hover:text-zinc-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-300 dark:hover:text-zinc-50"
        >
          Need a hint
        </button>
        <button
          type="button"
          disabled={busy === "rev"}
          onClick={() => run("rev", onAddRevision, "Added to your revision list.")}
          className="px-2 py-2 text-sm text-zinc-600 underline-offset-2 hover:text-zinc-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-300 dark:hover:text-zinc-50"
        >
          Add to revision
        </button>
      </div>

      {notice && (
        <p role="status" className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
          {notice}
        </p>
      )}
    </section>
  );
}