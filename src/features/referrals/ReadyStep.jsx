// The three checks before a client is contacted, answered from what the job
// already records. A "No" waits for the activity to finish.

import { useState } from "react";
import { Hourglass } from "lucide-react";
import Badge from "@/components/Badge";
import Field from "@/components/Field";
import Actions from "@/features/jobs/Actions";
import { formatDay } from "@/helpers/dates";
import { balanceOwing, invoiceTotals, paymentsOf } from "@/helpers/money";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";
import { midSentence } from "@/utils/text";

const signedOff = (step) => `Signed off ${formatDay(step.doneAt)} by ${step.doneBy}`;

// `facts` are [label, what the job records, whether it is settled].
const CHECKS = {
  operational: {
    question: "Is the system fully commissioned and fully operational?",
    yes: "Yes, fully operational",
    waiting: "Waiting for the system to be fully operational.",
    facts: ({ construction }) => {
      const delayed = construction.cleanup.delayed;
      return [
        ["Commissioning checklist", signedOff(construction.commissioning), true],
        ["Site clean-up", delayed && !delayed.resolvedAt ? `Outstanding, due ${formatDay(delayed.dueDay)}` : "Done", !delayed || Boolean(delayed.resolvedAt)],
      ];
    },
  },
  warrantyDone: {
    question: "Is the warranty registration completed, with all relevant documents stored?",
    yes: "Yes, registered and stored",
    waiting: "Waiting for the warranty registration and documents.",
    facts: ({ warranty }) => [
      ["Warranty registration", `${warranty.registration.number}, ${formatDay(warranty.registration.day)}`, true],
      ["Documents stored", warranty.storage.stored.join(", "), true],
    ],
  },
  paid: {
    question: "Is 100% of the payment collected?",
    yes: "Yes, 100% collected",
    waiting: "Waiting for the full payment.",
    facts: (steps, job) => [
      ["Invoiced", `${formatCurrency(invoiceTotals(job).total)} inc GST`, true],
      ["Payments received", `${paymentsOf(job).length}, ${formatCurrency(balanceOwing(job))} owing`, balanceOwing(job) <= 0],
    ],
  },
};

export default function ReadyStep() {
  const { stepKey, job, complete, block } = useStep();
  const [waiting, setWaiting] = useState(false);
  const [reason, setReason] = useState("");
  const check = CHECKS[stepKey];
  const facts = check.facts(job.steps, job);
  const open = facts.filter(([, , settled]) => !settled);

  const wait = () => {
    block({ text: check.waiting, reason: reason.trim(), to: [], priority: "normal" });
    setWaiting(false);
    setReason("");
  };

  return (
    <>
      <div>
        {facts.map(([label, value, settled]) => (
          <div className="list-row" key={label} style={{ alignItems: "center" }}>
            <div><div className="row-title">{label}</div><div className="row-meta">{value}</div></div>
            <Badge tone={settled ? "success" : "warning"}>{settled ? "Done" : "Outstanding"}</Badge>
          </div>
        ))}
      </div>
      {waiting ? (
        <div className="decision-card" style={{ margin: 0 }}>
          <Field label="What still has to be done?" required htmlFor="wait-reason"><textarea id="wait-reason" rows={2} autoFocus value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
          <div className="decision-actions" style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-danger" disabled={!reason.trim()} onClick={wait}><Hourglass size={15} /> Wait for this</button>
            <button type="button" className="btn btn-ghost" onClick={() => setWaiting(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <p className="step-question" style={{ margin: 0 }}>{check.question}</p>
          <Actions needs={open.map(([label]) => midSentence(label))}>
            <button type="button" className="btn btn-primary" disabled={open.length > 0} onClick={() => complete({}, { log: `${check.question} Yes` })}>{check.yes}</button>
            <button type="button" className="btn btn-no" onClick={() => setWaiting(true)}>No, wait for it</button>
          </Actions>
        </>
      )}
    </>
  );
}
