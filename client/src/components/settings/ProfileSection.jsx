import { useEffect, useRef, useState } from 'react';
import { BRANCHES, YEARS } from '../../utils/settingsConstants';
import { applyTheme, getTheme, validateProfile } from '../../utils/settingsUtils';
import { Field, SaveBar, SectionHeader, SubHeading, inputClass, secondaryButton } from './ui';

export default function ProfileSection({ profile, onSave }) {
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [theme, setTheme] = useState(getTheme());
  const fileRef = useRef(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);

  const set = (key) => (e) => {
    setDraft((d) => ({ ...d, [key]: e.target.value }));
    setSaved(false);
  };

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Choose an image smaller than 2 MB.' }));
      return;
    }
    setErrors((prev) => ({ ...prev, photo: undefined }));
    setDraft((d) => ({ ...d, photoUrl: URL.createObjectURL(file) }));
    setSaved(false);
  };

  const handleSave = async () => {
    const found = validateProfile(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setSaveError('');
    try {
      await onSave('profile', draft);
      setSaved(true);
    } catch (err) {
      setSaveError(err.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  const changeTheme = (next) => {
    applyTheme(next);
    setTheme(next);
  };

  const initial = (draft.name || '?').trim().charAt(0).toUpperCase();

  return (
    <section aria-labelledby="profile-title">
      <SectionHeader title="Profile" description="This is what your team sees on your member card." />

      <div className="flex items-center gap-4">
        {draft.photoUrl ? (
          <img src={draft.photoUrl} alt="Your profile" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-xl font-semibold text-indigo-700">
            {initial}
          </div>
        )}
        <div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
          <button type="button" className={secondaryButton} onClick={() => fileRef.current?.click()}>
            Change photo
          </button>
          {errors.photo && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.photo}</p>}
        </div>
      </div>

      <div className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5">
        <div className="col-span-2">
          <Field label="Name" htmlFor="name" error={errors.name}>
            <input id="name" className={inputClass} value={draft.name} onChange={set('name')} />
          </Field>
        </div>
        <Field label="Year" htmlFor="year" error={errors.year}>
          <select id="year" className={inputClass} value={draft.year} onChange={set('year')}>
            <option value="">Select year</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Branch" htmlFor="branch" error={errors.branch}>
          <select id="branch" className={inputClass} value={draft.branch} onChange={set('branch')}>
            <option value="">Select branch</option>
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </Field>
        <Field label="LeetCode username" htmlFor="leetcode" error={errors.leetcode}>
          <input id="leetcode" className={inputClass} value={draft.leetcode} onChange={set('leetcode')} />
        </Field>
        <Field label="GitHub username" htmlFor="github" optional error={errors.github}>
          <input id="github" className={inputClass} value={draft.github} onChange={set('github')} />
        </Field>
        <Field label="Codeforces username" htmlFor="codeforces" optional error={errors.codeforces}>
          <input id="codeforces" className={inputClass} value={draft.codeforces} onChange={set('codeforces')} />
        </Field>
        <Field label="CodeChef username" htmlFor="codechef" optional error={errors.codechef}>
          <input id="codechef" className={inputClass} value={draft.codechef} onChange={set('codechef')} />
        </Field>
        <div className="col-span-2">
          <Field
            label="LinkedIn profile link"
            htmlFor="linkedin"
            error={errors.linkedin}
            hint="Paste the full link from your LinkedIn profile."
          >
            <input id="linkedin" className={inputClass} value={draft.linkedin} onChange={set('linkedin')} />
          </Field>
        </div>
      </div>

      <div className="max-w-2xl">
        <SaveBar
          helper="Changing a username refreshes your stats on the next sync."
          dirty={dirty}
          saving={saving}
          saved={saved}
          error={saveError}
          onSave={handleSave}
        />
      </div>

      <SubHeading>Theme</SubHeading>
      <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-md border border-slate-300 p-1 dark:border-slate-700">
        {['light', 'dark'].map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={theme === option}
            onClick={() => changeTheme(option)}
            className={`rounded px-4 py-1.5 text-sm font-medium capitalize focus:outline-none focus:ring-2 focus:ring-indigo-600/30 ${
              theme === option
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}