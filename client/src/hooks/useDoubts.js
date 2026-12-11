import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../api/doubts';
import { filterDoubts, groupLinked, sortDoubts, topHelpers } from '../utils/doubtUtils';

export const DEFAULT_FILTERS = {
  duration: 'all',
  sort: 'newest',
  topic: 'all',
  source: 'all',
  difficulty: 'all',
  status: 'all',
  problem: '',
  problemLabel: '',
};

export default function useDoubts() {
  const [doubts, setDoubts] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [d, m] = await Promise.all([api.fetchDoubts(), api.fetchMembers()]);
      setDoubts(d);
      setMembers(m);
    } catch (e) {
      setError(e.message || 'Could not load doubts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const resetFilters = () => setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }));

  const applyGroup = (g) => {
    if (g.kind === 'topic') setFilters({ ...DEFAULT_FILTERS, topic: g.value });
    else setFilters({ ...DEFAULT_FILTERS, problem: g.value, problemLabel: g.label });
  };

  const replaceOne = (updated) =>
    setDoubts((list) => list.map((d) => (d.id === updated.id ? updated : d)));

  const addDoubt = async (payload) => {
    const created = await api.createDoubt(payload);
    setDoubts((l) => [created, ...l]);
    return created;
  };
  const editDoubt = async (id, patch) => replaceOne(await api.updateDoubt(id, patch));
  const removeDoubt = async (id) => {
    await api.deleteDoubt(id);
    setDoubts((l) => l.filter((d) => d.id !== id));
  };
  const addReply = async (id, body) => replaceOne(await api.addReply(id, body));
  const acceptReply = async (id, replyId) => replaceOne(await api.acceptReply(id, replyId));

  const membersById = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members]);
  const visible = useMemo(
    () => sortDoubts(filterDoubts(doubts, filters), filters.sort),
    [doubts, filters]
  );
  const linked = useMemo(() => groupLinked(doubts), [doubts]);
  const helpers = useMemo(() => topHelpers(doubts), [doubts]);

  return {
    currentUserId: api.CURRENT_USER_ID,
    doubts, visible, linked, helpers, members, membersById,
    loading, error, reload: load,
    filters, setFilter, resetFilters, applyGroup,
    addDoubt, editDoubt, removeDoubt, addReply, acceptReply,
  };
}