export const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'accounts', label: 'Connected accounts' },
  { id: 'team', label: 'Team' },
  { id: 'admin', label: 'Team admin', adminOnly: true },
  { id: 'account', label: 'Account' },
];

export const YEARS = ['1st year', '2nd year', '3rd year', '4th year'];

export const BRANCHES = ['CSE', 'IT', 'ECE', 'EE', 'ME', 'Civil', 'Other'];

export const PLATFORM_META = {
  leetcode: { label: 'LeetCode', required: true },
  codeforces: { label: 'Codeforces', required: false },
  codechef: { label: 'CodeChef', required: false },
  github: { label: 'GitHub', required: false },
};

export const REMINDER_LEADS = [
  { value: 30, label: '30 minutes before' },
  { value: 60, label: '1 hour before' },
  { value: 180, label: '3 hours before' },
  { value: 1440, label: '1 day before' },
];

export const NOTIFICATION_EVENTS = [
  { key: 'contestReminder', label: 'Contest reminder', hint: 'Before every LeetCode weekly and biweekly contest.' },
  { key: 'potdReminder', label: 'POTD reminder', hint: 'In the evening if you have not solved the problem of the day.' },
  { key: 'meetingReminder', label: 'Meeting reminder', hint: 'Before a team meeting or mock interview you are invited to.' },
  { key: 'newDoubt', label: 'New doubt', hint: 'When someone posts a doubt, or asks you directly.' },
  { key: 'doubtReply', label: 'Reply on my doubt', hint: 'When someone answers a doubt you asked.' },
  { key: 'weeklySummary', label: 'Weekly summary', hint: 'Every Sunday night, with the leaderboard and unsolved doubts.' },
];

export const PRIVACY_ITEMS = [
  { key: 'showRating', label: 'Contest rating', hint: 'Shown in the rating comparison chart.' },
  { key: 'showSolved', label: 'Solved count and difficulty split', hint: 'Shown on your member card and the leaderboard.' },
  { key: 'showTopics', label: 'Topic strength', hint: 'Used in the topic chart and for helper suggestions.' },
  { key: 'showHeatmap', label: 'Activity heatmap', hint: 'Your daily activity on the dashboard.' },
  { key: 'showStreak', label: 'Streak', hint: 'Your POTD streak on your member card.' },
];

export const REFRESH_COOLDOWN_SECONDS = 60;