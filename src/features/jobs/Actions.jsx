// The buttons that answer a step, with what is still missing underneath.
// Hidden once the step is finished or the job has moved on.

import { useStep } from "@/hooks/useStep";

export default function Actions({ children, needs = [] }) {
  const { readOnly } = useStep();
  if (readOnly) return null;
  const missing = needs.filter(Boolean);
  return (
    <div className="step-actions">
      {children}
      {missing.length ? <p className="step-needs">Still needed: {missing.join(", ")}.</p> : null}
    </div>
  );
}
