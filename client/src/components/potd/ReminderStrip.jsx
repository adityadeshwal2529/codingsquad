export default function ReminderStrip({ submitted }) {
  if (submitted) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 border-l-2 border-zinc-400 pl-3 text-sm text-zinc-600 dark:border-zinc-500 dark:text-zinc-300"
    >
      <span>Today's POTD is still pending. Submit your status to keep your streak going.</span>
      <a
        href="#potd-form"
       className="shrink-0 font-medium text-zinc-900 underline underline-offset-2 hover:no-underline dark:text-zinc-50"
      >
        Go to form
      </a>
    </div>
  );
}