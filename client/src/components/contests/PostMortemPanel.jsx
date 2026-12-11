import { useEffect, useState } from "react";
import { btn, btnOn, btnPrimary, input, muted } from "./ui";
import { fmtDate } from "../../utils/contestTime";
import { PRACTISE_TAGS, STUCK_REASONS } from "../../utils/contestConfig";

export default function PostMortemPanel({ contest, result, initial, due, onClose, onSaveDraft, onPost }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          ...initial,
          questions: initial.questions.map((q) => ({ revise: true, ...q, minutes: String(q.minutes ?? "") })),
        }
      : {
          questions: contest.questions.map(() => ({
            solved: result.solved === 4 ? true : result.solved === 0 ? false : null,
            minutes: "",
            stuck: "",
            note: "",
            revise: true,
          })),
          went: "",
          practise: [],
          practiseNote: "",
        }
  );
  const [errors, setErrors] = useState([]);
  const [saved, setSaved] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const setQ = (i, patch) => {
    setSaved(false);
    setForm((f) => ({ ...f, questions: f.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) }));
  };

  const toggleTag = (t) => {
    setSaved(false);
    setForm((f) => ({
      ...f,
      practise: f.practise.includes(t) ? f.practise.filter((x) => x !== t) : [...f.practise, t],
    }));
  };

  const validate = () => {
    const errs = [];
    form.questions.forEach((q, i) => {
      if (q.solved === null) errs.push(`Q${i + 1}: choose solved or not solved`);
      else if (q.solved) {
        const m = Number(q.minutes);
        if (!Number.isInteger(m) || m < 1 || m > 90) errs.push(`Q${i + 1}: enter minutes between 1 and 90`);
      } else if (!q.stuck) errs.push(`Q${i + 1}: pick where you got stuck`);
    });
    const count = form.questions.filter((q) => q.solved === true).length;
    if (!errs.length && count !== result.solved) {
      errs.push(`LeetCode shows ${result.solved} solved, but you marked ${count}`);
    }
    if (!form.went.trim()) errs.push("Write what went well");
    if (!form.practise.length && !form.practiseNote.trim()) errs.push("Add what you will practise");
    return errs;
  };

  const post = async () => {
    const errs = validate();
    setErrors(errs);
    if (errs.length) return;
    setPosting(true);
    try {
      await onPost({
        ...form,
        went: form.went.trim(),
        practiseNote: form.practiseNote.trim(),
        questions: form.questions.map((q) => ({
          solved: q.solved,
          minutes: q.solved ? Number(q.minutes) : null,
          stuck: q.solved ? "" : q.stuck,
          note: q.solved ? "" : q.note.trim(),
          revise: q.solved ? false : q.revise,
        })),
      });
    } catch {
      setErrors(["Couldn't post your post-mortem. Try again."]);
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside className="relative h-full w-full max-w-md overflow-y-auto border-l border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium">Post-mortem</h2>
            <p className={`text-sm ${muted}`}>
              {contest.name}, {fmtDate(contest.start)}
            </p>
            <p className={`mt-1 text-xs ${muted}`}>{due}</p>
          </div>
          <button className={btn} onClick={onClose}>
            Close
          </button>
        </div>

        <p className={`mt-3 text-sm ${muted}`}>
          Rank {result.rank.toLocaleString()} of {result.total.toLocaleString()}, {result.solved}/4 solved. Your team
          will see this once you post.
        </p>

        <div className="mt-5 space-y-4">
          {contest.questions.map((q, i) => {
            const f = form.questions[i];
            return (
              <div key={i} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium">
                    Q{i + 1}. {q.title}
                  </span>
                  <span className={`text-xs ${muted}`}>{q.diff}</span>
                </div>

                <div className="mt-2 flex gap-2">
                  <button className={f.solved === true ? btnOn : btn} onClick={() => setQ(i, { solved: true })}>
                    Solved
                  </button>
                  <button className={f.solved === false ? btnOn : btn} onClick={() => setQ(i, { solved: false })}>
                    Not solved
                  </button>
                </div>

                {f.solved === true && (
                  <label className="mt-3 block text-sm">
                    <span className={muted}>Minutes taken</span>
                    <input
                      className={`${input} mt-1`}
                      inputMode="numeric"
                      placeholder="21"
                      value={f.minutes}
                      onChange={(e) => setQ(i, { minutes: e.target.value.replace(/\D/g, "") })}
                    />
                  </label>
                )}

                {f.solved === false && (
                  <div className="mt-3 space-y-2">
                    <label className="block text-sm">
                      <span className={muted}>Where did you get stuck</span>
                      <select
                        className={`${input} mt-1`}
                        value={f.stuck}
                        onChange={(e) => setQ(i, { stuck: e.target.value })}
                      >
                        <option value="">Select a reason</option>
                        {STUCK_REASONS.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <textarea
                      className={input}
                      rows={2}
                      placeholder="Thought of sliding window but dropped it after the constraints"
                      value={f.note}
                      onChange={(e) => setQ(i, { note: e.target.value })}
                    />
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={f.revise}
                        onChange={(e) => setQ(i, { revise: e.target.checked })}
                      />
                      Add to my revision list
                    </label>
                  </div>
                )}
              </div>
            );
          })}

          <label className="block text-sm">
            <span className="font-medium">What went well</span>
            <textarea
              className={`${input} mt-1`}
              rows={3}
              placeholder="Q2 approach clicked in the first 10 minutes"
              value={form.went}
              onChange={(e) => {
                setSaved(false);
                setForm({ ...form, went: e.target.value });
              }}
            />
          </label>

          <div className="text-sm">
            <span className="font-medium">What to practise</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRACTISE_TAGS.map((t) => (
                <button key={t} className={form.practise.includes(t) ? btnOn : btn} onClick={() => toggleTag(t)}>
                  {t}
                </button>
              ))}
            </div>
            <input
              className={`${input} mt-2`}
              placeholder="Two pointer problems on sorted arrays"
              value={form.practiseNote}
              onChange={(e) => {
                setSaved(false);
                setForm({ ...form, practiseNote: e.target.value });
              }}
            />
          </div>
        </div>

        {errors.length > 0 && (
          <ul className="mt-4 space-y-1 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center gap-2">
          <button
            className={btn}
            onClick={() => {
              onSaveDraft(form);
              setSaved(true);
            }}
          >
            Save draft
          </button>
          <button className={btnPrimary} onClick={post} disabled={posting}>
            {posting ? "Posting…" : "Post to team"}
          </button>
          {saved && <span className={`text-xs ${muted}`}>Draft saved, only you can see it</span>}
        </div>
      </aside>
    </div>
  );
}