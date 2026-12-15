import { NATURES } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { useStep } from "@/hooks/useStep";

export default function ResolverStep() {
  const { answers, data, readOnly, complete } = useStep();
  const { type, finding } = answers.nature;
  return (
    <>
      <p className="message-preview"><strong>{NATURES[type].label}.</strong> {finding}</p>
      <p className="step-question" style={{ margin: 0 }}>{readOnly ? (data.internal ? "The internal team resolves it." : "The manufacturer resolves it.") : "Can the internal team resolve it?"}</p>
      <Actions>
        <button type="button" className="btn btn-primary" onClick={() => complete({ internal: true }, { log: "The internal team can resolve the complaint" })}>Yes, assign a technician</button>
        <button type="button" className="btn btn-no" onClick={() => complete({ internal: false }, { log: "The internal team can't resolve the complaint. Going to the manufacturer" })}>No, email the manufacturer</button>
      </Actions>
    </>
  );
}
