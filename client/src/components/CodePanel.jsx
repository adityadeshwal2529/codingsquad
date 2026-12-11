// Left panel for the login page (desktop only). Static text, no fake data.
const WEEK = [
  { when: "Daily", text: "Solve the POTD, write your approach, then see how the others did it." },
  { when: "Sunday", text: "Weekly contest, then a Meet right after to go over the problems." },
  { when: "Sun night", text: "The weekly leaderboard closes (IST)." },
  { when: "Anytime", text: "Post a doubt. The best solver of that topic answers." },
];

export default function CodePanel() {
  return (
    <div className="hidden flex-col justify-between bg-slate-900 p-12 text-slate-50 lg:sticky lg:top-0 lg:flex lg:h-screen">
      <div>
        <h2 className="font-display max-w-md text-4xl leading-tight">
          Your team’s week, in one place.
        </h2>
        <p className="mt-4 max-w-md text-slate-300">
          Everyone’s LeetCode, Codeforces and GitHub progress side by side, so
          the whole team can see who is practising and who needs a nudge.
        </p>
      </div>

      <ul className="max-w-xl divide-y divide-slate-700 border-t border-slate-700">
        {WEEK.map((item) => (
          <li key={item.when} className="grid grid-cols-[6rem_1fr] gap-4 py-4 text-sm">
            <span className="num text-indigo-400">{item.when}</span>
            <span className="text-slate-200">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}