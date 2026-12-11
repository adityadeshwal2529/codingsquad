import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import MemberCard from "../components/MemberCard.jsx";
import Field, { inputClass } from "../components/Field.jsx";
import OnboardingHeader from "../components/OnboardingHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { saveProfile } from "../api/profile.js";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduated"];
const BRANCHES = ["CSE", "IT", "ECE", "EE", "ME", "Civil", "AI/ML", "Data Science"];

const USERNAME_RE = /^[A-Za-z0-9_.-]{2,40}$/;
const GITHUB_RE = /^[A-Za-z0-9-]{1,39}$/;
const LINKEDIN_RE = /^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_%-]+\/?$/i;
const USERNAME_MSG = "Use 2 to 40 letters, numbers, _ . or -";

const withProtocol = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!v.year) e.year = "Please select your year.";
  if (!v.branch.trim()) e.branch = "Please enter your branch.";

  const lc = v.leetcode.trim();
  if (!lc) e.leetcode = "LeetCode username is required.";
  else if (!USERNAME_RE.test(lc)) e.leetcode = USERNAME_MSG;

  const optional = [
    ["codeforces", USERNAME_RE, USERNAME_MSG],
    ["codechef", USERNAME_RE, USERNAME_MSG],
    ["github", GITHUB_RE, "GitHub usernames use letters, numbers and - only."],
  ];
  optional.forEach(([field, re, msg]) => {
    const val = v[field].trim();
    if (val && !re.test(val)) e[field] = msg;
  });

  const li = v.linkedinUrl.trim();
  if (!li) {
    e.linkedinUrl = "LinkedIn profile link is required.";
  } else if (!LINKEDIN_RE.test(li)) {
    e.linkedinUrl = "Paste the full link, like linkedin.com/in/your-name";
  }
  return e;
}

// Trimmed values; anything invalid becomes empty (used for the preview and for saving)
function sanitize(v) {
  const pick = (val, re) => (re.test(val.trim()) ? val.trim() : "");
  const li = v.linkedinUrl.trim();
  return {
    name: v.name.trim(),
    year: v.year,
    branch: v.branch.trim(),
    leetcode: pick(v.leetcode, USERNAME_RE),
    codeforces: pick(v.codeforces, USERNAME_RE),
    codechef: pick(v.codechef, USERNAME_RE),
    github: pick(v.github, GITHUB_RE),
    linkedinUrl: LINKEDIN_RE.test(li) ? withProtocol(li) : "",
  };
}

const SECTION_TITLE =
  "border-b border-slate-200 pb-2 text-sm font-semibold dark:border-slate-800";

export default function ProfileSetup() {
  const { user, profile, team, setProfile } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: profile?.name ?? user.name ?? "",
    year: profile?.year ?? "",
    branch: profile?.branch ?? "",
    leetcode: profile?.leetcode ?? "",
    codeforces: profile?.codeforces ?? "",
    codechef: profile?.codechef ?? "",
    github: profile?.github ?? "",
    linkedinUrl: profile?.linkedinUrl ?? "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const errors = validate(values);
  const err = (field) => (submitted ? errors[field] : undefined);

  const bind = (field) => ({
    id: field,
    value: values[field],
    onChange: (e) => setValues((v) => ({ ...v, [field]: e.target.value })),
    className: inputClass,
  });

  const preview = { ...sanitize(values), photoUrl: user.photoUrl };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    setSaveError(null);
    try {
      const saved = await saveProfile(sanitize(values));
      setProfile(saved);
      navigate(team ? "/dashboard" : "/onboarding/team", { replace: true });
    } catch {
      setSaveError("Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: live preview of the member card (hidden on small screens) */}
      <div className="hidden flex-col justify-between border-r border-slate-200 bg-slate-100 p-10 lg:sticky lg:top-0 lg:flex lg:h-screen dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <Logo size={32} />
          <span className="font-display text-lg">Coding Squad</span>
        </div>

        <div className="mx-auto w-full max-w-md">
          <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">Live preview</p>
          <MemberCard member={preview} isYou />
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            This is how your teammates will see you on the dashboard.
          </p>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Photo upload comes later. For now we use your Google photo or your initial.
        </p>
      </div>

      {/* Right: the form */}
      <div className="flex min-h-screen flex-col">
        <OnboardingHeader />

        <main className="flex flex-1 justify-center px-8 pb-12">
          <form onSubmit={handleSubmit} className="w-full max-w-md space-y-8" noValidate>
            <div>
              <p className="num text-sm text-indigo-700">Step 1 of 2</p>
              <h1 className="font-display mt-1 text-3xl leading-tight">Set up your profile</h1>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                Your teammates will see this. You can edit it later in Settings.
              </p>
            </div>

            {/* About you */}
            <section className="space-y-4">
              <h2 className={SECTION_TITLE}>About you</h2>
              <Field id="name" label="Name" error={err("name")}>
                <input {...bind("name")} type="text" autoComplete="name" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field id="year" label="Year" error={err("year")}>
                  <select {...bind("year")}>
                    <option value="">Select year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="branch" label="Branch" error={err("branch")}>
                  <input {...bind("branch")} type="text" list="branches" placeholder="e.g. CSE" />
                  <datalist id="branches">
                    {BRANCHES.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </Field>
              </div>
            </section>

            {/* Coding profiles */}
            <section className="space-y-4">
              <h2 className={SECTION_TITLE}>Coding profiles</h2>
              <Field
                id="leetcode"
                label="LeetCode username"
                hint="Just the username, not the link."
                error={err("leetcode")}
              >
                <input {...bind("leetcode")} type="text" autoComplete="off" placeholder="e.g. neal_wu" />
              </Field>
              <Field id="codeforces" label="Codeforces username" optional error={err("codeforces")}>
                <input {...bind("codeforces")} type="text" autoComplete="off" />
              </Field>
              <Field id="codechef" label="CodeChef username" optional error={err("codechef")}>
                <input {...bind("codechef")} type="text" autoComplete="off" />
              </Field>
              <Field id="github" label="GitHub username" optional error={err("github")}>
                <input {...bind("github")} type="text" autoComplete="off" />
              </Field>
              <Field
                id="linkedinUrl"
                label="LinkedIn profile link"
                hint="Paste the full link from your profile."
                error={err("linkedinUrl")}
              >
                <input
                  {...bind("linkedinUrl")}
                  type="text"
                  autoComplete="off"
                  placeholder="linkedin.com/in/your-name"
                />
              </Field>
            </section>

            {saveError && (
              <p
                role="alert"
                className="border-l-2 border-red-600 py-1 pl-3 text-sm text-red-700 dark:text-red-400"
              >
                {saveError}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-md bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60 dark:text-slate-950 dark:focus-visible:ring-offset-slate-950"
            >
              {saving ? "Saving..." : "Save and continue"}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}