import { useEffect, useState } from 'react';
import { refreshPlatform, setCalendarConnected } from '../../api/settingsApi';
import { PLATFORM_META, REFRESH_COOLDOWN_SECONDS } from '../../utils/settingsConstants';
import { timeAgo } from '../../utils/settingsUtils';
import { SectionHeader, SubHeading, secondaryButton } from './ui';

function statusText(status, username) {
  if (!username) return { text: 'No username added', tone: 'muted' };
  if (status === 'failed') return { text: 'Profile incomplete: username not found', tone: 'error' };
  if (status === 'missing') return { text: 'Waiting for first sync', tone: 'muted' };
  return { text: 'Synced', tone: 'ok' };
}

const toneClass = {
  ok: 'text-indigo-700',
  error: 'text-red-600 dark:text-red-400',
  muted: 'text-slate-500 dark:text-slate-400',
};

export default function ConnectedAccountsSection({ accounts, profile, onChange, onGoToProfile }) {
  const [busy, setBusy] = useState('');
  const [errors, setErrors] = useState({});
  const [cooldowns, setCooldowns] = useState({});
  const [calendarBusy, setCalendarBusy] = useState(false);

  useEffect(() => {
    if (!Object.keys(cooldowns).length) return undefined;
    const timer = setInterval(() => {
      const now = Date.now();
      setCooldowns((prev) => {
        const next = {};
        Object.entries(prev).forEach(([key, until]) => {
          if (until > now) next[key] = until;
        });
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldowns]);

  const handleRefresh = async (platform) => {
    setBusy(platform);
    setErrors((prev) => ({ ...prev, [platform]: '' }));
    try {
      const updated = await refreshPlatform(platform);
      onChange({ ...accounts, platforms: { ...accounts.platforms, [platform]: updated } });
      setCooldowns((prev) => ({ ...prev, [platform]: Date.now() + REFRESH_COOLDOWN_SECONDS * 1000 }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, [platform]: err.message || 'Refresh failed. Showing the last saved data.' }));
    } finally {
      setBusy('');
    }
  };

  const toggleCalendar = async () => {
    setCalendarBusy(true);
    try {
      const next = !accounts.calendarConnected;
      await setCalendarConnected(next);
      onChange({ ...accounts, calendarConnected: next });
    } finally {
      setCalendarBusy(false);
    }
  };

  return (
    <section aria-labelledby="accounts-title">
      <SectionHeader
        title="Connected accounts"
        description="Your stats are refreshed automatically every few hours. You can also refresh by hand."
      />

      <ul className="max-w-2xl divide-y divide-slate-200 dark:divide-slate-800">
        {Object.entries(PLATFORM_META).map(([key, meta]) => {
          const username = profile[key];
          const info = accounts.platforms[key];
          const status = statusText(info?.status, username);
          const secondsLeft = cooldowns[key] ? Math.ceil((cooldowns[key] - Date.now()) / 1000) : 0;
          return (
            <li key={key} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {meta.label}
                  {username && <span className="ml-2 font-normal text-slate-500 dark:text-slate-400">{username}</span>}
                </p>
                <p className={`mt-0.5 text-xs ${toneClass[status.tone]}`}>
                  {status.text}
                  {username && info?.lastUpdated && (
                    <span className="text-slate-500 dark:text-slate-400"> / Last updated {timeAgo(info.lastUpdated)}</span>
                  )}
                </p>
                {errors[key] && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                    {errors[key]}
                  </p>
                )}
              </div>
              {username ? (
                <button
                  type="button"
                  className={secondaryButton}
                  disabled={busy === key || secondsLeft > 0}
                  onClick={() => handleRefresh(key)}
                >
                  {busy === key ? 'Refreshing...' : secondsLeft > 0 ? `Wait ${secondsLeft}s` : 'Refresh now'}
                </button>
              ) : (
                <button type="button" className={secondaryButton} onClick={onGoToProfile}>
                  Add username
                </button>
              )}
            </li>
          );
        })}
        <li className="py-4">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">LinkedIn</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Only your saved link is shown to the team. No data is fetched from LinkedIn.
          </p>
        </li>
      </ul>

      <SubHeading>Google Calendar</SubHeading>
      <div className="flex max-w-2xl items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {accounts.calendarConnected ? 'Permission granted' : 'Not connected yet'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Needed only to create meetings with a Meet link. It is asked the first time you schedule one.
          </p>
        </div>
        {accounts.calendarConnected && (
          <button type="button" className={secondaryButton} onClick={toggleCalendar} disabled={calendarBusy}>
            {calendarBusy ? 'Please wait...' : 'Disconnect'}
          </button>
        )}
      </div>
    </section>
  );
}