import Field from "@/components/Field";
import Actions from "@/features/jobs/Actions";
import { useStep } from "@/hooks/useStep";

export default function GreenDealStep() {
  const { job, data, save, complete } = useStep();
  const number = data.number ?? "";
  return (
    <>
      <div className="list-stack">
        {[["Customer", job.customer], ["Site", `${job.street}, ${job.suburb}`], ["System", job.system]].map(([label, value]) => (
          <div className="list-row" key={label}><span className="row-meta">{label}</span><span className="row-title">{value}</span></div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
        <Field label="Green Deal job number" required htmlFor="green-deal-number"><input id="green-deal-number" value={number} onChange={(e) => save({ number: e.target.value })} /></Field>
        {number ? null : <button type="button" className="btn btn-ghost btn-sm" onClick={() => save({ number: `GD-${job.number.replace(/\D/g, "")}` })}>Use a sample number</button>}
      </div>
      <Actions needs={number.trim() ? [] : ["the Green Deal job number"]}>
        <button type="button" className="btn btn-primary" disabled={!number.trim()} onClick={() => complete({ number: number.trim() }, { log: `Green Deal job ${number.trim()} created` })}>Green Deal job created</button>
      </Actions>
    </>
  );
}
