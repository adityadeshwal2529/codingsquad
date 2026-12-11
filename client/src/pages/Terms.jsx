import LegalLayout, { LegalSection } from "../components/legal/LegalLayout";
import { APP_NAME, CONTACT_EMAIL } from "../utils/legalInfo";

export default function Terms() {
  return (
    <LegalLayout
      title="Terms of Service"
      intro={`${APP_NAME} is a small web app that helps friends prepare for coding interviews together. By using it you agree to these terms. If you do not agree, please do not use the app.`}
    >
      <LegalSection heading="1. Your account">
        <p>
          You can sign in with Google or with an email and password. Please give correct
          information, keep your login safe, and use one account per person. You are
          responsible for what happens under your account.
        </p>
      </LegalSection>

      <LegalSection heading="2. Teams and invite codes">
        <p>
          Anyone with a team invite code or link can join that team, so share it only with
          people you trust. The team admin can change the invite code, remove members and
          manage team settings. We may limit the size of a team.
        </p>
      </LegalSection>

      <LegalSection heading="3. Data from coding platforms">
        <p>
          You give us your usernames for platforms such as LeetCode, Codeforces, CodeChef
          and GitHub. We read publicly available information for those usernames to show
          solved counts, ratings and activity. Some platforms have no official public API,
          so this data can be delayed, incomplete or wrong. We are not affiliated with or
          endorsed by any of these platforms.
        </p>
      </LegalSection>

      <LegalSection heading="4. What you post">
        <p>
          Doubts, replies, problem approaches, post-mortems and meeting notes that you share
          with your team are visible to the members of that team. Notes marked private stay
          visible only to you. You keep ownership of your content, and you allow the app to
          store and show it to your team.
        </p>
        <p>
          Do not post anything unlawful, abusive, or that belongs to someone else without
          permission. Do not share contest questions in a way that breaks the rules of the
          platform running the contest.
        </p>
      </LegalSection>

      <LegalSection heading="5. Google Calendar and meetings">
        <p>
          Calendar permission is asked only when you create a meeting. It is used to create
          the calendar event and Google Meet link you asked for, and for nothing else.
        </p>
      </LegalSection>

      <LegalSection heading="6. Acceptable use">
        <p>
          Do not try to break the app, overload it, access other people’s data, or guess
          invite codes. We may limit or block accounts that do this.
        </p>
      </LegalSection>

      <LegalSection heading="7. Availability">
        <p>
          {APP_NAME} is a student project provided as it is, without any promise that it
          will always work or stay free. Features can change or stop at any time.
        </p>
      </LegalSection>

      <LegalSection heading="8. Ending your use">
        <p>
          You can delete your account from Settings. A team admin can remove a member from
          their team. We may close accounts that break these terms.
        </p>
      </LegalSection>

      <LegalSection heading="9. Changes">
        <p>
          We may update these terms. The date at the top shows the latest version, and
          continuing to use the app means you accept the update.
        </p>
      </LegalSection>

      <LegalSection heading="10. Contact">
        <p>
          Questions about these terms: <a className="text-indigo-600 hover:text-indigo-700 underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </LegalSection>
    </LegalLayout>
  );
}