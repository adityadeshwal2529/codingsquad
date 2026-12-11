const bar = "animate-pulse rounded bg-gray-200 dark:bg-gray-800";

export default function MeetingsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading meetings">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="divide-y divide-gray-200 dark:divide-gray-800 lg:col-span-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-3 py-5">
              <div className={`${bar} h-5 w-2/3`} />
              <div className={`${bar} h-4 w-1/2`} />
              <div className={`${bar} h-7 w-28`} />
            </div>
          ))}
        </div>
        <div className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
          <div className={`${bar} h-4 w-24`} />
          <div className={`${bar} h-6 w-3/4`} />
          <div className={`${bar} h-4 w-1/2`} />
          <div className={`${bar} h-14 w-full`} />
          <div className={`${bar} h-10 w-full`} />
        </div>
      </div>
    </div>
  );
}