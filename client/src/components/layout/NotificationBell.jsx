import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";

// Mock data for now. Later this comes from the API and the socket event "notification:new"
const INITIAL = [
  { id: 1, text: "Today's POTD is still pending", time: "10 min ago", read: false },
  { id: 2, text: "Weekly Contest starts in 2 hours", time: "1 hr ago", read: false },
  { id: 3, text: "Rahul replied to your doubt", time: "3 hr ago", read: false },
  { id: 4, text: "Notes added for yesterday's meeting", time: "Yesterday", read: true },
];

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(INITIAL);
  const wrapRef = useRef(null);

  const unread = items.filter((n) => !n.read).length;

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const markAllRead = () =>
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  const markOne = (id) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        aria-haspopup="true"
        aria-expanded={open}
        className="relative rounded-md border border-slate-200 p-2 text-slate-700 transition hover:border-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:text-slate-200 dark:hover:border-slate-500"
      >
        <Bell size={17} />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold leading-none text-white dark:text-slate-950">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-md border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Notifications
            </span>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-medium text-indigo-700 hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>

          <ul className="max-h-80 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800">
            {items.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                You're all caught up
              </li>
            )}
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => markOne(n.id)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-900"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      n.read ? "bg-transparent" : "bg-indigo-600"
                    }`}
                  />
                  <span className="min-w-0">
                    <span
                      className={`block text-sm ${
                        n.read
                          ? "text-slate-500 dark:text-slate-400"
                          : "text-slate-900 dark:text-slate-100"
                      }`}
                    >
                      {n.text}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-400">{n.time}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}