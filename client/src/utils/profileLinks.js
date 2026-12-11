// Builds profile links from stored usernames (LinkedIn is stored as a full URL)
const BUILDERS = [
  { key: "leetcode", label: "LeetCode", href: (u) => `https://leetcode.com/u/${u}/` },
  { key: "codeforces", label: "Codeforces", href: (u) => `https://codeforces.com/profile/${u}` },
  { key: "codechef", label: "CodeChef", href: (u) => `https://www.codechef.com/users/${u}` },
  { key: "github", label: "GitHub", href: (u) => `https://github.com/${u}` },
];

export function getProfileLinks(member) {
  const links = BUILDERS.filter((b) => member[b.key]?.trim()).map((b) => ({
    label: b.label,
    href: b.href(encodeURIComponent(member[b.key].trim())),
  }));
  if (member.linkedinUrl?.trim()) {
    links.push({ label: "LinkedIn", href: member.linkedinUrl.trim() });
  }
  return links;
}