// Internal crews first. If none is free, external teams - whose extra cost
// needs approval from sales and the owner before they can be used.

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Alert from "@/components/Alert";
import ApprovalList from "@/components/ApprovalList";
import Field from "@/components/Field";
import SectionHead from "@/components/SectionHead";
import { CREWS, crewById } from "@/constants/reference";
import CrewCalendar from "@/features/construction/CrewCalendar";
import Actions from "@/features/jobs/Actions";
import { formatSlot, nextWorkdays } from "@/helpers/dates";
import { crewBusy, nearbyBookings } from "@/helpers/flow";
import { num } from "@/helpers/money";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const COST_APPROVERS = ["Sales manager", "Sales representative", "Owner"];

export default function CrewStep() {
  const { job, data, readOnly, save, complete, block } = useStep();
  const { jobs, actor } = useJobs();
  const [days] = useState(() => nextWorkdays());
  const external = data.type === "external";
  const crews = CREWS.filter((crew) => crew.type === (external ? "external" : "internal"));
  const crew = crewById(data.crewId);
  const nearby = nearbyBookings(jobs, job, days[0]);
  const freeDays = (crewId) => days.filter((day) => !crewBusy(jobs, crewId, day, days, job.id)).length;

  const extraCost = num(data.extraCost);
  const decisions = data.decisions ?? {};
  const approved = COST_APPROVERS.every((role) => decisions[role]?.status === "approved");
  const asked = Boolean(data.askedAt);

  const pick = (entry) => save({ crewId: entry.id, extraCost: entry.extraCost ?? 0, decisions: {}, askedAt: null, block: null });
  const finish = () => complete({ type: crew.type }, { log: `${crew.name} (${crew.type}) is available${extraCost ? `, extra cost ${formatCurrency(extraCost)}` : ""}` });
  const askApproval = () => {
    const text = `${crew.name} adds ${formatCurrency(extraCost)} to the job. Approval is needed.`;
    save({ askedAt: new Date().toISOString(), block: null }, { log: `External crew cost sent for approval: ${formatCurrency(extraCost)}`, notify: { to: COST_APPROVERS, priority: "high", text } });
  };
  const decide = (role, decision) =>
    save({ decisions: { ...decisions, [role]: { ...decision, by: actor, at: new Date().toISOString() } } }, { log: `${role} ${decision.status} the external crew cost${decision.note ? `: ${decision.note}` : ""}`, toast: `${role}: ${decision.status}` });

  return (
    <>
      <div>
        <SectionHead title={external ? "External teams" : "Internal crews"} />
        <CrewCalendar crews={crews} days={days} jobs={jobs} jobId={job.id} />
      </div>

      {nearby.length ? (
        <Alert tone="info">
          <strong>Nearby jobs to group: </strong>
          {nearby.map((entry) => `${entry.job.suburb}, ${crewById(entry.crewId).name} on ${formatSlot(entry.day)} (${entry.km.toFixed(0)} km away)`).join("; ")}
        </Alert>
      ) : null}

      <div>
        <p className="step-question">{external ? "Are external installation team slots available?" : "Is an internal installation crew available?"}</p>
        <div className="chips">
          {crews.map((entry) => (
            <button key={entry.id} type="button" className="chip" aria-pressed={data.crewId === entry.id} disabled={!freeDays(entry.id)} onClick={() => pick(entry)}>
              {entry.name} · {freeDays(entry.id)} days free
            </button>
          ))}
        </div>
      </div>

      {external && crew ? (
        <div className="form-grid">
          <Field label="Extra cost for this team" hint="ex GST" htmlFor="extra-cost">
            <input id="extra-cost" type="number" min={0} step="any" value={data.extraCost} disabled={asked} onChange={(e) => save({ extraCost: e.target.value })} />
          </Field>
        </div>
      ) : null}
      {external && asked ? (
        <div>
          <SectionHead title="Extra cost approval" />
          <ApprovalList approvers={COST_APPROVERS} decisions={decisions} onDecide={decide} readOnly={readOnly} />
        </div>
      ) : null}

      <Actions needs={[!crew && "a crew", asked && !approved && "every cost approval"]}>
        {external && extraCost > 0 && !asked ? (
          <button type="button" className="btn btn-primary" disabled={!crew} onClick={askApproval}>Yes, ask to approve {formatCurrency(extraCost)}</button>
        ) : (
          <button type="button" className="btn btn-primary" disabled={!crew || (asked && !approved)} onClick={finish}>{crew ? `Yes, use ${crew.name}` : "Yes, available"}</button>
        )}
        {external ? (
          <>
            {data.block ? null : (
              <button type="button" className="btn btn-no" onClick={() => block({ text: "No internal or external installation team is available.", to: ["Op coordinator", "Owner"], priority: "high" })}>No external slots</button>
            )}
            <button type="button" className="btn btn-ghost" onClick={() => save({ type: "internal", crewId: null, extraCost: 0, decisions: {}, askedAt: null, block: null })}><ArrowLeft size={15} /> Internal crews</button>
          </>
        ) : (
          <button type="button" className="btn btn-no" onClick={() => save({ type: "external", crewId: null }, { log: "No internal crew available. Checking external teams" })}>No, check external teams</button>
        )}
      </Actions>
    </>
  );
}
