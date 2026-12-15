import Field from "@/components/Field";
import Actions from "@/features/jobs/Actions";
import { formatDay, isoDay } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";

export default function ApplyCcewStep() {
  const { data, save, complete } = useStep();
  const { reference = "", day = isoDay() } = data;
  const ready = reference.trim() && day && day <= isoDay();
  return (
    <>
      <div className="form-grid">
        <Field label="CCEW application reference" required htmlFor="ccew-reference"><input id="ccew-reference" value={reference} onChange={(e) => save({ reference: e.target.value })} /></Field>
        <Field label="Applied on" required htmlFor="ccew-day"><input id="ccew-day" type="date" max={isoDay()} value={day} onChange={(e) => save({ day: e.target.value })} /></Field>
      </div>
      <Actions needs={[!ready && "the reference and date"]}>
        <button type="button" className="btn btn-primary" disabled={!ready} onClick={() => complete({ reference: reference.trim(), day }, { log: `CCEW applied for, reference ${reference.trim()}, ${formatDay(day)}` })}>CCEW applied for</button>
      </Actions>
    </>
  );
}
