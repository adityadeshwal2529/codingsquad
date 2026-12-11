// Navbar में जो अभी का bell icon है उसे हटाकर यहाँ <NotificationBell /> लगा दो
// (import NotificationBell from "./NotificationBell";)
// अगर Navbar.jsx paste करोगे तो मैं exact find/replace बता दूँगा।
// अभी mock data है, बाद में API / socket "notification:new" से जोड़ देंगे।

import { useEffect, useRef, useState } from "react";

const INITIAL = [
  { id: 1, text: "आज का POTD अभी बाकी है", time: "10 min ago", read: false },
  { id: 2, text: "Weekly Contest 2 घंटे में शुरू होगा", time: "1 hr ago", read: false },
  { id: 3, text: "Rahul ने आपके doubt का जवाब दिया", time: "3 hr ago", read: false },
  { id: 4, text: "कल की meeting के notes add हो गए", time: "Yesterday", read: true },
];

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(INITIAL);
  const wrapRef = useRef(null);

  const unread = items.filter((n) => !n.read).length;

  // बाहर click करने या Esc दबाने पर dropdown बंद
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
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold text-white dark:text-slate-950">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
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

          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
            {items.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-slate-500">
                कोई नई notification नहीं है
              </li>
            )}
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => markOne(n.id)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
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