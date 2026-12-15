// Has the client registered? Chased from the day the documents were shared.

import Field from "@/components/Field";
import FilePicker from "@/components/FilePicker";
import FollowUp from "@/features/jobs/FollowUp";
import { daysSince, formatDay, isoDay } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";

export default function RegistrationStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const { number = "", day = isoDay(), files = [] } = data;
  const days = daysSince(job.steps.warranty.documents.sharedDay);
  const ready = number.trim() && day && day <= isoDay();
  return (
    <FollowUp
      days={days}
      since="the documents were shared"
      first={{ who: "Admin staff", text: "Follow up with the client" }}
      overdue={`Warranty is not registered ${days} days after the documents were shared.`}
      log="Client followed up on warranty registration"
      question="Is the warranty registration completed?"
      needs={[!ready && "the registration number and date"]}
      yes={<button type="button" className="btn btn-primary" disabled={!ready} onClick={() => complete({ number: number.trim(), day }, { log: `Warranty registered, ${number.trim()}, ${formatDay(day)}` })}>Yes, registered</button>}
      noLabel="No, follow up with client"
      noteLabel="What did the client say?"
    >
      <div className="form-grid">
        <Field label="Registration number" required htmlFor="registration-number"><input id="registration-number" value={number} onChange={(e) => save({ number: e.target.value })} /></Field>
        <Field label="Registered on" required htmlFor="registration-day"><input id="registration-day" type="date" max={isoDay()} value={day} onChange={(e) => save({ day: e.target.value })} /></Field>
      </div>
      <FilePicker slots={["Registration confirmation"]} files={files} readOnly={readOnly} onChange={(next) => save({ files: next })} />
    </FollowUp>
  );
}
