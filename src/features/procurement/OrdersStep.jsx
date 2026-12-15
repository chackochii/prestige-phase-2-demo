// One purchase order per supplier, each with a delivery date.

import { Send } from "lucide-react";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";
import Field from "@/components/Field";
import Actions from "@/features/jobs/Actions";
import { formatDay, isoDay } from "@/helpers/dates";
import { supplierOrders } from "@/helpers/money";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

export default function OrdersStep() {
  const { job, data, save, complete } = useStep();
  const orders = supplierOrders(job);
  const saved = data.orders ?? {};
  const unsent = orders.filter((order) => !saved[order.supplier]?.sentAt);
  const patch = (supplier, values, effects) => save({ orders: { ...saved, [supplier]: { ...saved[supplier], ...values } } }, effects);

  return (
    <>
      {orders.length ? null : <Alert tone="info">This BOQ has no materials to order.</Alert>}
      {orders.map((order) => {
        const { sentAt, deliveryDay = "" } = saved[order.supplier] ?? {};
        return (
          <div className="attempt" key={order.supplier} style={{ margin: 0 }}>
            <div className="attempt-head" style={{ justifyContent: "space-between" }}>
              <div>
                <div className="row-title">{order.supplier}</div>
                <div className="row-meta">{order.number} · {order.lines.map((line) => `${line.item} x ${line.siteQty}`).join(", ")}</div>
              </div>
              <strong>{formatCurrency(order.total)}</strong>
            </div>
            {sentAt ? (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Badge tone="success">PO sent</Badge><span className="row-meta">Delivery {formatDay(deliveryDay)}</span></div>
            ) : (
              <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
                <Field label="Delivery date" htmlFor={order.number}>
                  <input id={order.number} type="date" min={isoDay()} value={deliveryDay} onChange={(e) => patch(order.supplier, { deliveryDay: e.target.value })} />
                </Field>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!deliveryDay || deliveryDay < isoDay()}
                  onClick={() =>
                    patch(order.supplier, { number: order.number, sentAt: new Date().toISOString() }, { log: `${order.number} sent to ${order.supplier} for ${formatCurrency(order.total)}, delivery ${formatDay(deliveryDay)}`, toast: `${order.number} sent` })
                  }
                >
                  <Send size={14} /> Send PO
                </button>
              </div>
            )}
          </div>
        );
      })}
      <Actions needs={unsent.length ? [`a PO to ${unsent.map((order) => order.supplier).join(", ")}`] : []}>
        <button type="button" className="btn btn-primary" disabled={unsent.length > 0} onClick={() => complete({}, { log: "All purchase orders sent" })}>All POs sent</button>
      </Actions>
    </>
  );
}
