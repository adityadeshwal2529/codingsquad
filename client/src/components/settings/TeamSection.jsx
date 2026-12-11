import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaveTeam } from '../../api/settingsApi';
import { ConfirmDialog, SectionHeader, SubHeading, dangerButton, secondaryButton } from './ui';

export default function TeamSection({ team }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(team.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy. Select the code and copy it manually.');
    }
  };

  const handleLeave = async () => {
    setBusy(true);
    setError('');
    try {
      await leaveTeam();
      navigate('/team-setup');
    } catch (err) {
      setError(err.message || 'Could not leave the team.');
      setConfirmOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const count = team.members.length;

  return (
    <section aria-labelledby="team-title">
      <SectionHeader title="Team" description="Details of the team you are part of." />

      <dl className="max-w-2xl divide-y divide-slate-200 dark:divide-slate-800">
        <div className="flex items-center justify-between py-4">
          <dt className="text-sm text-slate-500 dark:text-slate-400">Team name</dt>
          <dd className="text-sm font-medium text-slate-900 dark:text-slate-100">{team.name}</dd>
        </div>
        <div className="flex items-center justify-between py-4">
          <dt className="text-sm text-slate-500 dark:text-slate-400">Members</dt>
          <dd className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {count} {count === 1 ? 'member' : 'members'}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="text-sm text-slate-500 dark:text-slate-400">Invite code</dt>
          <dd className="flex items-center gap-3">
            <code className="rounded bg-slate-100 px-2 py-1 text-sm font-semibold tracking-widest text-slate-900 dark:bg-slate-800 dark:text-slate-100">
              {team.inviteCode}
            </code>
            <button type="button" className={secondaryButton} onClick={copyCode}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Anyone with this code can join the team directly.
      </p>
      {error && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      <SubHeading>Leave team</SubHeading>
      {team.isAdmin ? (
        <p className="max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          You are the admin of this team, so you cannot leave it. If you want to stop, delete the team from the Team
          admin section.
        </p>
      ) : (
        <div className="flex max-w-2xl items-center justify-between gap-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You will lose access to the team dashboard, POTD and doubts. Your personal notes stay in My Space.
          </p>
          <button type="button" className={dangerButton} onClick={() => setConfirmOpen(true)}>
            Leave team
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        danger
        busy={busy}
        title="Leave this team?"
        message={`You will be removed from ${team.name}. You can join again later with the invite code.`}
        confirmLabel="Leave team"
        onConfirm={handleLeave}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}