import { useCallback, useEffect, useState } from "react";
import {
  CURRENT_USER_ID,
  getTodayPotd,
  getPotdFeed,
  getStreakInfo,
  getPreviousPotds,
  submitPotdEntry,
  addToRevision,
  requestHint,
} from "../api/potdApi";

export default function usePotd() {
  const [potd, setPotd] = useState(null);
  const [feed, setFeed] = useState(null);
  const [streak, setStreak] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const p = await getTodayPotd();
      const [f, s, prev] = await Promise.all([
        getPotdFeed(p.id),
        getStreakInfo(),
        getPreviousPotds(),
      ]);
      setPotd(p);
      setFeed(f);
      setStreak(s);
      setPrevious(prev);
    } catch (e) {
      setError(e.message || "Could not load today's POTD.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Throws on failure so the form can show the error message
  const submit = useCallback(
    async (payload) => {
      await submitPotdEntry(potd.id, payload);
      const [f, s, prev] = await Promise.all([
        getPotdFeed(potd.id),
        getStreakInfo(),
        getPreviousPotds(),
      ]);
      setFeed(f);
      setStreak(s);
      setPrevious(prev);
    },
    [potd]
  );

  const addRevision = useCallback(() => addToRevision(potd), [potd]);
  const askHint = useCallback(() => requestHint(potd), [potd]);

  const myRow = feed?.rows.find((r) => r.member.id === CURRENT_USER_ID) || null;
  const submitted = Boolean(myRow?.status);

  return { potd, feed, streak, previous, loading, error, reload: load, submit, addRevision, askHint, myRow, submitted };
}