// The loan company can only be invoiced once the STC is lodged.

import Field from "@/components/Field";
import FilePicker from "@/components/FilePicker";
import Actions from "@/features/jobs/Actions";
import { formatDay, isoDay } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";

export default function StcStep() {
  const { data, readOnly, save, complete, block } = useStep();
  const { reference = "", day = "", files = [] } = data;
  const needs = [!reference.trim() && "the STC reference", (!day || day > isoDay()) && "the date it was lodged", !files.length && "the STC document"].filter(Boolean);
  return (
    <>
      <div className="form-grid">
        <Field label="STC reference" required htmlFor="stc-reference"><input id="stc-reference" value={reference} onChange={(e) => save({ reference: e.target.value })} /></Field>
        <Field label="Lodged on" required htmlFor="stc-day"><input id="stc-day" type="date" max={isoDay()} value={day} onChange={(e) => save({ day: e.target.value })} /></Field>
      </div>
      <FilePicker slots={["STC document"]} files={files} readOnly={readOnly} onChange={(next) => save({ files: next })} />
      <p className="step-question" style={{ margin: 0 }}>Is the STC lodged?</p>
      <Actions needs={needs}>
        <button type="button" className="btn btn-primary" disabled={needs.length > 0} onClick={() => complete({}, { log: `STC ${reference.trim()} lodged ${formatDay(day)}` })}>Yes, lodged</button>
        {data.block ? null : <button type="button" className="btn btn-no" onClick={() => block({ text: "STC is not lodged, so the loan company can't be invoiced.", to: ["Finance manager", "Owner"], priority: "high" })}>No, notify finance</button>}
      </Actions>
    </>
  );
}
