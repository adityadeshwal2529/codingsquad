import { btn, btnPrimary, card, muted, statBox } from "./ui";
import { fmtDate } from "../../utils/contestTime";

export default function LastContestCard({ contest, result, postMortem, onOpenPostMortem }) {
  return (
    <section className={card} aria-label="Your last contest">
      <h2 className="font-medium">Your last contest</h2>

      {!contest || !result ? (
        <p className={`mt-2 text-sm ${muted}`}>You haven't given a contest yet.</p>
      ) : (
        <>
          <p className="mt-2 text-sm">
            {contest.name}, {fmtDate(contest.start)}
          </p>
          <p className={`text-sm ${muted}`}>
            Rank {result.rank.toLocaleString()} of {result.total.toLocaleString()}
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className={statBox}>
              <p className="font-medium">
                {result.rating}{" "}
                {result.change === null ? (
                  <span className={`text-xs ${muted}`}>updating</span>
                ) : (
                  <span
                    className={`text-xs ${
                      result.change >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {result.change >= 0 ? "+" : ""}
                    {result.change}
                  </span>
                )}
              </p>
              <p className={`text-xs ${muted}`}>Rating</p>
            </div>
            <div className={statBox}>
              <p className="font-medium">{result.solved}/4</p>
              <p className={`text-xs ${muted}`}>Solved</p>
            </div>
            <div className={statBox}>
              <p className="font-medium">{result.finish ? `${result.finish} min` : "-"}</p>
              <p className={`text-xs ${muted}`}>Finish time</p>
            </div>
          </div>

          <div className="mt-3">
            {contest.questions.map((q, i) => {
              const r = postMortem?.questions[i];
              return (
                <div
                  key={i}
                  className="flex justify-between gap-2 border-t border-zinc-200 py-1.5 text-sm dark:border-zinc-800"
                >
                  <span>
                    Q{i + 1} <span className={muted}>{q.diff}</span>
                  </span>
                  <span className={r?.solved ? "text-emerald-600 dark:text-emerald-400" : muted}>
                    {!r ? "Fill post-mortem" : r.solved ? `Solved, ${r.minutes} min` : "Not solved"}
                  </span>
                </div>
              );
            })}
            {postMortem && <p className={`pt-1 text-xs ${muted}`}>Question details are self-reported.</p>}
          </div>

          <div className="mt-3">
            <button className={postMortem ? btn : btnPrimary} onClick={onOpenPostMortem}>
              {postMortem ? "Edit post-mortem" : "Write post-mortem"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}