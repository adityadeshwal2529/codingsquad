import { useState } from "react";
import { STATUS } from "../../api/potdApi";
import { LANGUAGES, STATUS_META } from "../../utils/potdHelpers";

const OPTIONS = [STATUS.SOLVED, STATUS.SOLVED_HINT, STATUS.SAW_SOLUTION, STATUS.NOT_SOLVED];

const fieldClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500";

export default function PotdForm({ submitted, myRow, onSubmit }) {
  const [status, setStatus] = useState("");
  const [showMore, setShowMore] = useState(false);
  const [approach, setApproach] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [timeTaken, setTimeTaken] = useState("");
  const [privateNote, setPrivateNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (submitted) {
    const meta = STATUS_META[myRow.status];
    return (
      <section
        id="potd-form"
       className="border-b border-zinc-200 pb-6 dark:border-zinc-800"
      >
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Your submission</h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          You marked today as <span className="font-medium">{meta.label}</span>. Your teammates'
          approaches are unlocked below.
        </p>
      </section>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!status) {
      setError("Please choose whether you solved it.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSubmit({ status, approach, code, language, timeTaken, privateNote });
    } catch (err) {
      setError(err.message || "Could not save your submission.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="potd-form"
      className="border-b border-zinc-200 pb-6 dark:border-zinc-800"
    >
      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">How did it go today?</h3>
      

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <fieldset>
          <legend className="sr-only">Status</legend>
         <div className="space-y-1">
            {OPTIONS.map((key) => (
              <label
                key={key}
                className={`flex cursor-pointer items-center gap-3 py-1.5 text-sm ${
  status === key
    ? "font-medium text-zinc-900 dark:text-zinc-50"
    : "text-zinc-600 dark:text-zinc-300"
}`}
              >
                <input
                  type="radio"
                  name="potd-status"
                  value={key}
                  checked={status === key}
                  onChange={() => setStatus(key)}
                  className="accent-zinc-900 dark:accent-zinc-100"
                />
                {STATUS_META[key].label}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          aria-expanded={showMore}
          className="text-sm font-medium text-zinc-700 underline underline-offset-2 hover:no-underline dark:text-zinc-200"
        >
          {showMore ? "Hide extra fields" : "Add approach or note (optional)"}
        </button>

        {showMore && (
          <div className="space-y-4">
            <div>
              <label htmlFor="potd-approach" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-200">
                Approach <span className="font-normal text-zinc-500">(shared with your team)</span>
              </label>
              <textarea
                id="potd-approach"
                rows={4}
                value={approach}
                onChange={(e) => setApproach(e.target.value)}
                placeholder="Key idea, complexity, where you got stuck..."
                className={fieldClass}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="potd-code" className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                  Code <span className="font-normal text-zinc-500">(optional)</span>
                </label>
                <select
                  aria-label="Language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                id="potd-code"
                rows={8}
                spellCheck={false}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your solution here"
                className={`${fieldClass} font-mono text-[13px] leading-relaxed`}
              />
            </div>

            <div>
              <label htmlFor="potd-time" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-200">
                Time taken <span className="font-normal text-zinc-500">(optional)</span>
              </label>
              <input
                id="potd-time"
                type="text"
                value={timeTaken}
                onChange={(e) => setTimeTaken(e.target.value)}
                placeholder="For example 25 min"
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="potd-note" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-200">
                Private note <span className="font-normal text-zinc-500">(only you can see this, saved to My Space)</span>
              </label>
              <textarea
                id="potd-note"
                rows={3}
                value={privateNote}
                onChange={(e) => setPrivateNote(e.target.value)}
                placeholder="Something to remember for later"
                className={fieldClass}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
  <p
    role={error ? "alert" : undefined}
    className={`text-sm ${
      error ? "text-rose-600 dark:text-rose-400" : "text-zinc-500 dark:text-zinc-400"
    }`}
  >
    {error || "Submit to unlock your teammates' approaches."}
  </p>
  <button
    type="submit"
    disabled={saving}
    className="shrink-0 rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300 dark:focus-visible:ring-offset-zinc-950"
  >
    {saving ? "Submitting..." : "Submit"}
  </button>
</div>
      </form>
    </section>
  );
}