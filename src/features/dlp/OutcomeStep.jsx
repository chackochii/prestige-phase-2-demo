// Problem resolved? Chased from the day the complaint was received, whoever
// is fixing it.

import Alert from "@/components/Alert";
import Field from "@/components/Field";
import { crewById } from "@/constants/reference";
import FollowUp from "@/features/jobs/FollowUp";
import { daysSince, formatDay, formatSlot, isoDay } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";

export default function OutcomeStep() {
  const { answers, data, save, complete } = useStep();
  const { fix = "", day = isoDay() } = data;
  const { technician, manufacturer, resolver, intake } = answers;
  const days = daysSince(intake.day);
  const ready = fix.trim() && day && day >= intake.day && day <= isoDay();
  return (
    <FollowUp
      days={days}
      since="the complaint was received"
      first={resolver.internal ? { who: "Op coordinator", text: "Follow up with the technician" } : { who: "Admin staff + Op coordinator", text: "Follow up with the manufacturer until it is resolved" }}
      overdue={`The complaint is not resolved ${days} days after it was received.`}
      log="Complaint not resolved yet"
      question="Is the problem resolved?"
      needs={[!ready && "how it was resolved and when"]}
      yes={<button type="button" className="btn btn-primary" disabled={!ready} onClick={() => complete({ fix: fix.trim(), day }, { log: `Problem resolved ${formatDay(day)}: ${fix.trim()}` })}>Yes, resolved</button>}
      noLabel="No, not yet"
      noteLabel="What is the latest?"
    >
      <Alert tone="info">{resolver.internal ? `${crewById(technician.crewId).name} visits on ${formatSlot(technician.day)}.` : `${manufacturer.name} emailed ${formatDay(manufacturer.doneAt)}, client in CC.`}</Alert>
      <div className="form-grid">
        <Field label="How it was resolved" required htmlFor="outcome-fix"><input id="outcome-fix" value={fix} onChange={(e) => save({ fix: e.target.value })} /></Field>
        <Field label="Resolved on" required htmlFor="outcome-day"><input id="outcome-day" type="date" min={intake.day} max={isoDay()} value={day} onChange={(e) => save({ day: e.target.value })} /></Field>
      </div>
    </FollowUp>
  );
}
