// Materials used on top of the BOM. Extras found become a variation quote,
// which invoicing adds to the main quote.

import { useState } from "react";
import { FilePlus2, Plus, Trash2 } from "lucide-react";
import { EXTRAS } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { num } from "@/helpers/money";
import { uid } from "@/helpers/uid";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const newLine = () => ({ id: uid("extra"), ...EXTRAS[0], qty: 1 });

export default function ExtrasStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const [lines, setLines] = useState(() => data.quote?.lines ?? [newLine()]);
  const change = (index, patch) => setLines(lines.map((line, at) => (at === index ? { ...line, ...patch } : line)));
  const price = lines.reduce((total, line) => total + num(line.qty) * num(line.price), 0);
  const cost = lines.reduce((total, line) => total + num(line.qty) * num(line.cost), 0);
  const invalid = !lines.length || lines.some((line) => !line.name.trim() || num(line.qty) <= 0 || num(line.price) <= 0);

  if (readOnly && !data.quote) return <p className="step-question" style={{ margin: 0 }}>{data.used ? "Extra materials were suspected, but no extras were identified." : "No materials were used on top of the BOM."}</p>;

  if (!data.used && !readOnly) {
    return (
      <>
        <p className="step-question" style={{ margin: 0 }}>Were any materials used in addition to the BOM?</p>
        <Actions>
          <button type="button" className="btn btn-primary" onClick={() => complete({ used: false, quote: null }, { log: "No materials used in addition to the BOM" })}>No, BOM only</button>
          <button type="button" className="btn btn-ghost" onClick={() => save({ used: true })}>Yes, identify extras</button>
        </Actions>
      </>
    );
  }

  const create = () => {
    const number = `${job.number}-V1`;
    const description = lines.map((line) => `${line.name} x ${line.qty}`).join(", ");
    complete({ quote: { number, description, price, cost, lines } }, { log: `Variation quote ${number} created for ${formatCurrency(price)} ex GST: ${description}`, toast: `${number} created` });
  };

  return (
    <>
      {data.quote && readOnly ? <p className="step-question" style={{ margin: 0 }}>Variation quote {data.quote.number}</p> : null}
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Extra</th><th className="num">Qty</th><th className="num">Our cost</th><th className="num">Sell price</th><th className="num">Total</th>{readOnly ? null : <th><span className="sr-only">Remove</span></th>}</tr></thead>
          <tbody>
            {lines.map((line, index) => {
              const number = (key, label) => <input type="number" min={0} step="any" value={line[key]} aria-label={`${label} for extra ${index + 1}`} onChange={(e) => change(index, { [key]: e.target.value })} />;
              const listed = EXTRAS.some((extra) => extra.name === line.name && extra.name !== "Other");
              return (
                <tr key={line.id ?? line.name}>
                  <td>
                    {readOnly ? line.name : (
                      <div style={{ display: "grid", gap: 6 }}>
                        <select value={listed ? line.name : "Other"} aria-label={`Extra ${index + 1}`} onChange={(e) => change(index, e.target.value === "Other" ? { name: "", cost: "", price: "" } : EXTRAS.find((extra) => extra.name === e.target.value))}>{EXTRAS.map((extra) => <option key={extra.name}>{extra.name}</option>)}</select>
                        {listed ? null : <input value={line.name} aria-label={`Name of extra ${index + 1}`} placeholder="What was used" onChange={(e) => change(index, { name: e.target.value })} />}
                      </div>
                    )}
                  </td>
                  <td className="num">{number("qty", "Quantity")}</td>
                  <td className="num">{number("cost", "Cost")}</td>
                  <td className="num">{number("price", "Sell price")}</td>
                  <td className="num">{formatCurrency(num(line.qty) * num(line.price))}</td>
                  {readOnly ? null : <td><button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove extra ${index + 1}`} onClick={() => setLines(lines.filter((entry) => entry !== line))}><Trash2 size={14} /></button></td>}
                </tr>
              );
            })}
          </tbody>
          <tfoot><tr><td colSpan={4}>Variation total ex GST</td><td className="num">{formatCurrency(price)}</td>{readOnly ? null : <td />}</tr></tfoot>
        </table>
      </div>
      {readOnly ? null : <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setLines([...lines, newLine()])}><Plus size={14} /> Add extra</button></div>}
      <Actions needs={[invalid && "a name, quantity and sell price on every extra"]}>
        <button type="button" className="btn btn-primary" disabled={invalid} onClick={create}><FilePlus2 size={15} /> Yes, create variation quote</button>
        <button type="button" className="btn btn-no" onClick={() => complete({ quote: null }, { log: "Extras checked, none identified" })}>No extras found</button>
      </Actions>
    </>
  );
}
