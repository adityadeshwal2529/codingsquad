// Overwrite the earlier single-file version with this one.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useContests from "../hooks/useContests";
import ContestsSkeleton from "../components/contests/ContestsSkeleton";
import UpcomingContests from "../components/contests/UpcomingContests";
import LastContestCard from "../components/contests/LastContestCard";
import ContestCalendar from "../components/contests/ContestCalendar";
import PostMortemsSection from "../components/contests/PostMortemsSection";
import ComparisonSection from "../components/contests/ComparisonSection";
import PostMortemPanel from "../components/contests/PostMortemPanel";
import { muted } from "../components/contests/ui";
import { HOUR, dayKey, fmtTime } from "../utils/contestTime";
import { POSTMORTEM_WINDOW_HOURS } from "../utils/contestConfig";

export default function Contests() {
  const navigate = useNavigate();
  const { loading, error, now, meId, members, contests, results, postMortems, rsvps, drafts, setRsvp, saveDraft, postPm } =
    useContests();

  const [selDay, setSelDay] = useState(null);
  const [month, setMonth] = useState(null);
  const [panelId, setPanelId] = useState(null);

  const done = useMemo(() => contests.filter((c) => c.end <= now), [contests, now]);
  const upcoming = useMemo(() => contests.filter((c) => c.end > now).slice(0, 6), [contests, now]);
  const byDay = useMemo(() => {
    const o = {};
    contests.forEach((c) => {
      o[dayKey(c.start)] = c;
    });
    return o;
  }, [contests]);

  const lastMine = useMemo(
    () => [...done].reverse().find((c) => results[c.id]?.[meId]?.took),
    [done, results, meId]
  );

  const stats = useMemo(() => {
    const mine = done.map((c) => results[c.id]?.[meId]).filter((r) => r?.took);
    if (!mine.length) return null;
    return {
      count: mine.length,
      best: Math.min(...mine.map((r) => r.rank)),
      avg: Math.round(mine.reduce((sum, r) => sum + r.rank, 0) / mine.length),
    };
  }, [done, results, meId]);

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <p className="font-medium">Something went wrong</p>
        <p className={`text-sm ${muted}`}>{error}</p>
      </div>
    );
  }
  if (loading) return <ContestsSkeleton />;

  const latestDone = done[done.length - 1];
  const activeDay = selDay ?? (latestDone ? dayKey(latestDone.start) : dayKey(now));
  const activeMonth =
    month ??
    (() => {
      const [y, m] = activeDay.split("-").map(Number);
      return { y, m: m - 1 };
    })();

  const shiftMonth = (delta) => {
    const t = activeMonth.m + delta;
    setMonth({ y: activeMonth.y + Math.floor(t / 12), m: ((t % 12) + 12) % 12 });
  };

  const selected = byDay[activeDay] || null;
  const status = !selected ? null : selected.start > now ? "upcoming" : selected.end > now ? "live" : "done";

  const panelContest = panelId ? contests.find((c) => c.id === panelId) : null;
  const panelResult = panelContest ? results[panelContest.id]?.[meId] : null;
  const windowEnd = panelContest ? panelContest.end + POSTMORTEM_WINDOW_HOURS * HOUR : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-medium">Contests</h1>
          <p className={`text-sm ${muted}`}>LeetCode weekly and biweekly. All times in IST.</p>
        </div>
        <p className={`text-xs ${muted}`}>Last updated 3 hours ago</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <UpcomingContests
          contests={upcoming}
          now={now}
          members={members}
          meId={meId}
          rsvps={rsvps}
          onRsvp={setRsvp}
        />
        <div className="space-y-4">
          <LastContestCard
            contest={lastMine}
            result={lastMine ? results[lastMine.id][meId] : null}
            postMortem={lastMine ? postMortems[lastMine.id]?.[meId] : null}
            onOpenPostMortem={() => setPanelId(lastMine.id)}
          />
          <ContestCalendar
            month={activeMonth}
            today={dayKey(now)}
            selDay={activeDay}
            byDay={byDay}
            stats={stats}
            onShift={shiftMonth}
            onSelect={setSelDay}
          />
        </div>
      </div>

      <PostMortemsSection
        contest={selected}
        status={status}
        members={members}
        meId={meId}
        results={selected ? results[selected.id] || {} : {}}
        pms={selected ? postMortems[selected.id] || {} : {}}
        onWrite={() => setPanelId(selected.id)}
        onSchedule={() => navigate("/meetings", { state: { contestId: selected.id, contestName: selected.name } })}
      />

      <ComparisonSection
        contest={selected}
        status={status}
        members={members}
        meId={meId}
        results={selected ? results[selected.id] || {} : {}}
        pms={selected ? postMortems[selected.id] || {} : {}}
        now={now}
      />

      {panelContest && panelResult?.took && (
        <PostMortemPanel
          key={panelContest.id}
          contest={panelContest}
          result={panelResult}
          initial={drafts[panelContest.id] || postMortems[panelContest.id]?.[meId] || null}
          due={
            now > windowEnd
              ? "The window has closed, it will show as filled late."
              : `Fill by ${fmtTime(windowEnd)}`
          }
          onClose={() => setPanelId(null)}
          onSaveDraft={(form) => saveDraft(panelContest.id, form)}
          onPost={async (data) => {
            await postPm(panelContest.id, data);
            setPanelId(null);
          }}
        />
      )}
    </div>
  );
}