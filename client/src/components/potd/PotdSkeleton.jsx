const Block = ({ className = "" }) => (
  <div className={`animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800 ${className}`} />
);

export default function PotdSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Block className="h-44" />
        <Block className="h-72" />
        <Block className="h-56" />
      </div>
      <div className="space-y-6">
        <Block className="h-48" />
        <Block className="h-72" />
      </div>
    </div>
  );
}