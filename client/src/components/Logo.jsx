// Simple placeholder logo, we can swap it for a real one later
export default function Logo({ size = 48 }) {
  return (
    <div
      className="flex items-center justify-center rounded-md bg-indigo-600 font-mono font-medium text-white dark:text-slate-950"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {"</>"}
    </div>
  );
}