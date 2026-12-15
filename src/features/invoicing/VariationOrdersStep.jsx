// Any variation order besides the main quote? The one raised on site is
// already here; others can be added. The invoice is main quote + variations.

import { useState } from "react";
import { Plus, X } from "lucide-react";
import Field from "@/components/Field";
import TotalsTable from "@/features/invoicing/TotalsTable";
import Actions from "@/features/jobs/Actions";
import { num, variationOrders } from "@/helpers/money";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const EMPTY = { description: "", price: "", cost: "" };

export default function VariationOrdersStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const [draft, setDraft] = useState(null);
  const added = data.orders ?? [];
  const all = variationOrders(job);
  const price = all.reduce((total, order) => total + num(order.price), 0);
  const input = (key, props) => ({ id: `variation-${key}`, value: draft[key], onChange: (e) => setDraft({ ...draft, [key]: e.target.value }), ...props });

  const add = () => {
    const last = Math.max(0, ...all.map((order) => Number(order.number.split("-V")[1])));
    const order = { number: `${job.number}-V${last + 1}`, description: draft.description.trim(), price: num(draft.price), cost: num(draft.cost) };
    save({ orders: [...added, order] }, { log: `Variation order ${order.number} added for ${formatCurrency(order.price)} ex GST: ${order.description}`, toast: `${order.number} added` });
    setDraft(null);
  };

  return (
    <>
      <TotalsTable job={job} />
      {readOnly ? null : added.map((order) => (
        <div key={order.number}><button type="button" className="btn btn-ghost btn-sm" onClick={() => save({ orders: added.filter((entry) => entry !== order) }, { log: `Variation order ${order.number} removed` })}><X size={14} /> Remove {order.number}</button></div>
      ))}
      {readOnly ? null : draft ? (
        <div className="decision-card" style={{ margin: 0 }}>
          <div className="form-grid">
            <Field label="What is the variation for?" required className="span-2" htmlFor="variation-description"><input {...input("description", { autoFocus: true })} /></Field>
            <Field label="Price" hint="ex GST" required htmlFor="variation-price"><input {...input("price", { type: "number", min: 0, step: "any" })} /></Field>
            <Field label="Our cost" hint="ex GST" htmlFor="variation-cost"><input {...input("cost", { type: "number", min: 0, step: "any" })} /></Field>
          </div>
          <div className="decision-actions" style={{ marginTop: 14 }}>
            <button type="button" className="btn btn-primary btn-sm" disabled={!draft.description.trim() || num(draft.price) <= 0} onClick={add}>Add variation</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setDraft(EMPTY)}><Plus size={14} /> Add variation order</button></div>
      )}
      <p className="step-question" style={{ margin: 0 }}>Is there a variation order other than the main quote?</p>
      <Actions>
        <button type="button" className="btn btn-primary" onClick={() => complete({ orders: added }, { log: all.length ? `Main quote and variations summed up, ${formatCurrency(price)} of variations` : "No variation orders" })}>{all.length ? "Yes, sum up main quote + variation" : "No, main quote only"}</button>
      </Actions>
    </>
  );
}
