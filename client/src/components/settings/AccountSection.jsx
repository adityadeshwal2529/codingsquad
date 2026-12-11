import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword, deleteAccount, logout } from '../../api/settingsApi';
import {
  ConfirmDialog,
  Field,
  SectionHeader,
  SubHeading,
  dangerButton,
  inputClass,
  primaryButton,
  secondaryButton,
} from './ui';

export default function AccountSection({ account }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setMessage('');
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.current) found.current = 'Enter your current password.';
    if (form.next.length < 8) found.next = 'Use at least 8 characters.';
    if (form.next !== form.confirm) found.confirm = 'Passwords do not match.';
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await changePassword({ current: form.current, next: form.next });
      setForm({ current: '', next: '', confirm: '' });
      setMessage('Password changed.');
    } catch (err) {
      setErrors({ current: err.message || 'Could not change the password.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout(); // connect this to your real auth logout (clear token/cookie) when the backend is ready
    navigate('/login');
  };

  const handleDelete = async () => {
    setBusy(true);
    setError('');
    try {
      await deleteAccount();
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Could not delete your account.');
      setDeleteOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="account-title">
      <SectionHeader title="Account" />

      <dl className="max-w-2xl">
        <div className="flex items-center justify-between py-2">
          <dt className="text-sm text-slate-500 dark:text-slate-400">Email</dt>
          <dd className="text-sm font-medium text-slate-900 dark:text-slate-100">{account.email}</dd>
        </div>
        <div className="flex items-center justify-between py-2">
          <dt className="text-sm text-slate-500 dark:text-slate-400">Sign-in method</dt>
          <dd className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {account.authMethod === 'google' ? 'Google' : 'Email and password'}
          </dd>
        </div>
      </dl>

      <SubHeading>Password</SubHeading>
      {account.authMethod === 'password' ? (
        <form onSubmit={handlePassword} className="max-w-sm space-y-4" noValidate>
          <Field label="Current password" htmlFor="current-password" error={errors.current}>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={form.current}
              onChange={set('current')}
            />
          </Field>
          <Field label="New password" htmlFor="new-password" error={errors.next} hint="At least 8 characters.">
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              value={form.next}
              onChange={set('next')}
            />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm-password" error={errors.confirm}>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              value={form.confirm}
              onChange={set('confirm')}
            />
          </Field>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-indigo-700" role="status">
              {message}
            </p>
            <button type="submit" className={primaryButton} disabled={saving}>
              {saving ? 'Saving...' : 'Change password'}
            </button>
          </div>
        </form>
      ) : (
        <p className="max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          You sign in with Google, so there is no password to change here.
        </p>
      )}

      <SubHeading>Session</SubHeading>
      <div className="flex max-w-2xl items-center justify-between gap-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">Sign out of Coding Squad on this device.</p>
        <button type="button" className={secondaryButton} onClick={handleLogout}>
          Log out
        </button>
      </div>

      <SubHeading>Delete account</SubHeading>
      <div className="flex max-w-2xl items-center justify-between gap-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Permanently deletes your profile, notes, POTD entries and doubts. This cannot be undone.
        </p>
        <button type="button" className={dangerButton} onClick={() => setDeleteOpen(true)}>
          Delete account
        </button>
      </div>
      {error && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      <ConfirmDialog
        open={deleteOpen}
        danger
        busy={busy}
        title="Delete your account?"
        message="All your data is removed and you leave your team. This cannot be undone."
        confirmLabel="Delete account"
        requireText="DELETE"
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </section>
  );
}