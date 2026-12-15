// The customer chooses from the days the crew is free. If they have not, they
// are contacted by hand and their preferred dates are entered here.

import { useState } from "react";
import { Phone } from "lucide-react";
import Alert from "@/components/Alert";
import Field from "@/components/Field";
import { crewById } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { formatSlot, nextWorkdays } from "@/helpers/dates";
import { crewBusy } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";

export default function CustomerStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const { jobs } = useJobs();
  const [workdays] = useState(() => nextWorkdays());
  const { crewId } = job.steps.construction.crew;
  const slots = data.slots ?? [];
  const manual = data.mode === "manual";
  const note = data.note ?? "";
  const free = workdays.filter((day) => !crewBusy(jobs, crewId, day, workdays, job.id));
  const shown = readOnly ? slots : free;
  const toggle = (day) => save({ slots: slots.includes(day) ? slots.filter((entry) => entry !== day) : [...slots, day].sort() });
  const picked = slots.filter((day) => free.includes(day));

  const finish = () =>
    complete({ slots: picked, mode: data.mode ?? "online" }, { log: `${manual ? `Customer contacted manually (${note.trim()}). Preferred dates` : "Customer selected"}: ${picked.map(formatSlot).join(", ")}` });

  return (
    <>
      {manual ? (
        <>
          <Alert tone="info" className="notice-bar">
            <div><strong>Contact {job.customer} and get their preferred installation dates.</strong>{[job.phone, job.email].filter(Boolean).join(" · ")}</div>
            <a className="btn btn-ghost btn-sm" href={`tel:${job.phone.replace(/\s/g, "")}`}><Phone size={14} /> Call</a>
          </Alert>
          <Field label="What the customer said" required htmlFor="contact-note"><textarea id="contact-note" rows={2} value={note} onChange={(e) => save({ note: e.target.value })} /></Field>
        </>
      ) : null}
      <div>
        <p className="step-question">{readOnly ? "Dates the customer can do" : `Days ${crewById(crewId).name} is free`}</p>
        <div className="chips">
          {shown.map((day) => <button key={day} type="button" className="chip" aria-pressed={slots.includes(day)} onClick={() => toggle(day)}>{formatSlot(day)}</button>)}
        </div>
        {readOnly ? null : <p className="row-meta">Choose every date that suits the customer.</p>}
      </div>
      <Actions needs={[!picked.length && "at least one date", manual && !note.trim() && "what the customer said"]}>
        <button type="button" className="btn btn-primary" disabled={!picked.length || (manual && !note.trim())} onClick={finish}>{manual ? "Save preferred dates" : "Yes, customer chose these"}</button>
        {manual ? null : <button type="button" className="btn btn-no" onClick={() => save({ mode: "manual", slots: [] }, { log: "Customer has not chosen a slot. Contacting them manually" })}>No, contact customer</button>}
      </Actions>
    </>
  );
}
