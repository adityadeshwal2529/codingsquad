export function timeAgo(iso) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso)) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export const isNeedsHelp = (d) => d.status === 'open' && d.replies.length === 0;
export const problemKey = (d) => (d.problem?.name ? d.problem.name.trim().toLowerCase() : null);

// Week starts on Monday and ends on Sunday
function startOfWeek(date = new Date()) {
  const x = new Date(date);
  const day = (x.getDay() + 6) % 7;
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - day);
  return x;
}

function getRange(duration) {
  const now = new Date();
  if (duration === 'this-week') return [startOfWeek(now), null];
  if (duration === 'last-week') {
    const end = startOfWeek(now);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);
    return [start, end];
  }
  if (duration === 'this-month') return [new Date(now.getFullYear(), now.getMonth(), 1), null];
  return [null, null];
}

export function filterDoubts(doubts, f) {
  const [from, to] = getRange(f.duration);
  return doubts.filter((d) => {
    const t = new Date(d.createdAt);
    if (from && t < from) return false;
    if (to && t >= to) return false;
    if (f.topic !== 'all' && !d.tags.includes(f.topic)) return false;
    if (f.source !== 'all' && d.source !== f.source) return false;
    if (f.difficulty !== 'all' && d.difficulty !== f.difficulty) return false;
    if (f.status !== 'all' && d.status !== f.status) return false;
    if (f.problem && problemKey(d) !== f.problem) return false;
    return true;
  });
}

export function sortDoubts(list, sort) {
  const arr = [...list];
  const byNew = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
  switch (sort) {
    case 'oldest':
      return arr.sort((a, b) => -byNew(a, b));
    case 'most-replies':
      return arr.sort((a, b) => b.replies.length - a.replies.length || byNew(a, b));
    case 'needs-help':
      return arr.sort((a, b) => Number(isNeedsHelp(b)) - Number(isNeedsHelp(a)) || byNew(a, b));
    default:
      return arr.sort(byNew);
  }
}

// Groups of 3+ doubts on the same problem, or on the same topic
export function groupLinked(doubts, minSize = 3) {
  const byProblem = new Map();
  const byTopic = new Map();
  doubts.forEach((d) => {
    const k = problemKey(d);
    if (k) {
      if (!byProblem.has(k)) byProblem.set(k, { label: d.problem.name, items: [] });
      byProblem.get(k).items.push(d);
    }
    d.tags.forEach((t) => {
      if (!byTopic.has(t)) byTopic.set(t, []);
      byTopic.get(t).push(d);
    });
  });
  const groups = [];
  byProblem.forEach(({ label, items }, k) => {
    if (items.length >= minSize) groups.push({ key: `p:${k}`, kind: 'problem', value: k, label, doubts: items });
  });
  byTopic.forEach((items, tag) => {
    if (items.length >= minSize) groups.push({ key: `t:${tag}`, kind: 'topic', value: tag, label: tag, doubts: items });
  });
  return groups.sort((a, b) => b.doubts.length - a.doubts.length).slice(0, 5);
}

// Ranked by accepted answers, then by total replies (own replies do not count)
export function topHelpers(doubts) {
  const stats = new Map();
  doubts.forEach((d) =>
    d.replies.forEach((r) => {
      if (r.authorId === d.authorId) return;
      const s = stats.get(r.authorId) || { userId: r.authorId, replies: 0, accepted: 0 };
      s.replies += 1;
      if (d.acceptedReplyId === r.id) s.accepted += 1;
      stats.set(r.authorId, s);
    })
  );
  return [...stats.values()]
    .sort((a, b) => b.accepted - a.accepted || b.replies - a.replies)
    .slice(0, 5);
}