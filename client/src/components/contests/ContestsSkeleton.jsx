export default function ContestsSkeleton() {
  const bar = "animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800";
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      <div className={`${bar} h-8 w-40`} />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${bar} h-20`} />
          ))}
        </div>
        <div className="space-y-3">
          <div className={`${bar} h-56`} />
          <div className={`${bar} h-64`} />
        </div>
      </div>
      <div className={`${bar} h-64`} />
    </div>
  );
}