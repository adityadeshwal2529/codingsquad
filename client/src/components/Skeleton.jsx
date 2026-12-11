// Grey pulsing placeholder. Pass size and rounding via className, e.g. "h-4 w-24 rounded"
export default function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-slate-800 ${className}`} />;
}