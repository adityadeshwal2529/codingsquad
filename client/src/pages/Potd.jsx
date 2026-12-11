import usePotd from "../hooks/usePotd";
import PotdSkeleton from "../components/potd/PotdSkeleton";
import ReminderStrip from "../components/potd/ReminderStrip";
import ProblemCard from "../components/potd/ProblemCard";
import PotdForm from "../components/potd/PotdForm";
import MemberFeed from "../components/potd/MemberFeed";
import StreakCard from "../components/potd/StreakCard";
import PreviousPotds from "../components/potd/PreviousPotds";

export default function Potd() {
  const {
    potd,
    feed,
    streak,
    previous,
    loading,
    error,
    reload,
    submit,
    addRevision,
    askHint,
    myRow,
    submitted,
  } = usePotd();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <h1 className="mb-5 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">POTD</h1>

      {loading && <PotdSkeleton />}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300/60 bg-rose-50 p-5 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-lg border border-rose-300 px-3 py-1.5 font-medium hover:bg-rose-100 dark:border-rose-400/30 dark:hover:bg-rose-500/20"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && potd && feed && streak && previous && (
        <div className="space-y-6">
          <ReminderStrip submitted={submitted} />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              <ProblemCard
                potd={potd}
                feed={feed}
                submitted={submitted}
                onAddRevision={addRevision}
                onAskHint={askHint}
              />
              <PotdForm submitted={submitted} myRow={myRow} onSubmit={submit} />
              <MemberFeed feed={feed} />
            </div>

            <aside className="space-y-8 lg:border-l lg:border-zinc-200 lg:pl-6 dark:lg:border-zinc-800">
              <StreakCard streak={streak} />
              <PreviousPotds items={previous} />
            </aside>
          </div>
        </div>
      )}
    </main>
  );
}