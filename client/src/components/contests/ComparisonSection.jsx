import { card, muted, youBg } from "./ui";
import { HOUR } from "../../utils/contestTime";
import { COMPARE_LOCK_HOURS } from "../../utils/contestConfig";

export default function ComparisonSection({ contest, status, members, meId, results, pms, now }) {
  const done = contest && status === "done";
  const participants = done ? members.filter((m) => results[m.id]?.took) : [];
  const filled = participants.filter((m) => pms[m.id]);
  const locked = done && now < contest.end + COMPARE_LOCK_HOURS * HOUR && filled.length < participants.length;

  const fastest = done
    ? contest.questions.map((_, i) => {
        const times = filled.filter((m) => pms[m.id].questions[i].solved).map((m) => pms[m.id].questions[i].minutes);
        return times.length ? Math.min(...times) : null;
      })
    : [];

  const th = "px-2 font-normal";

  return (
    <section aria-label="Comparison">
      <h2 className="text-lg font-medium">Comparison</h2>

      {!done && <p className={`py-6 text-sm ${muted}`}>The comparison appears after the contest ends.</p>}

      {done && locked && (
        <div className={`${card} mt-3`}>
          <p className="font-medium">Detailed comparison will appear soon</p>
          <p className={`text-sm ${muted}`}>
            It opens after everyone has filled their entries. {filled.length} of {participants.length} done so far.
          </p>
        </div>
      )}

      {done && !locked && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className={`border-b border-zinc-200 text-left dark:border-zinc-800 ${muted}`}>
                <th className="py-2 pr-3 font-normal">Member</th>
                <th className={th}>Rank</th>
                {contest.questions.map((_, i) => (
                  <th key={i} className={th}>
                    Q{i + 1}
                  </th>
                ))}
                <th className={th}>Solved</th>
                <th className={th}>Finish</th>
                <th className={th}>Rating</th>
                <th className={th}>Change</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const a = results[m.id];
                const pm = pms[m.id];
                const rowBg = m.id === meId ? youBg : "";
                const label = `${m.name}${m.id === meId ? " (you)" : ""}`;

                if (!a?.took) {
                  return (
                    <tr key={m.id} className={`border-b border-zinc-200 dark:border-zinc-800 ${rowBg}`}>
                      <td className="py-2 pr-3">{label}</td>
                      <td colSpan={9} className={`px-2 ${muted}`}>
                        Did not take part
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={m.id} className={`border-b border-zinc-200 dark:border-zinc-800 ${rowBg}`}>
                    <td className="py-2 pr-3">{label}</td>
                    <td className="px-2">{a.rank.toLocaleString()}</td>
                    {contest.questions.map((_, i) => {
                      const r = pm?.questions[i];
                      return (
                        <td key={i} className="px-2">
                          {!r ? (
                            <span className={`italic ${muted}`}>Pending</span>
                          ) : r.solved ? (
                            <span
                              className={
                                r.minutes === fastest[i]
                                  ? "rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                  : ""
                              }
                            >
                              {r.minutes}m
                            </span>
                          ) : (
                            <span className={muted}>-</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-2">{a.solved}/4</td>
                    <td className="px-2">{a.finish ? `${a.finish}m` : "-"}</td>
                    <td className="px-2">{a.rating}</td>
                    <td className="px-2">
                      {a.change === null ? (
                        <span className={muted}>Updating</span>
                      ) : (
                        <span
                          className={
                            a.change >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                          }
                        >
                          {a.change >= 0 ? "+" : ""}
                          {a.change}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              <tr className={`border-b border-zinc-200 dark:border-zinc-800 ${muted}`}>
                <td className="py-2 pr-3">Solved by</td>
                <td />
                {contest.questions.map((_, i) => (
                  <td key={i} className="px-2">
                    {filled.filter((m) => pms[m.id].questions[i].solved).length}/{filled.length}
                  </td>
                ))}
                <td colSpan={4} />
              </tr>
              <tr className={muted}>
                <td className="py-2 pr-3">Fastest</td>
                <td />
                {contest.questions.map((_, i) => {
                  const w = filled.find(
                    (m) => pms[m.id].questions[i].solved && pms[m.id].questions[i].minutes === fastest[i]
                  );
                  return (
                    <td key={i} className="px-2">
                      {w ? w.name : "-"}
                    </td>
                  );
                })}
                <td colSpan={4} />
              </tr>
            </tbody>
          </table>
          <p className={`mt-3 text-xs ${muted}`}>
            Question times and solved status are self-reported. Rank, rating and total solved come from LeetCode.
          </p>
        </div>
      )}
    </section>
  );
}