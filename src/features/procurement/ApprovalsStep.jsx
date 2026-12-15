// Are all the approvals in? Until they are, reminders go to whoever is left.

import { BellRing } from "lucide-react";
import Alert from "@/components/Alert";
import ApprovalList from "@/components/ApprovalList";
import Actions from "@/features/jobs/Actions";
import { variationPct, variationTier } from "@/helpers/money";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";

export default function ApprovalsStep() {
  const { job, data, readOnly, save, complete, block } = useStep();
  const { actor } = useJobs();
  const { approvers, label } = variationTier(job);
  const decisions = data.decisions ?? {};
  const waiting = approvers.filter((role) => decisions[role]?.status !== "approved");
  const declined = approvers.filter((role) => decisions[role]?.status === "declined");

  const decide = (role, decision) => {
    const next = { ...decisions, [role]: { ...decision, by: actor, at: new Date().toISOString() } };
    const left = approvers.filter((name) => next[name]?.status !== "approved");
    save(
      { decisions: next, block: data.block && left.length ? { ...data.block, to: left } : null },
      { log: `${role} ${decision.status} the price variation${decision.note ? `: ${decision.note}` : ""}`, toast: `${role}: ${decision.status}` },
    );
  };

  return (
    <>
      <Alert tone="info">Price variation is {variationPct(job).toFixed(1)}% ({label}).</Alert>
      <ApprovalList approvers={approvers} decisions={decisions} onDecide={decide} readOnly={readOnly} />
      {declined.length ? <Alert tone="warning">{declined.join(" + ")} declined. Reopen Price variation to enter new supplier prices, or ask for approval again.</Alert> : null}
      <p className="step-question" style={{ margin: 0 }}>Are all the required approvals received?</p>
      <Actions needs={waiting.length ? [`approval from ${waiting.join(" + ")}`] : []}>
        <button type="button" className="btn btn-primary" disabled={waiting.length > 0} onClick={() => complete({}, { log: "All required approvals received" })}>Yes, all received</button>
        {data.block || !waiting.length ? null : (
          <button type="button" className="btn btn-no" onClick={() => block({ text: "Price variation is waiting for approval.", to: waiting, priority: "high" })}><BellRing size={15} /> No, notify approvers</button>
        )}
      </Actions>
    </>
  );
}
