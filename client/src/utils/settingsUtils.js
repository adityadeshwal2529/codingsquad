const THEME_KEY = 'theme';

export function getTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export function timeAgo(iso) {
  if (!iso) return 'never';
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function isValidLinkedIn(url) {
  return /^https?:\/\/(www\.)?linkedin\.com\/.+/i.test(url.trim());
}

export function isValidUsername(value) {
  return /^[A-Za-z0-9_.-]{2,40}$/.test(value.trim());
}

export function validateProfile(draft) {
  const errors = {};
  if (!draft.name.trim()) errors.name = 'Name is required.';
  if (!draft.year) errors.year = 'Select your year.';
  if (!draft.branch) errors.branch = 'Select your branch.';
  if (!draft.leetcode.trim()) errors.leetcode = 'LeetCode username is required.';
  else if (!isValidUsername(draft.leetcode)) errors.leetcode = 'Use letters, numbers, dot, dash or underscore.';
  ['codeforces', 'codechef', 'github'].forEach((key) => {
    if (draft[key].trim() && !isValidUsername(draft[key])) {
      errors[key] = 'Use letters, numbers, dot, dash or underscore.';
    }
  });
  if (!draft.linkedin.trim()) errors.linkedin = 'LinkedIn link is required.';
  else if (!isValidLinkedIn(draft.linkedin)) errors.linkedin = 'Paste the full link, like https://www.linkedin.com/in/yourname';
  return errors;
}