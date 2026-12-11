// Progress of one member's weekly goal. `stat` comes from weekStats().
export function goalProgress(targets = {}, stat = {}) {
  const done = {
    problems: (stat.easy || 0) + (stat.medium || 0) + (stat.hard || 0),
    potdDays: stat.potdDays || 0,
    contests: stat.contests || 0,
  };
  const items = {};
  let anyTarget = false;
  let met = true;
  for (const key of ["problems", "potdDays", "contests"]) {
    const target = targets[key] || 0;
    items[key] = { target, done: done[key] };
    if (target > 0) {
      anyTarget = true;
      if (done[key] < target) met = false;
    }
  }
  return { items, met: anyTarget && met };
}
