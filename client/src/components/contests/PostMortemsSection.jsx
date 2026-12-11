import { btn, btnPrimary, card, muted, youBg } from "./ui";
import { fmtDate } from "../../utils/contestTime";

export default function PostMortemsSection({ contest, status, members, meId, results, pms, onWrite, onSchedule }) {
  const done = contest && status === "done";
  const participants = done ? members.filter((m) => results[m.id]?.took) : [];
  const filled = participants.filter((m) => pms[m.id]);
  const iTookPart = !!results[meId]?.took;

  return (
    <section aria-label="Post-mortems">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-medium">Post-mortems</h2>
          <p className={`text-sm ${muted}`}>
            {contest ? `${contest.name}, ${fmtDate(contest.start)}` : "Pick a contest day on the calendar"}
          </p>
        </div>
        {done && (
          <div className="flex gap-2">
            {iTookPart && !pms[meId] && (
              <button className={btnPrimary} onClick={onWrite}>
                Write post-mortem
              </button>
            )}
            <button className={btn} onClick={onSchedule}>
              Schedule discussion
            </button>
          </div>
        )}
      </div>

      {!contest && <p className={`py-6 text-sm ${muted}`}>No contest on this day.</p>}

      {contest && !done && (
        <p className={`py-6 text-sm ${muted}`}>
          {status === "live"
            ? "The contest is on right now. Post-mortems open once it ends."
            : "This contest hasn't started yet. Post-mortems open once it ends."}
        </p>
      )}

      {done && (
        <div className="mt-4 space-y-4">
          {filled.length === 0 && (
            <p className={`py-6 text-sm ${muted}`}>Nobody has written a post-mortem for this contest yet.</p>
          )}

          {filled.length > 0 &&
            contest.questions.map((q, i) => {
              const rows = filled
                .map((m) => ({ m, q: pms[m.id].questions[i] }))
                .sort((a, b) => Number(a.q.solved) - Number(b.q.solved));
              const solvedCount = rows.filter((r) => r.q.solved).length;
              return (
                <div key={i} className={card}>
                  <div className="flex items-baseline justify-between">
                    <p className="font-medium">
                      Q{i + 1}. {q.title} <span className={`text-sm ${muted}`}>{q.diff}</span>
                    </p>
                    <p className={`text-sm ${muted}`}>
                      {solvedCount} of {rows.length} solved
                    </p>
                  </div>
                  <div className="mt-2">
                    {rows.map(({ m, q: r }) => (
                      <div
                        key={m.id}
                        className={`flex gap-3 border-t border-zinc-200 px-2 py-2 text-sm dark:border-zinc-800 ${
                          m.id === meId ? youBg : ""
                        }`}
                      >
                        <span className="w-24 shrink-0">
                          {m.name}
                          {m.id === meId && " (you)"}
                        </span>
                        {r.solved ? (
                          <span className="text-emerald-600 dark:text-emerald-400">Solved in {r.minutes} min</span>
                        ) : (
                          <span>
                            Stuck: {r.stuck}
                            {r.note && <span className={`block ${muted}`}>{r.note}</span>}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

          {filled.length > 0 && (
            <div className={card}>
              <p className="font-medium">Notes from the team</p>
              <div className="mt-2">
                {filled.map((m) => (
                  <div
                    key={m.id}
                    className={`border-t border-zinc-200 px-2 py-2 text-sm dark:border-zinc-800 ${
                      m.id === meId ? youBg : ""
                    }`}
                  >
                    <p>
                      {m.name}
                      {m.id === meId && " (you)"}
                      {pms[m.id].late && <span className={`ml-2 text-xs ${muted}`}>filled late</span>}
                    </p>
                    <p className={muted}>Went well: {pms[m.id].went}</p>
                    <p className={muted}>
                      Practise: {[...pms[m.id].practise, pms[m.id].practiseNote].filter(Boolean).join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {participants.length > filled.length && (
            <p className={`text-sm ${muted}`}>
              Pending: {participants.filter((m) => !pms[m.id]).map((m) => m.name).join(", ")}
            </p>
          )}
        </div>
      )}
    </section>
  );
}