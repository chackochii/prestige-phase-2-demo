// The open step: its heading, what is blocking it, its own screen, and - once
// finished - who finished it and a way to reopen it.

import { useState } from "react";
import { BellRing, CircleCheck, Clock, RotateCcw } from "lucide-react";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";
import Modal from "@/components/Modal";
import { stepsOf } from "@/constants/stages";
import { STEP_SCREENS } from "@/features/jobs/stepScreens";
import { formatTime } from "@/helpers/dates";
import { useJobs } from "@/hooks/useJobs";
import { StepContext } from "@/hooks/useStep";

export default function StepPanel({ job, scope, step, canEdit, onReopened }) {
  const { setStep, completeStep, reopenStep, updateJob } = useJobs();
  const [confirming, setConfirming] = useState(false);
  const { data } = step;
  const readOnly = step.done || !canEdit;
  const Screen = STEP_SCREENS[step.key];

  // "Frequent" notifications: each reminder is counted and sent again. With
  // nobody in `to`, the step only waits.
  const block = (info, patch = {}) =>
    setStep(
      job,
      scope,
      step.key,
      { ...patch, block: { ...info, count: (data.block?.text === info.text ? data.block.count : 0) + 1, lastAt: new Date().toISOString() } },
      info.to.length ? { notify: { to: info.to, priority: info.priority, text: info.reason ? `${info.text} ${info.reason}` : info.text } } : { log: `${info.text} ${info.reason ?? ""}`.trim() },
    );

  const context = {
    stepKey: step.key,
    job,
    answers: job.steps[scope],
    data,
    readOnly,
    block,
    updateJob,
    save: (patch, effects) => setStep(job, scope, step.key, patch, effects),
    complete: (patch, effects) => completeStep(job, scope, step.key, patch, effects),
  };

  const steps = stepsOf(scope);
  const cleared = steps.slice(steps.findIndex((entry) => entry.key === step.key) + 1).filter((entry) => job.steps[scope][entry.key]);

  return (
    <section className="card card-pad" aria-labelledby="step-title">
      <div className="card-head" style={{ justifyContent: "space-between" }}>
        <h2 id="step-title">{step.number}. {step.label}</h2>
        {step.timeline ? <Badge tone="gold"><Clock size={13} /> {step.timeline}</Badge> : null}
      </div>
      <p className="sub">{step.description}</p>

      {step.done ? (
        <Alert tone="success" className="notice-bar">
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}><CircleCheck size={17} /> Completed by {data.doneBy}, {formatTime(data.doneAt)}</div>
          {canEdit && !step.locked ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(true)}><RotateCcw size={14} /> Reopen</button> : null}
        </Alert>
      ) : data.block ? (
        <Alert tone={data.block.priority === "high" ? "danger" : "warning"} className="notice-bar">
          <div>
            <strong>{data.block.text}</strong>
            {data.block.reason ? <div>{data.block.reason}</div> : null}
            <div className="row-meta">
              {data.block.to.length ? `Notified ${data.block.to.join(" + ")} ${data.block.count === 1 ? "once" : `${data.block.count} times`}, last ${formatTime(data.block.lastAt)}` : `Waiting since ${formatTime(data.block.lastAt)}`}
            </div>
          </div>
          {canEdit && data.block.to.length ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => block(data.block)}><BellRing size={14} /> Send reminder</button> : null}
        </Alert>
      ) : null}

      <StepContext.Provider value={context}>
        <fieldset className="step-fields" disabled={readOnly}>
          <Screen key={`${job.id}-${step.key}`} />
        </fieldset>
      </StepContext.Provider>

      {confirming ? (
        <Modal
          title={`Reopen ${step.label}?`}
          confirmClose={false}
          body={cleared.length ? `Your answers here are kept. These later steps will be cleared: ${cleared.map((entry) => entry.label).join(", ")}.` : "Your answers here are kept, so you can correct them."}
          onClose={() => setConfirming(false)}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  reopenStep(job, scope, step.key);
                  setConfirming(false);
                  onReopened();
                }}
              >
                Reopen step
              </button>
            </>
          }
        />
      ) : null}
    </section>
  );
}
