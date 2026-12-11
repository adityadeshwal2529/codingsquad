import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteTeam, regenerateInviteCode, removeMember } from '../../api/settingsApi';
import {
  ConfirmDialog,
  Field,
  SaveBar,
  SectionHeader,
  SubHeading,
  dangerButton,
  inputClass,
  secondaryButton,
} from './ui';

const STREAK_RULES = [
  { value: 'soft', label: 'Soft', hint: 'The team streak continues if most active members solved the POTD that day.' },
  { value: 'strict', label: 'Strict', hint: 'The team streak breaks if even one member misses the POTD.' },
];

export default function TeamAdminSection({ team, onSaveTeam, onTeamChange }) {
  const navigate = useNavigate();
  const [name, setName] = useState(team.name);
  const [rule, setRule] = useState(team.streakRule);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [dialog, setDialog] = useState(null); // { type: 'regenerate' | 'remove' | 'delete', member? }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setName(team.name);
    setRule(team.streakRule);
  }, [team.name, team.streakRule]);

  const dirty = name.trim() !== team.name || rule !== team.streakRule;

  const handleSave = async () => {
    if (!name.trim()) {
      setSaveError('Team name cannot be empty.');
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      await onSaveTeam({ name: name.trim(), streakRule: rule });
      setSaved(true);
    } catch (err) {
      setSaveError(err.message || 'Could not save team settings.');
    } finally {
      setSaving(false);
    }
  };

  const runDialogAction = async () => {
    setBusy(true);
    setError('');
    try {
      if (dialog.type === 'regenerate') {
        onTeamChange(await regenerateInviteCode());
      } else if (dialog.type === 'remove') {
        onTeamChange(await removeMember(dialog.member.id));
      } else if (dialog.type === 'delete') {
        await deleteTeam();
        navigate('/team-setup');
      }
      setDialog(null);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setDialog(null);
    } finally {
      setBusy(false);
    }
  };

  const dialogProps = {
    regenerate: {
      title: 'Generate a new invite code?',
      message: 'The old code and invite link stop working immediately. Share the new code with people who still need to join.',
      confirmLabel: 'Generate new code',
      danger: false,
    },
    remove: {
      title: `Remove ${dialog?.member?.name}?`,
      message: 'They lose access to the team. They can join again only with the invite code.',
      confirmLabel: 'Remove member',
      danger: true,
    },
    delete: {
      title: 'Delete this team?',
      message: 'All team data (POTD entries, doubts, post-mortems, meetings and leaderboard history) is deleted for every member. This cannot be undone.',
      confirmLabel: 'Delete team',
      danger: true,
      requireText: team.name,
    },
  };

  const current = dialog ? dialogProps[dialog.type] : null;

  return (
    <section aria-labelledby="admin-title">
      <SectionHeader title="Team admin" description="Only you can see this section. Changes affect every member." />

      <div className="max-w-2xl space-y-6">
        <Field label="Team name" htmlFor="team-name">
          <input
            id="team-name"
            className={inputClass}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
          />
        </Field>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-200">Team streak rule</legend>
          <div className="space-y-3">
            {STREAK_RULES.map((option) => (
              <label key={option.value} className="flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="streak-rule"
                  value={option.value}
                  checked={rule === option.value}
                  onChange={() => {
                    setRule(option.value);
                    setSaved(false);
                  }}
                  className="mt-1 h-4 w-4 accent-indigo-600"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">{option.label}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{option.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="max-w-2xl">
        <SaveBar
          helper="Streak rule changes apply from the next day."
          dirty={dirty}
          saving={saving}
          saved={saved}
          error={saveError}
          onSave={handleSave}
        />
      </div>

      <SubHeading>Invite code</SubHeading>
      <div className="flex max-w-2xl items-center justify-between gap-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Current code: <code className="font-semibold tracking-widest text-slate-900 dark:text-slate-100">{team.inviteCode}</code>
        </p>
        <button type="button" className={secondaryButton} onClick={() => setDialog({ type: 'regenerate' })}>
          Regenerate
        </button>
      </div>

      <SubHeading>Members</SubHeading>
      <ul className="max-w-2xl divide-y divide-slate-200 dark:divide-slate-800">
        {team.members.map((member) => (
          <li key={member.id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {member.name}
                {member.role === 'admin' && <span className="ml-2 text-xs font-normal text-indigo-700">Admin</span>}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{member.year}</p>
            </div>
            {member.role !== 'admin' && (
              <button type="button" className={dangerButton} onClick={() => setDialog({ type: 'remove', member })}>
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {error && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      <SubHeading>Delete team</SubHeading>
      <div className="flex max-w-2xl items-center justify-between gap-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">Permanently deletes the team and all its data.</p>
        <button type="button" className={dangerButton} onClick={() => setDialog({ type: 'delete' })}>
          Delete team
        </button>
      </div>

      <ConfirmDialog
        open={Boolean(dialog)}
        busy={busy}
        title={current?.title || ''}
        message={current?.message || ''}
        confirmLabel={current?.confirmLabel}
        danger={current?.danger}
        requireText={current?.requireText}
        onConfirm={runDialogAction}
        onCancel={() => setDialog(null)}
      />
    </section>
  );
}