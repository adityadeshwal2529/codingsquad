import { useEffect, useState } from 'react';
import { NOTIFICATION_EVENTS, REMINDER_LEADS } from '../../utils/settingsConstants';
import { Field, SaveBar, SectionHeader, Toggle, inputClass } from './ui';

export default function NotificationsSection({ notifications, onSave }) {
  const [draft, setDraft] = useState(notifications);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setDraft(notifications);
  }, [notifications]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(notifications);

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      await onSave('notifications', draft);
      setSaved(true);
    } catch (err) {
      setSaveError(err.message || 'Could not save notification settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="notifications-title">
      <SectionHeader
        title="Notifications"
        description="Emails are sent to your account email. Everything also shows up in the in-app list."
      />

      <div className="max-w-2xl divide-y divide-slate-200 dark:divide-slate-800">
        {NOTIFICATION_EVENTS.map((event) => (
          <Toggle
            key={event.key}
            label={event.label}
            description={event.hint}
            checked={draft[event.key]}
            onChange={(value) => {
              setDraft((d) => ({ ...d, [event.key]: value }));
              setSaved(false);
            }}
          />
        ))}
      </div>

      <div className="mt-6 max-w-xs">
        <Field label="Contest reminder timing" htmlFor="lead" hint="Applies to contest and meeting reminders.">
          <select
            id="lead"
            className={inputClass}
            value={draft.contestLeadMinutes}
            onChange={(e) => {
              setDraft((d) => ({ ...d, contestLeadMinutes: Number(e.target.value) }));
              setSaved(false);
            }}
          >
            {REMINDER_LEADS.map((lead) => (
              <option key={lead.value} value={lead.value}>
                {lead.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="max-w-2xl">
        <SaveBar
          helper="Turning an email off does not remove it from the in-app list."
          dirty={dirty}
          saving={saving}
          saved={saved}
          error={saveError}
          onSave={handleSave}
        />
      </div>
    </section>
  );
}