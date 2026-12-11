import { useState } from 'react';
import useMySpace from '../hooks/useMySpace';
import MySpaceSidebar from '../components/myspace/MySpaceSidebar';
import RevisionList from '../components/myspace/RevisionList';
import NotesSection from '../components/myspace/NotesSection';
import MeetingNotesSection from '../components/myspace/MeetingNotesSection';
import SectionSkeleton from '../components/myspace/SectionSkeleton';
import { BTN_PRIMARY } from '../utils/mySpaceUtils';

export default function MySpace() {
  const [section, setSection] = useState('revision');
  const space = useMySpace();

  const counts = {
    revision: space.revision.filter((i) => !i.revised).length,
    notes: space.notes.length,
    meetings: 0,
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="mb-8 text-2xl font-semibold text-slate-900 dark:text-slate-100">
        My Space
      </h1>

      <div className="flex gap-10">
        <MySpaceSidebar active={section} onChange={setSection} counts={counts} />

        <main className="min-w-0 flex-1">
          {space.loading ? (
            <SectionSkeleton />
          ) : space.error ? (
            <div>
              <p className="text-sm text-rose-700 dark:text-rose-400">{space.error}</p>
              <button type="button" className={`${BTN_PRIMARY} mt-3`} onClick={space.reload}>
                Try again
              </button>
            </div>
          ) : (
            <>
              {section === 'revision' && (
                <RevisionList
                  items={space.revision}
                  onMarkRevised={space.markRevised}
                  onAdd={space.addItem}
                />
              )}
              {section === 'notes' && (
                <NotesSection
                  notes={space.notes}
                  onSave={space.saveNoteItem}
                  onDelete={space.deleteNote}
                  onPin={space.pinNote}
                />
              )}
              {section === 'meetings' && (
                <MeetingNotesSection
                  meetings={space.meetings}
                  onToggle={space.toggleAction}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}