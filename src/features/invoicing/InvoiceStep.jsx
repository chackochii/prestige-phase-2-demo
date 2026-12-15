// The invoice, or both of them for a partial loan.

import { Send } from "lucide-react";
import Badge from "@/components/Badge";
import TotalsTable from "@/features/invoicing/TotalsTable";
import Actions from "@/features/jobs/Actions";
import { isoDay } from "@/helpers/dates";
import { invoicesFor } from "@/helpers/money";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const money = (value) => formatCurrency(value, { withCents: true });

export default function InvoiceStep() {
  const { job, data, complete } = useStep();
  const invoices = data.done ? data.invoices : invoicesFor(job);
  const send = () =>
    complete({ invoices, sentDay: isoDay() }, {
      log: invoices.map((invoice) => `${invoice.number} sent to ${invoice.to} for ${money(invoice.amount)}${invoice.kind === "lender" ? " with the STC document" : ""}`),
      toast: invoices.length > 1 ? "Invoices sent" : "Invoice sent",
    });
  return (
    <>
      <TotalsTable job={job} />
      <div className="list-stack">
        {invoices.map((invoice) => (
          <div className="list-row" key={invoice.number} style={{ alignItems: "center" }}>
            <div>
              <div className="row-title">{invoice.number} to {invoice.to}</div>
              <div className="row-meta">{invoice.kind === "lender" ? `Loan company. STC document ${job.steps.invoicing.stc?.reference ?? ""} attached` : `Client, ${job.email || job.phone}`}</div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}><strong>{money(invoice.amount)}</strong>{data.done ? <Badge tone="success">Sent</Badge> : null}</div>
          </div>
        ))}
      </div>
      <Actions>
        <button type="button" className="btn btn-primary" onClick={send}><Send size={15} /> Send {invoices.length > 1 ? "both invoices" : invoices[0].kind === "lender" ? "to loan company" : "to client"}</button>
      </Actions>
    </>
  );
}
