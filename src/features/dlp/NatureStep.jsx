import Field from "@/components/Field";
import { NATURES } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { useStep } from "@/hooks/useStep";

export default function NatureStep() {
  const { answers, data, save, complete } = useStep();
  const { type, finding = "" } = data;
  return (
    <>
      <p className="message-preview">{answers.intake.issue}</p>
      <div>
        <p className="step-question">What kind of problem is it?</p>
        <div className="choice-grid">
          {Object.entries(NATURES).map(([key, nature]) => (
            <label className="choice" key={key}>
              <input type="radio" name="nature" checked={type === key} onChange={() => save({ type: key })} />
              <span>{nature.label}<small className="row-meta" style={{ display: "block" }}>{nature.hint}</small></span>
            </label>
          ))}
        </div>
      </div>
      <Field label="What was found" required htmlFor="nature-finding"><textarea id="nature-finding" rows={2} value={finding} onChange={(e) => save({ finding: e.target.value })} /></Field>
      <Actions needs={[!type && "the kind of problem", !finding.trim() && "what was found"]}>
        <button type="button" className="btn btn-primary" disabled={!type || !finding.trim()} onClick={() => complete({ finding: finding.trim() }, { log: `Complaint is a ${NATURES[type].label.toLowerCase()}: ${finding.trim()}` })}>Save nature of complaint</button>
      </Actions>
    </>
  );
}
