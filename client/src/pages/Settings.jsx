import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import useSettings from '../hooks/useSettings';
import { SECTIONS } from '../utils/settingsConstants';
import SettingsNav from '../components/settings/SettingsNav';
import ProfileSection from '../components/settings/ProfileSection';
import NotificationsSection from '../components/settings/NotificationsSection';
import PrivacySection from '../components/settings/PrivacySection';
import ConnectedAccountsSection from '../components/settings/ConnectedAccountsSection';
import TeamSection from '../components/settings/TeamSection';
import TeamAdminSection from '../components/settings/TeamAdminSection';
import AccountSection from '../components/settings/AccountSection';
import { primaryButton } from '../components/settings/ui';

function SettingsSkeleton() {
  return (
    <div className="max-w-2xl animate-pulse space-y-4" aria-hidden="true">
      <div className="h-7 w-40 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-72 rounded bg-slate-200 dark:bg-slate-800" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-10 w-full rounded bg-slate-200 dark:bg-slate-800" />
      ))}
    </div>
  );
}

export default function Settings() {
  const { settings, loading, error, reload, save, updateLocal } = useSettings();
  const [params, setParams] = useSearchParams();

  const visibleSections = useMemo(
    () => SECTIONS.filter((s) => !s.adminOnly || settings?.team?.isAdmin),
    [settings]
  );

  const requested = params.get('section');
  const active = visibleSections.some((s) => s.id === requested) ? requested : 'profile';
  const setActive = (id) => setParams({ section: id }, { replace: true });

  const saveTeamSettings = async (values) => {
    // Mock: wire to PATCH /teams/:id/settings later
    const { saveSection } = await import('../api/settingsApi');
    const updated = await saveSection('team', values);
    updateLocal('team', updated);
  };

  const renderSection = () => {
    switch (active) {
      case 'profile':
        return <ProfileSection profile={settings.profile} onSave={save} />;
      case 'notifications':
        return <NotificationsSection notifications={settings.notifications} onSave={save} />;
      case 'privacy':
        return <PrivacySection privacy={settings.privacy} onSave={save} />;
      case 'accounts':
        return (
          <ConnectedAccountsSection
            accounts={settings.accounts}
            profile={settings.profile}
            onChange={(value) => updateLocal('accounts', value)}
            onGoToProfile={() => setActive('profile')}
          />
        );
      case 'team':
        return <TeamSection team={settings.team} />;
      case 'admin':
        return (
          <TeamAdminSection
            team={settings.team}
            onSaveTeam={saveTeamSettings}
            onTeamChange={(team) => updateLocal('team', team)}
          />
        );
      case 'account':
        return <AccountSection account={settings.account} />;
      default:
        return null;
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="mb-8 text-2xl font-semibold text-slate-900 dark:text-slate-100">Settings</h1>

      {error ? (
        <div role="alert" className="max-w-md">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button type="button" onClick={reload} className={`${primaryButton} mt-4`}>
            Try again
          </button>
        </div>
      ) : (
        <div className="flex gap-12">
          <SettingsNav sections={visibleSections} active={active} onChange={setActive} />
          <div className="min-w-0 flex-1">{loading || !settings ? <SettingsSkeleton /> : renderSection()}</div>
        </div>
      )}
    </main>
  );
}