import { useEffect, useState } from 'react';
import { PRIVACY_ITEMS } from '../../utils/settingsConstants';
import { SaveBar, SectionHeader, Toggle } from './ui';

export default function PrivacySection({ privacy, onSave }) {
  const [draft, setDraft] = useState(privacy);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setDraft(privacy);
  }, [privacy]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(privacy);

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      await onSave('privacy', draft);
      setSaved(true);
    } catch (err) {
      setSaveError(err.message || 'Could not save privacy settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="privacy-title">
      <SectionHeader
        title="Privacy"
        description="Choose which of your stats your team can see. Your name, photo and profile links are always visible to the team."
      />

      <div className="max-w-2xl divide-y divide-slate-200 dark:divide-slate-800">
        {PRIVACY_ITEMS.map((item) => (
          <Toggle
            key={item.key}
            label={item.label}
            description={item.hint}
            checked={draft[item.key]}
            onChange={(value) => {
              setDraft((d) => ({ ...d, [item.key]: value }));
              setSaved(false);
            }}
          />
        ))}
      </div>

      <div className="max-w-2xl">
        <SaveBar
          helper="Hidden stats show as private to everyone else on the team."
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