import Field from "@/components/Field";
import FilePicker from "@/components/FilePicker";
import { WARRANTY_DOCS } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { formatDay, isoDay } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";
import { midSentence } from "@/utils/text";

const OPTIONAL = "if fitted";

export default function DocumentsStep() {
  const { data, readOnly, save, complete } = useStep();
  const { shared = [], files = [], sharedDay = isoDay() } = data;
  const missing = WARRANTY_DOCS.filter((name) => !shared.includes(name) && !name.includes(OPTIONAL));
  const badDay = !sharedDay || sharedDay > isoDay();
  const toggle = (name) => save({ shared: shared.includes(name) ? shared.filter((entry) => entry !== name) : [...shared, name] });
  return (
    <>
      <div className="choice-grid">
        {WARRANTY_DOCS.map((name) => (
          <label className="choice" key={name}><input type="checkbox" checked={shared.includes(name)} onChange={() => toggle(name)} /><span>{name}</span></label>
        ))}
      </div>
      <FilePicker slots={["Warranty pack"]} files={files} readOnly={readOnly} onChange={(next) => save({ files: next })} />
      <div className="form-grid">
        <Field label="Shared with the client on" required htmlFor="shared-day"><input id="shared-day" type="date" max={isoDay()} value={sharedDay} onChange={(e) => save({ sharedDay: e.target.value })} /></Field>
      </div>
      <Actions needs={[missing.length > 0 && missing.map(midSentence).join(", "), badDay && "the date they were shared"]}>
        <button type="button" className="btn btn-primary" disabled={missing.length > 0 || badDay} onClick={() => complete({ shared, sharedDay }, { log: `Warranty registration documents shared with the client ${formatDay(sharedDay)}` })}>Yes, documents shared</button>
      </Actions>
    </>
  );
}
