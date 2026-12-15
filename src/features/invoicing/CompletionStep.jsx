// The three checks before anything is invoiced.

import Actions from "@/features/jobs/Actions";
import { formatDay } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";
import { midSentence } from "@/utils/text";

export default function CompletionStep() {
  const { job, data, save, complete, block } = useStep();
  const { install, greenDealPhotos, tools, cleanup } = job.steps.construction;
  const confirmed = data.confirmed ?? [];
  const open = [tools?.answer === "no" && "tools checklist answered No", cleanup?.delayed && !cleanup.delayed.resolvedAt && "site clean-up outstanding"].filter(Boolean);
  const checks = [
    { key: "works", label: "Works are complete", hint: install?.completedAt ? `Installation completed ${formatDay(install.completedAt)}` : "" },
    { key: "stc", label: "STC inputs are okay", hint: `${greenDealPhotos?.files?.length ?? 0} Green Deal photos and serial numbers captured` },
    { key: "checklists", label: "All checklists are signed off", hint: open.length ? `Note: ${open.join(", ")}` : "BOQ, SWMS, labelling, commissioning and clean-up" },
  ];
  const missing = checks.filter((check) => !confirmed.includes(check.key));
  const toggle = (key) => save({ confirmed: confirmed.includes(key) ? confirmed.filter((entry) => entry !== key) : [...confirmed, key] });

  return (
    <>
      <div className="choice-grid">
        {checks.map((check) => (
          <label className="choice" key={check.key}>
            <input type="checkbox" checked={confirmed.includes(check.key)} onChange={() => toggle(check.key)} />
            <span>{check.label}<small>{check.hint}</small></span>
          </label>
        ))}
      </div>
      <Actions needs={missing.map((check) => midSentence(check.label))}>
        <button type="button" className="btn btn-primary" disabled={missing.length > 0} onClick={() => complete({}, { log: "Completion confirmed: works, STC inputs and checklists" })}>Yes, all confirmed</button>
        {data.block || !missing.length ? null : (
          <button type="button" className="btn btn-no" onClick={() => block({ text: "The job can't be invoiced yet.", reason: `Not confirmed: ${missing.map((check) => midSentence(check.label)).join(", ")}.`, to: ["Op coordinator", "Finance manager", "Owner"], priority: "normal" })}>No, notify the team</button>
        )}
      </Actions>
    </>
  );
}
