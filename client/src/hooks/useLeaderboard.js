import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/leaderboardApi';
import { DEFAULT_FILTERS } from '../utils/leaderboardUtils';

// Runs an async function and tracks { data, loading, error }.
// Old data stays visible (dimmed by the UI) while a new request is running.
function useAsync(fn, deps, enabled = true) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({ data: null, loading: false, error: err?.message || 'Something went wrong' });
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, nonce]);

  return { ...state, reload: () => setNonce((n) => n + 1) };
}

export default function useLeaderboard() {
  const [tab, setTab] = useState('contest');
  const [contestId, setContestId] = useState(null);
  const [filters, setFilters] = useState({
    questions: { ...DEFAULT_FILTERS },
    doubts: { ...DEFAULT_FILTERS },
  });

  const setFilter = useCallback((tabId, key, value) => {
    setFilters((f) => ({ ...f, [tabId]: { ...f[tabId], [key]: value } }));
  }, []);

  // Static data (does not depend on the tab)
  const team = useAsync(() => api.getTeamMembers(), []);
  const contests = useAsync(() => api.getContests(), []);
  const trend = useAsync(() => api.getContestTrend(), []);
  const rankHistory = useAsync(() => api.getRankHistory(), []);
  const highlights = useAsync(() => api.getHighlights(), []);
  const comparison = useAsync(() => api.getComparison(), []);

  // Latest contest is selected by default.
  useEffect(() => {
    if (!contestId && contests.data?.length) setContestId(contests.data[0].id);
  }, [contests.data, contestId]);

  // Tab data
  const contest = useAsync(() => api.getContestBoard(contestId), [contestId], tab === 'contest' && !!contestId);
  const questions = useAsync(
    () => api.getQuestionsBoard(filters.questions),
    [filters.questions],
    tab === 'questions'
  );
  const doubts = useAsync(
    () => api.getDoubtsBoard(filters.doubts),
    [filters.doubts],
    tab === 'doubts'
  );

  return {
    tab,
    setTab,
    team,
    contests,
    contestId,
    setContestId,
    contest,
    trend,
    questions,
    doubts,
    filters,
    setFilter,
    rankHistory,
    highlights,
    comparison,
  };
}