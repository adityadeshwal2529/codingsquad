import { useState } from 'react';
import useDoubts from '../hooks/useDoubts';
import DoubtFilters from '../components/doubts/DoubtFilters';
import DoubtList, { DoubtListSkeleton } from '../components/doubts/DoubtList';
import DoubtDetail from '../components/doubts/DoubtDetail';
import AskDoubtModal from '../components/doubts/AskDoubtModal';
import LinkedDoubts from '../components/doubts/LinkedDoubts';
import TopHelpers from '../components/doubts/TopHelpers';

export default function Doubts() {
  const d = useDoubts();
  const [openId, setOpenId] = useState(null);
  const [modal, setModal] = useState(null); // null | { mode: 'new' } | { mode: 'edit', doubt }

  const openDoubt = d.doubts.find((x) => x.id === openId);

  async function handleSubmit(payload) {
    if (modal.mode === 'edit') {
      await d.editDoubt(modal.doubt.id, payload);
    } else {
      const created = await d.addDoubt(payload);
      setOpenId(created.id);
    }
    setModal(null);
  }

  async function handleDelete() {
    if (!window.confirm('Delete this doubt and all its replies?')) return;
    await d.removeDoubt(openDoubt.id);
    setOpenId(null);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Doubts</h1>
        <button
          type="button" onClick={() => setModal({ mode: 'new' })}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Ask a doubt
        </button>
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {openDoubt ? (
            <DoubtDetail
              doubt={openDoubt}
              membersById={d.membersById}
              currentUserId={d.currentUserId}
              onBack={() => setOpenId(null)}
              onEdit={() => setModal({ mode: 'edit', doubt: openDoubt })}
              onDelete={handleDelete}
              onReply={d.addReply}
              onAccept={d.acceptReply}
            />
          ) : (
            <>
              <DoubtFilters filters={d.filters} onChange={d.setFilter} onReset={d.resetFilters} />
              {d.loading ? (
                <DoubtListSkeleton />
              ) : d.error ? (
                <div className="py-16 text-center">
                  <p className="text-sm text-rose-600 dark:text-rose-400">{d.error}</p>
                  <button
                    type="button" onClick={d.reload}
                    className="mt-3 rounded-md border border-zinc-300 px-4 py-2 text-sm text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <DoubtList
                  doubts={d.visible}
                  membersById={d.membersById}
                  currentUserId={d.currentUserId}
                  onOpen={setOpenId}
                  hasAny={d.doubts.length > 0}
                  onAsk={() => setModal({ mode: 'new' })}
                  onReset={d.resetFilters}
                />
              )}
            </>
          )}
        </div>

        <aside className="space-y-10">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
  <TopHelpers helpers={d.helpers} membersById={d.membersById} currentUserId={d.currentUserId} />
</div>
          <LinkedDoubts
            groups={d.linked}
            onSelect={(g) => {
              setOpenId(null);
              d.applyGroup(g);
            }}
          />
        </aside>
      </div>

      {modal && (
        <AskDoubtModal
          members={d.members}
          currentUserId={d.currentUserId}
          initial={modal.mode === 'edit' ? modal.doubt : null}
          onSubmit={handleSubmit}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}