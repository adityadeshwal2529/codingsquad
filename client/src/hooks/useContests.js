import { useCallback, useEffect, useState } from "react";
import { fetchContestsData, toggleRsvp, saveDraft as apiSaveDraft, postPostMortem } from "../api/contestsApi";

export default function useContests() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let alive = true;
    fetchContestsData()
      .then((d) => alive && setData(d))
      .catch(() => alive && setError("Couldn't load contests. Refresh the page to try again."));
    const tick = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      alive = false;
      clearInterval(tick);
    };
  }, []);

  const setRsvp = useCallback(async (contestId, going) => {
    setData((d) => ({ ...d, rsvps: { ...d.rsvps, [contestId]: going } }));
    try {
      await toggleRsvp(contestId, going);
    } catch {
      setData((d) => ({ ...d, rsvps: { ...d.rsvps, [contestId]: !going } }));
    }
  }, []);

  const saveDraft = useCallback(async (contestId, draft) => {
    setData((d) => ({ ...d, drafts: { ...d.drafts, [contestId]: draft } }));
    try {
      await apiSaveDraft(contestId, draft);
    } catch {
      // Draft saving is best effort, the form keeps its own state.
    }
  }, []);

  const postPm = useCallback(async (contestId, form) => {
    const saved = await postPostMortem(contestId, form);
    setData((d) => {
      const drafts = { ...d.drafts };
      delete drafts[contestId];
      return {
        ...d,
        drafts,
        postMortems: {
          ...d.postMortems,
          [contestId]: { ...(d.postMortems[contestId] || {}), [d.meId]: saved },
        },
      };
    });
  }, []);

  return {
    loading: !data && !error,
    error,
    now,
    meId: data?.meId ?? null,
    members: data?.members ?? [],
    contests: data?.contests ?? [],
    results: data?.results ?? {},
    postMortems: data?.postMortems ?? {},
    rsvps: data?.rsvps ?? {},
    drafts: data?.drafts ?? {},
    setRsvp,
    saveDraft,
    postPm,
  };
}