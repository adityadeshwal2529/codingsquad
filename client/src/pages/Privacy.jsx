import LegalLayout, { LegalSection } from "../components/legal/LegalLayout";
import { APP_NAME, CONTACT_EMAIL } from "../utils/legalInfo";

export default function Privacy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      intro={`This page explains what ${APP_NAME} stores about you, who can see it, and how you can control it.`}
    >
      <LegalSection heading="1. What we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Account details: your name, email and profile photo from Google, or the name and
            email you enter when you sign up with a password. Passwords are stored only in
            hashed form.
          </li>
          <li>
            Profile details you add: year, branch, your coding platform usernames and your
            LinkedIn link.
          </li>
          <li>
            Coding stats read from the public profiles of those usernames: solved counts,
            ratings, topic counts and daily snapshots used for graphs.
          </li>
          <li>
            Things you post: doubts, replies, problem approaches, post-mortems, notes and
            meeting details.
          </li>
          <li>Settings and logs: theme, email preferences, and a log of emails we sent.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. How we use it">
        <p>
          To show your progress to your team, build the weekly leaderboard, schedule
          meetings, and send the reminders and summaries you chose. We do not sell your
          data and we do not show ads.
        </p>
      </LegalSection>

      <LegalSection heading="3. Who can see what">
        <p>
          Only members of your team can see your team content and stats. People outside your
          team cannot. You can control which stats your team sees from Settings, under
          Privacy. Your LinkedIn link is only a link we store and show, and we do not read
          anything from LinkedIn.
        </p>
      </LegalSection>

      <LegalSection heading="4. Other services we use">
        <ul className="list-disc space-y-2 pl-5">
          <li>Google, for sign-in and, only when you create a meeting, Google Calendar.</li>
          <li>LeetCode, Codeforces, CodeChef and GitHub, for public profile data.</li>
          <li>An email service provider, to deliver notification emails.</li>
          <li>Hosting and database providers, to run the app and store data.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Google Calendar permission">
        <p>
          We ask for Calendar access only when you create your first meeting. We use it to
          create the event and Meet link for that meeting and do not read your other
          calendar events.
        </p>
      </LegalSection>

      <LegalSection heading="6. Cookies and storage">
        <p>
          We use a secure session cookie to keep you logged in, and your browser storage to
          remember your theme and a pending invite code while you log in.
        </p>
      </LegalSection>

      <LegalSection heading="7. Emails">
        <p>
          You can choose which emails you receive from Settings, under Notifications.
        </p>
      </LegalSection>

      <LegalSection heading="8. Keeping and deleting data">
        <p>
          We keep your data while your account exists. You can edit your profile any time and
          delete your account from Settings, which removes your personal data from the app.
        </p>
      </LegalSection>

      <LegalSection heading="9. Security">
        <p>
          We limit access to your data, keep secrets out of the code, and rate limit
          sensitive actions. No online service is perfectly secure, so please use a strong
          password.
        </p>
      </LegalSection>

      <LegalSection heading="10. Changes and contact">
        <p>
          We may update this policy and will change the date at the top when we do. Questions
          or requests about your data:{" "}
          <a className="text-indigo-600 hover:text-indigo-700 underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </LegalSection>
    </LegalLayout>
  );
}