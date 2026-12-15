// Main quote + variations + GST, as it will be invoiced.

import { invoiceTotals, variationOrders } from "@/helpers/money";
import { formatCurrency } from "@/utils/formatCurrency";

const money = (value) => formatCurrency(value, { withCents: true });

export default function TotalsTable({ job }) {
  const totals = invoiceTotals(job);
  return (
    <div className="table-wrap">
      <table className="table">
        <tbody>
          <tr><td>Main quote</td><td className="num">{money(totals.main)}</td></tr>
          {variationOrders(job).map((order) => (
            <tr key={order.number}><td>Variation {order.number}<div className="row-meta">{order.description}</div></td><td className="num">{money(order.price)}</td></tr>
          ))}
          <tr><td>GST 10%</td><td className="num">{money(totals.gst)}</td></tr>
        </tbody>
        <tfoot><tr><td>Total inc GST</td><td className="num">{money(totals.total)}</td></tr></tfoot>
      </table>
    </div>
  );
}
