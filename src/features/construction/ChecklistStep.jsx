// One screen for every construction sign-off (constants/checklists.js says
// what each one asks for and what a "No" does).

import { useState } from "react";
import { PenLine } from "lucide-react";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";
import Field from "@/components/Field";
import FilePicker from "@/components/FilePicker";
import SectionHead from "@/components/SectionHead";
import { CHECKLISTS } from "@/constants/checklists";
import { crewById } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { formatDay, formatTime, isoDay } from "@/helpers/dates";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";
import { midSentence } from "@/utils/text";

const NO_BUTTON = { block: "No, stop and notify", continue: "No, notify and carry on", delay: "No, accept with a delay", gap: "No, there is a gap" };

export default function ChecklistStep() {
  const { stepKey, job, data, readOnly, save, complete, block } = useStep();
  const { actor } = useJobs();
  const [answeringNo, setAnsweringNo] = useState(false);
  const [reason, setReason] = useState("");
  const [dueDay, setDueDay] = useState("");
  const { question, items, signers, files: slots = [], fields = [], no } = CHECKLISTS[stepKey];
  const ticked = data.ticked ?? [];
  const signatures = data.signatures ?? {};
  const files = data.files ?? [];
  const gap = data.gap;

  const sign = (role) => {
    const by = role === "Installation crew" ? crewById(job.steps.construction.crew.crewId).lead : actor;
    save({ signatures: { ...signatures, [role]: { by, at: new Date().toISOString() } } });
  };

  const unticked = items.length - ticked.length;
  const unsigned = signers.filter((role) => !signatures[role]);
  const missing = [
    unticked > 0 && `${unticked} checklist item${unticked === 1 ? "" : "s"}`,
    ...fields.filter((field) => !data[field.key]?.trim()).map((field) => midSentence(field.label)),
    ...slots.filter((slot) => !files.some((file) => file.slot === slot)).map((slot) => midSentence(slot)),
    unsigned.length > 0 && `sign-off by ${unsigned.join(" + ")}`,
  ].filter(Boolean);

  const recordNo = () => {
    const why = reason.trim();
    const notify = { to: no.to, priority: no.priority, text: `${no.text} ${why}` };
    if (no.effect === "block") block({ text: no.text, reason: why, to: no.to, priority: no.priority });
    if (no.effect === "gap") save({ gap: { reason: why }, signatures: {} }, { log: `Gap identified: ${why}`, toast: "Gap recorded" });
    if (no.effect === "continue") complete({ answer: "no", reason: why }, { notify });
    if (no.effect === "delay") complete({ answer: "no", reason: why, delayed: { reason: why, dueDay } }, { log: `Accepted with a delay, due ${formatDay(dueDay)}`, notify });
    setAnsweringNo(false);
    setReason("");
  };

  // A BOQ gap is resolved before the sign-off is asked for again.
  if (gap && !readOnly) {
    return (
      <>
        <Alert tone="warning"><strong>Gap: </strong>{gap.reason}</Alert>
        <p className="step-question" style={{ margin: 0 }}>Is the gap identified and resolved?</p>
        <Actions>
          <button type="button" className="btn btn-primary" onClick={() => save({ gap: null, block: null }, { log: `Gap resolved: ${gap.reason}`, toast: "Gap resolved" })}>Yes, back to sign-off</button>
          {data.block ? null : <button type="button" className="btn btn-no" onClick={() => block({ text: no.text, reason: gap.reason, to: no.to, priority: no.priority })}>No, notify {no.to.join(" + ")}</button>}
        </Actions>
      </>
    );
  }

  return (
    <>
      {data.done && data.answer === "no" ? <Alert tone="warning"><strong>Answered No: </strong>{data.reason}</Alert> : null}
      {items.length ? (
        <div className="choice-grid">
          {items.map((item) => (
            <label className="choice" key={item}>
              <input type="checkbox" checked={ticked.includes(item)} onChange={() => save({ ticked: ticked.includes(item) ? ticked.filter((entry) => entry !== item) : [...ticked, item] })} />
              <span>{item}</span>
            </label>
          ))}
        </div>
      ) : null}
      {fields.length ? (
        <div className="form-grid">
          {fields.map((field) => (
            <Field key={field.key} label={field.label} required htmlFor={field.key}>
              <textarea id={field.key} rows={3} placeholder={field.placeholder} value={data[field.key] ?? ""} onChange={(e) => save({ [field.key]: e.target.value })} />
            </Field>
          ))}
        </div>
      ) : null}
      {slots.length ? <FilePicker slots={slots} files={files} readOnly={readOnly} onChange={(next) => save({ files: next })} /> : null}
      <div>
        <SectionHead title="Sign-off" />
        <div className="list-stack">
          {signers.map((role) => (
            <div className="list-row" key={role} style={{ alignItems: "center" }}>
              <div><div className="row-title">{role}</div>{signatures[role] ? <div className="row-meta">Signed by {signatures[role].by}, {formatTime(signatures[role].at)}</div> : null}</div>
              {signatures[role] ? <Badge tone="success">Signed</Badge> : readOnly ? <Badge tone="neutral">Not signed</Badge> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => sign(role)}><PenLine size={14} /> Sign off</button>}
            </div>
          ))}
        </div>
      </div>

      {answeringNo ? (
        <div className="decision-card" style={{ margin: 0 }}>
          <div className="form-grid">
            <Field label={no.effect === "gap" ? "What is the gap?" : "What is not done?"} required className="span-2" htmlFor="no-reason"><textarea id="no-reason" rows={2} autoFocus value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
            {no.effect === "delay" ? <Field label="To be done by" required htmlFor="due-day"><input id="due-day" type="date" min={isoDay()} value={dueDay} onChange={(e) => setDueDay(e.target.value)} /></Field> : null}
          </div>
          <p className="row-meta" style={{ margin: "12px 0" }}>{no.effect === "gap" ? "You will be asked to resolve the gap, then sign off again." : `${no.text} Notifies ${no.to.join(" + ")}.`}</p>
          <div className="decision-actions">
            <button type="button" className="btn btn-danger" disabled={!reason.trim() || (no.effect === "delay" && !dueDay)} onClick={recordNo}>{no.effect === "gap" ? "Record the gap" : "Record and notify"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setAnsweringNo(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <p className="step-question" style={{ margin: 0 }}>{question}</p>
          <Actions needs={missing}>
            <button type="button" className="btn btn-primary" disabled={missing.length > 0} onClick={() => complete({ answer: "yes" }, { log: `${question} Yes, signed by ${signers.join(" + ")}` })}>Yes, all signed off</button>
            {data.block ? null : <button type="button" className="btn btn-no" onClick={() => setAnsweringNo(true)}>{NO_BUTTON[no.effect]}</button>}
          </Actions>
        </>
      )}
    </>
  );
}
