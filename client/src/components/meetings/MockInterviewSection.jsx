import MeetingForm from "./MeetingForm";

export default function MockInterviewSection({ members, onSubmit }) {
  return (
    <section className="mt-14 border-t border-gray-200 pt-8 dark:border-gray-800">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        Schedule a mock interview
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
        Everyone is invited by default. Untick anyone you do not want to invite.
      </p>

      <div className="mt-6 max-w-2xl">
        <MeetingForm
          members={members}
          fixedType="mock"
          submitLabel="Schedule mock interview"
          onSubmit={(payload) => onSubmit({ ...payload, type: "mock" })}
        />
      </div>
    </section>
  );
}