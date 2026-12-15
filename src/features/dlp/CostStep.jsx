// What resolving the complaint cost. It comes off the job's final margin.

import { useState } from "react";
import Field from "@/components/Field";
import StatCard from "@/components/StatCard";
import Actions from "@/features/jobs/Actions";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const PARTS = [["labour", "Labour"], ["materials", "Materials"], ["other", "Travel and other"]];

export default function CostStep() {
  const { data, complete } = useStep();
  const [form, setForm] = useState({ labour: data.labour ?? "", materials: data.materials ?? "", other: data.other ?? "", note: data.note ?? "" });
  const amounts = PARTS.map(([key]) => form[key]);
  const filled = amounts.every((value) => value !== "" && Number(value) >= 0);
  const total = Math.round(amounts.reduce((sum, value) => sum + (Number(value) || 0), 0) * 100) / 100;
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const finish = () => {
    const costs = Object.fromEntries(PARTS.map(([key]) => [key, Number(form[key])]));
    complete({ ...costs, note: form.note.trim(), total }, { log: `Complaint closed. It cost ${formatCurrency(total)} to resolve${form.note.trim() ? `: ${form.note.trim()}` : ""}`, toast: "Complaint closed" });
  };
  return (
    <>
      <div className="form-grid">
        {PARTS.map(([key, label]) => <Field key={key} label={label} hint="ex GST" required htmlFor={`cost-${key}`}><input id={`cost-${key}`} type="number" min={0} step="any" value={form[key]} onChange={change(key)} /></Field>)}
        <Field label="Note" htmlFor="cost-note"><input id="cost-note" value={form.note} onChange={change("note")} /></Field>
      </div>
      <div className="stats"><StatCard label="Cost to resolve" value={formatCurrency(total)} hint="Comes off the job's final margin" /></div>
      <Actions needs={[!filled && "every cost, 0 if there was none"]}>
        <button type="button" className="btn btn-primary" disabled={!filled} onClick={finish}>Record cost and close complaint</button>
      </Actions>
    </>
  );
}
