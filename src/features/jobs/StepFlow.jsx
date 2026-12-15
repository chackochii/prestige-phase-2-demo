// A list of steps with the open one beside it: a stage's, or one complaint's.

import { useEffect, useRef, useState } from "react";
import { Check, Minus, TriangleAlert } from "lucide-react";
import StepPanel from "@/features/jobs/StepPanel";
import { currentStep, stepsFor } from "@/helpers/flow";

const STATE_LABEL = { done: "Done", skipped: "Not needed", blocked: "Blocked", current: "To do now", todo: "Not started" };

export default function StepFlow({ job, scope, label, canEdit }) {
  const [picked, setPicked] = useState(null);
  const steps = stepsFor(job, scope);

  // Follow the job along: a picked step is left as soon as it is finished.
  const open = steps.find((step) => step.key === picked?.key && step.reachable && step.done === picked.done) ?? currentStep(steps) ?? steps.findLast((step) => step.done);

  // Finishing a step from the bottom of the page brings the next one into view.
  const flowRef = useRef(null);
  const shown = useRef(open.key);
  useEffect(() => {
    if (shown.current === open.key) return;
    shown.current = open.key;
    if (flowRef.current.getBoundingClientRect().top < 0) flowRef.current.scrollIntoView({ behavior: "smooth" });
  }, [open.key]);

  return (
    <div className="flow" ref={flowRef}>
      <nav className="card flow-steps" aria-label={`${label} steps`}>
        {steps.map((step) => (
          <button
            key={step.key}
            type="button"
            className={`flow-step ${open.key === step.key ? "is-open" : ""}`.trim()}
            disabled={!step.reachable}
            aria-current={open.key === step.key ? "step" : undefined}
            onClick={() => setPicked({ key: step.key, done: step.done })}
          >
            <span className={`flow-dot ${step.state}`}>
              {step.state === "done" ? <Check size={13} strokeWidth={3} /> : step.state === "blocked" ? <TriangleAlert size={12} /> : step.state === "skipped" ? <Minus size={12} /> : step.number}
            </span>
            <span className="flow-step-label">{step.label}<small>{STATE_LABEL[step.state]}</small></span>
          </button>
        ))}
      </nav>
      <StepPanel key={`${job.id}-${scope}-${open.key}`} job={job} scope={scope} step={open} canEdit={canEdit} onReopened={() => setPicked({ key: open.key, done: false })} />
    </div>
  );
}
