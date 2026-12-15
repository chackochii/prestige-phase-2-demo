// Job details and the final BOS for the crew, line for line with the purchase
// orders. Deliveries are ticked off here as they arrive.

import { PackageCheck, Send } from "lucide-react";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";
import { LABOUR_SUPPLIER, crewById } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { formatDay } from "@/helpers/dates";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";

export default function HandoverStep() {
  const { job, readOnly, complete } = useStep();
  const { setStep } = useJobs();
  const { crew: crewData, lock } = job.steps.construction;
  const crew = crewById(crewData.crewId);
  const orders = job.steps.procurement.orders?.orders ?? {};
  const late = Object.entries(orders).filter(([, order]) => !order.deliveredAt && order.deliveryDay > lock.day);
  const deliver = (supplier) =>
    setStep(job, "procurement", "orders", { orders: { ...orders, [supplier]: { ...orders[supplier], deliveredAt: new Date().toISOString() } } }, { log: `${orders[supplier].number} from ${supplier} delivered`, toast: `${orders[supplier].number} delivered` });

  return (
    <>
      <div className="list-stack">
        {[["Crew", crew.name], ["Installation date", formatDay(lock.day)], ["Customer", `${job.customer}, ${job.phone}`], ["Site", `${job.street}, ${job.suburb}`], ["System", job.system]].map(([label, value]) => (
          <div className="list-row" key={label}><span className="row-meta">{label}</span><span className="row-title" style={{ textAlign: "right" }}>{value}</span></div>
        ))}
      </div>
      {late.length ? <Alert tone="warning">{late.map(([supplier, order]) => `${supplier} delivers on ${formatDay(order.deliveryDay)}`).join(", ")}, after the installation date.</Alert> : null}
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Final BOS</th><th className="num">Qty</th><th>Purchase order</th></tr></thead>
          <tbody>
            {job.boq.filter((line) => Number(line.siteQty) > 0).map((line) => (
              <tr key={line.id}>
                <td className="row-title">{line.item}</td>
                <td className="num">{line.siteQty} {line.unit}</td>
                <td>{line.supplier === LABOUR_SUPPLIER ? <span className="row-meta">Labour, no PO</span> : (orders[line.supplier.trim()]?.number ?? "-")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="list-stack">
        {Object.entries(orders).map(([supplier, order]) => (
          <div className="list-row" key={supplier} style={{ alignItems: "center" }}>
            <div><div className="row-title">{supplier}</div><div className="row-meta">{order.number} · due {formatDay(order.deliveryDay)}</div></div>
            {order.deliveredAt ? <Badge tone="success">Delivered</Badge> : readOnly ? <Badge tone="warning">Not delivered</Badge> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => deliver(supplier)}><PackageCheck size={14} /> Mark delivered</button>}
          </div>
        ))}
      </div>
      <Actions>
        <button type="button" className="btn btn-primary" onClick={() => complete({}, { log: "Job details and final BOS shared", notify: { to: [crew.name], priority: "normal", text: `Job details and final BOS for ${formatDay(lock.day)}.` } })}><Send size={15} /> Notify {crew.name}</button>
      </Actions>
    </>
  );
}
