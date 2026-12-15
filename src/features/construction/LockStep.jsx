// Locks the crew and the agreed date, then tells the customer and the crew.

import { useState } from "react";
import { Lock } from "lucide-react";
import Alert from "@/components/Alert";
import { CHANNELS, crewById } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { formatDay, formatSlot, nextWorkdays } from "@/helpers/dates";
import { crewBusy } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";

export default function LockStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const { jobs } = useJobs();
  const [workdays] = useState(() => nextWorkdays());
  const { crew: crewData, customer } = job.steps.construction;
  const crew = crewById(crewData.crewId);
  const channels = data.channels ?? ["SMS", "Email"];
  const taken = (day) => !readOnly && Boolean(crewBusy(jobs, crew.id, day, workdays, job.id));
  const open = customer.slots.filter((day) => !taken(day));
  const day = readOnly || open.includes(data.day) ? data.day : null;
  const toggle = (channel) => save({ channels: channels.includes(channel) ? channels.filter((entry) => entry !== channel) : [...channels, channel] });

  const lock = () => {
    const when = formatDay(day);
    complete({ day, channels }, {
      log: `${crew.name} locked for ${when}`,
      notify: { to: ["Customer", crew.name], priority: "normal", text: `Installation confirmed for ${when} (${channels.join(", ")}).` },
      toast: `${crew.name} locked for ${when}`,
    });
  };

  return (
    <>
      {open.length || readOnly ? null : <Alert tone="warning">{crew.name} has since been booked on these dates. Reopen Customer slots to choose new ones.</Alert>}
      <div>
        <p className="step-question">Agreed installation date</p>
        <div className="chips">
          {customer.slots.map((slot) => (
            <button key={slot} type="button" className="chip" aria-pressed={day === slot} disabled={taken(slot)} onClick={() => save({ day: slot })}>{formatSlot(slot)}{taken(slot) ? " (taken)" : ""}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="step-question">Tell the customer and {crew.name} by</p>
        <div className="chips">{CHANNELS.map((channel) => <button key={channel} type="button" className="chip" aria-pressed={channels.includes(channel)} onClick={() => toggle(channel)}>{channel}</button>)}</div>
      </div>
      {day ? <p className="message-preview">Hi {job.customer.split(" ")[0]}, your {job.system} installation at {job.street}, {job.suburb} is confirmed for {formatSlot(day)} with {crew.name}. Sydpro Electrical</p> : null}
      <Actions needs={[!day && "a date", !channels.length && "a way to notify them"]}>
        <button type="button" className="btn btn-primary" disabled={!day || !channels.length} onClick={lock}><Lock size={15} /> Lock and notify both</button>
      </Actions>
    </>
  );
}
