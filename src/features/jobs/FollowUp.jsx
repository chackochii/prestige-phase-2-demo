// A question that is chased until the answer is Yes. Every "No" is recorded:
// the operations manager is notified from day 2 and the owner from day 5.

import { useState } from "react";
import { PhoneCall } from "lucide-react";
import Badge from "@/components/Badge";
import Field from "@/components/Field";
import SectionHead from "@/components/SectionHead";
import Actions from "@/features/jobs/Actions";
import { formatTime } from "@/helpers/dates";
import { uid } from "@/helpers/uid";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";
import { plural } from "@/utils/text";

const ESCALATION = [
  { day: 2, who: "Operations manager", text: "Notified from day 2" },
  { day: 5, who: "Owner", text: "Notified from day 5" },
];

/**
 * `days` is counted from `since`. `first` is who follows up from day 0.
 * `overdue` is the notification sent on a "No", `log` the history line before
 * day 2. `yes` is the button that answers the question, `children` its fields.
 */
export default function FollowUp({ days, since, first, overdue, log, question, yes, needs, noLabel, noteLabel, children }) {
  const { data, readOnly, save, block } = useStep();
  const { actor } = useJobs();
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const followUps = data.followUps ?? [];
  const notify = ESCALATION.filter((step) => days >= step.day).map((step) => step.who);

  const record = () => {
    const entry = { id: uid("fu"), at: new Date().toISOString(), by: actor, note: note.trim() };
    const patch = { followUps: [...followUps, entry] };
    if (notify.length) block({ text: overdue, reason: `Last follow-up: ${entry.note}`, to: notify, priority: notify.includes("Owner") ? "high" : "normal" }, patch);
    else save(patch, { log: `${log}: ${entry.note}`, toast: "Follow-up recorded" });
    setNote("");
    setOpen(false);
  };

  return (
    <>
      {readOnly ? null : (
        <div>
          <SectionHead title={`Day ${days} since ${since}`} />
          <div className="list-stack">
            {[{ day: 0, ...first }, ...ESCALATION].map((step) => (
              <div className="list-row" key={step.who} style={{ alignItems: "center" }}>
                <div><div className="row-title">{step.who}</div><div className="row-meta">{step.text}</div></div>
                {days >= step.day ? <Badge tone={step.day === 5 ? "danger" : "warning"}>Due now</Badge> : <Badge tone="neutral">In {plural(step.day - days, "day")}</Badge>}
              </div>
            ))}
          </div>
        </div>
      )}
      {followUps.length ? (
        <div>
          <SectionHead title="Follow-ups" />
          {followUps.map((entry) => <div className="list-row" key={entry.id}><div className="row-title">{entry.note}</div><div className="row-meta">{entry.by}, {formatTime(entry.at)}</div></div>)}
        </div>
      ) : null}
      {children}
      {open ? (
        <div className="decision-card" style={{ margin: 0 }}>
          <Field label={noteLabel} required htmlFor="follow-up"><textarea id="follow-up" rows={2} autoFocus value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <p className="row-meta" style={{ margin: "12px 0" }}>{notify.length ? `Day ${days}: this notifies ${notify.join(" + ")}.` : "Only recorded in the history for now. The operations manager is notified from day 2."}</p>
          <div className="decision-actions">
            <button type="button" className="btn btn-danger" disabled={!note.trim()} onClick={record}><PhoneCall size={15} /> {notify.length ? "Record and notify" : "Record follow-up"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <p className="step-question" style={{ margin: 0 }}>{question}</p>
          <Actions needs={needs}>
            {yes}
            <button type="button" className="btn btn-no" onClick={() => setOpen(true)}>{noLabel}</button>
          </Actions>
        </>
      )}
    </>
  );
}
