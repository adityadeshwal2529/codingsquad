import useLeaderboard from '../hooks/useLeaderboard';
import { FILTER_DEFS } from '../utils/leaderboardUtils';
import ComparisonSection from '../components/leaderboard/ComparisonSection';
import ContestView from '../components/leaderboard/ContestView';
import DoubtsView from '../components/leaderboard/DoubtsView';
import FilterBar from '../components/leaderboard/FilterBar';
import LeaderboardTabs from '../components/leaderboard/LeaderboardTabs';
import QuestionsView from '../components/leaderboard/QuestionsView';
import SidePanel from '../components/leaderboard/SidePanel';

export default function Leaderboard() {
  const lb = useLeaderboard();
  const members = lb.team.data ?? [];

  const contestOptions = (lb.contests.data ?? []).map((c) => ({
    value: c.id,
    label: `${c.name} (${c.dateLabel})`,
  }));

  // lb.contest / lb.questions / lb.doubts match the tab ids
  const activeData = lb[lb.tab].data;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Leaderboard</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Weekly standings close every Sunday night (IST).
        </p>
      </header>

      <LeaderboardTabs tab={lb.tab} onChange={lb.setTab} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0">
          {lb.tab === 'contest' && (
            <>
              <FilterBar
                filters={[{ key: 'contest', label: 'Contest (latest by default)', options: contestOptions }]}
                values={{ contest: lb.contestId ?? '' }}
                onChange={(_, value) => lb.setContestId(value)}
              />
              <ContestView board={lb.contest} trend={lb.trend} members={members} />
            </>
          )}

          {lb.tab === 'questions' && (
            <>
              <FilterBar
                filters={FILTER_DEFS}
                values={lb.filters.questions}
                onChange={(key, value) => lb.setFilter('questions', key, value)}
              />
              <QuestionsView board={lb.questions} topic={lb.filters.questions.topic} />
            </>
          )}

          {lb.tab === 'doubts' && (
            <>
              <FilterBar
                filters={FILTER_DEFS}
                values={lb.filters.doubts}
                onChange={(key, value) => lb.setFilter('doubts', key, value)}
              />
              <DoubtsView board={lb.doubts} members={members} />
            </>
          )}
        </main>

        <SidePanel tab={lb.tab} tabData={activeData} highlights={lb.highlights} />
      </div>

      <div className="mt-12 border-t border-slate-200 pt-10 dark:border-slate-800">
        <ComparisonSection
          members={members}
          comparison={lb.comparison}
          rankHistory={lb.rankHistory}
        />
      </div>
    </div>
  );
}