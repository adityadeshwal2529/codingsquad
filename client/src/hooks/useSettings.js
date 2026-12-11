import { useCallback, useEffect, useState } from 'react';
import { getSettings, saveSection } from '../api/settingsApi';

export default function useSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setSettings(await getSettings());
    } catch (err) {
      setError(err.message || 'Could not load settings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(async (section, values) => {
    const updated = await saveSection(section, values);
    setSettings((prev) => ({ ...prev, [section]: updated }));
    return updated;
  }, []);

  const updateLocal = useCallback((section, value) => {
    setSettings((prev) => ({ ...prev, [section]: value }));
  }, []);

  return { settings, loading, error, reload: load, save, updateLocal };
}