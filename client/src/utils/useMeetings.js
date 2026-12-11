import { useCallback, useEffect, useState } from "react";
import {
  getMeetings,
  getMonthlySummary,
  getTeamMembers,
  scheduleMeeting,
  saveMeetingNotes,
} from "../api/meetingsApi";

export default function useMeetings() {
  const [meetings, setMeetings] = useState({ upcoming: [], past: [] });
  const [summary, setSummary] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const [list, monthly, team] = await Promise.all([
        getMeetings(),
        getMonthlySummary(),
        getTeamMembers(),
      ]);
      setMeetings(list);
      setSummary(monthly);
      setMembers(team);
    } catch (err) {
      setError("Could not load meetings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const schedule = useCallback(
    async (payload) => {
      await scheduleMeeting(payload);
      await load();
    },
    [load]
  );

  const saveNotes = useCallback(
    async (meetingId, notes) => {
      await saveMeetingNotes(meetingId, notes);
      await load();
    },
    [load]
  );

  const reload = useCallback(() => {
    setLoading(true);
    return load();
  }, [load]);

  return { meetings, summary, members, loading, error, schedule, saveNotes, reload };
}