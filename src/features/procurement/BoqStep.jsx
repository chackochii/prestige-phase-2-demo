// BOQ / BOS availability and verification. Lines can be added or removed; the
// proposal's own quantities stay as they were accepted.

import { Plus, Trash2 } from "lucide-react";
import Alert from "@/components/Alert";
import { AVAILABILITY } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { uid } from "@/helpers/uid";
import { useStep } from "@/hooks/useStep";

export default function BoqStep() {
  const { job, readOnly, updateJob, complete } = useStep();
  const change = (id, patch) => updateJob(job, (entry) => ({ ...entry, boq: entry.boq.map((line) => (line.id === id ? { ...line, ...patch } : line)) }));
  const add = () =>
    updateJob(job, (entry) => ({
      ...entry,
      boq: [...entry.boq, { id: uid("line"), item: "", supplier: "", unit: "ea", proposalQty: 0, siteQty: 1, proposalCost: 0, quotedCost: "", availability: "available", added: true }],
    }));
  const remove = (id) => updateJob(job, (entry) => ({ ...entry, boq: entry.boq.filter((line) => line.id !== id) }));

  const unnamed = job.boq.some((line) => !line.item.trim() || !line.supplier.trim());
  const badQty = job.boq.some((line) => line.siteQty === "" || Number(line.siteQty) < 0);
  const backordered = job.boq.filter((line) => line.availability === "backorder");
  const needs = [!job.boq.length && "at least one line", unnamed && "an item and supplier on every line", badQty && "a site quantity on every line"].filter(Boolean);

  return (
    <>
      <div className="table-wrap">
        <table className="table boq">
          <thead>
            <tr>
              <th>Item</th>
              <th>Supplier</th>
              <th>Unit</th>
              <th className="num">Proposal qty</th>
              <th className="num">Site qty</th>
              <th>Availability</th>
              {readOnly ? null : <th><span className="sr-only">Remove</span></th>}
            </tr>
          </thead>
          <tbody>
            {job.boq.map((line, index) => {
              const field = (key, type = "text") => ({
                type, value: line[key], "aria-label": `${key} for line ${index + 1}`, onChange: (e) => change(line.id, { [key]: e.target.value }), ...(type === "number" ? { min: 0, step: "any" } : {}),
              });
              return (
                <tr key={line.id}>
                  <td>{line.added ? <input {...field("item")} placeholder="Item" /> : line.item}</td>
                  <td><input {...field("supplier")} placeholder="Supplier" /></td>
                  <td>{line.added ? <input {...field("unit")} style={{ width: 64 }} /> : line.unit}</td>
                  <td className="num">{line.added ? <input {...field("proposalQty", "number")} /> : line.proposalQty}</td>
                  <td className="num"><input {...field("siteQty", "number")} /></td>
                  <td>
                    <select value={line.availability} aria-label={`Availability for line ${index + 1}`} onChange={(e) => change(line.id, { availability: e.target.value })}>
                      {Object.entries(AVAILABILITY).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
                    </select>
                  </td>
                  {readOnly ? null : (
                    <td><button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(line.id)} aria-label={`Remove line ${index + 1}`}><Trash2 size={14} /></button></td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {readOnly ? null : <div><button type="button" className="btn btn-ghost btn-sm" onClick={add}><Plus size={14} /> Add line</button></div>}
      {backordered.length ? <Alert tone="warning">Back-ordered: {backordered.map((line) => line.item || "unnamed line").join(", ")}. Choose another supplier or allow for the delay when you set the delivery date.</Alert> : null}
      <Actions needs={needs}>
        <button type="button" className="btn btn-primary" disabled={needs.length > 0} onClick={() => complete({}, { log: `BOQ / BOS availability checked, ${job.boq.length} lines` })}>BOQ / BOS verified</button>
      </Actions>
    </>
  );
}
