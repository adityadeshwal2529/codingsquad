import { useCallback, useEffect, useState } from 'react';
import {
  addRevisionItem,
  fetchMeetingNotes,
  fetchNotes,
  fetchRevisionItems,
  markRevisionRevised,
  removeNote,
  saveNote,
  toggleActionItem,
  togglePinNote,
} from '../api/mySpaceApi';

export default function useMySpace() {
  const [revision, setRevision] = useState([]);
  const [notes, setNotes] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [r, n, m] = await Promise.all([
        fetchRevisionItems(),
        fetchNotes(),
        fetchMeetingNotes(),
      ]);
      setRevision(r);
      setNotes(n);
      setMeetings(m);
    } catch {
      setError('Could not load My Space. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markRevised = async (id, stillStuck) => {
    const updated = await markRevisionRevised(id, stillStuck);
    setRevision((prev) => prev.map((i) => (i.id === id ? updated : i)));
  };

  const addItem = async (data) => {
    const item = await addRevisionItem(data);
    setRevision((prev) => [item, ...prev]);
  };

  const saveNoteItem = async (data) => {
    const note = await saveNote(data);
    setNotes((prev) =>
      data.id ? prev.map((n) => (n.id === data.id ? note : n)) : [note, ...prev]
    );
  };

  const deleteNote = async (id) => {
    await removeNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const pinNote = async (id) => {
    const updated = await togglePinNote(id);
    setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
  };

  const toggleAction = async (meetingId, itemId) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              actionItems: m.actionItems.map((a) =>
                a.id === itemId ? { ...a, done: !a.done } : a
              ),
            }
          : m
      )
    );
    await toggleActionItem(meetingId, itemId);
  };

  return {
    revision,
    notes,
    meetings,
    loading,
    error,
    reload: load,
    markRevised,
    addItem,
    saveNoteItem,
    deleteNote,
    pinNote,
    toggleAction,
  };
}