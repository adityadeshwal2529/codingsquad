export default function Avatar({ member, stack }) {
  return (
    <span
      title={member.name}
      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-zinc-100 text-[10px] text-zinc-600 dark:border-zinc-900 dark:bg-zinc-800 dark:text-zinc-300 ${
        stack ? "-ml-1.5 first:ml-0" : ""
      }`}
    >
      {member.initials}
    </span>
  );
}