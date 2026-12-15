// Payments against the invoices. Cash records who took it and the receipt
// number, so it can be traced like a bank transfer.

import { useState } from "react";
import { Plus, X } from "lucide-react";
import Field from "@/components/Field";
import StatCard from "@/components/StatCard";
import { PEOPLE } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { daysSince, formatDay, isoDay } from "@/helpers/dates";
import { balanceOwing, invoiceTotals, num, paymentsOf } from "@/helpers/money";
import { uid } from "@/helpers/uid";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const money = (value) => formatCurrency(value, { withCents: true });
const METHODS = ["Bank transfer", "Cash", "Loan payout"];

export default function ReceivedStep() {
  const { job, readOnly, data, save, complete, block } = useStep();
  const { invoices, sentDay } = job.steps.invoicing.invoice;
  const payments = paymentsOf(job);
  const balance = balanceOwing(job);
  const { total } = invoiceTotals(job);
  const days = daysSince(sentDay);
  const blank = () => {
    const payer = invoices[0];
    return { from: payer.to, method: payer.kind === "lender" ? "Loan payout" : job.steps.invoicing.payment.type === "cash" ? "Cash" : "Bank transfer", amount: "", day: isoDay(), reference: "", receivedBy: "" };
  };
  const [draft, setDraft] = useState(null);
  const input = (key, props) => ({ id: `payment-${key}`, value: draft[key], onChange: (e) => setDraft({ ...draft, [key]: e.target.value }), ...props });
  const cash = draft?.method === "Cash";
  const tooMuch = draft && num(draft.amount) > balance;
  const ready = draft && num(draft.amount) > 0 && !tooMuch && draft.day && draft.day <= isoDay() && draft.reference.trim() && (!cash || draft.receivedBy);

  const add = () => {
    const payment = { ...draft, id: uid("pay"), amount: num(draft.amount), reference: draft.reference.trim(), receivedBy: cash ? draft.receivedBy : "" };
    save({ payments: [...payments, payment] }, { log: `${money(payment.amount)} received from ${payment.from} by ${payment.method.toLowerCase()}, ref ${payment.reference}${cash ? `, taken by ${payment.receivedBy}` : ""}`, toast: `${money(payment.amount)} recorded` });
    setDraft(null);
  };

  return (
    <>
      <div className="stats">
        <StatCard label="Invoiced" value={money(total)} hint={`Sent ${formatDay(sentDay)}`} />
        <StatCard label="Received" value={money(total - balance)} />
        <StatCard label="Owing" value={money(balance)} hint={balance > 0 ? `${days} day${days === 1 ? "" : "s"} since invoice${days > 7 ? ", overdue" : ""}` : "Paid in full"} hintTone={balance > 0 && days > 7 ? "danger" : undefined} />
      </div>
      {payments.length ? (
        <div className="list-stack">
          {payments.map((payment) => (
            <div className="list-row" key={payment.id} style={{ alignItems: "center" }}>
              <div><div className="row-title">{payment.from}, {money(payment.amount)}</div><div className="row-meta">{[formatDay(payment.day), payment.method, `Ref ${payment.reference}`, payment.receivedBy && `Taken by ${payment.receivedBy}`].filter(Boolean).join(" · ")}</div></div>
              {readOnly ? null : <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove payment of ${money(payment.amount)}`} onClick={() => save({ payments: payments.filter((entry) => entry.id !== payment.id) }, { log: `Payment of ${money(payment.amount)} removed` })}><X size={14} /></button>}
            </div>
          ))}
        </div>
      ) : null}
      {readOnly || balance <= 0 ? null : draft ? (
        <div className="decision-card" style={{ margin: 0 }}>
          <div className="form-grid">
            <Field label="From" htmlFor="payment-from"><select {...input("from")}>{invoices.map((invoice) => <option key={invoice.number}>{invoice.to}</option>)}</select></Field>
            <Field label="Method" htmlFor="payment-method"><select {...input("method")}>{METHODS.map((method) => <option key={method}>{method}</option>)}</select></Field>
            <Field label="Amount" required htmlFor="payment-amount" error={tooMuch ? `Only ${money(balance)} is owing.` : undefined}><input {...input("amount", { type: "number", min: 0, step: "any" })} /></Field>
            <Field label="Date received" required htmlFor="payment-day"><input {...input("day", { type: "date", max: isoDay() })} /></Field>
            <Field label={cash ? "Cash receipt number" : "Reference"} required htmlFor="payment-reference"><input {...input("reference")} /></Field>
            {cash ? <Field label="Cash taken by" required htmlFor="payment-receivedBy"><select {...input("receivedBy")}><option value="">Select…</option>{PEOPLE.map((person) => <option key={person.name}>{person.name}</option>)}</select></Field> : null}
          </div>
          <div className="decision-actions" style={{ marginTop: 14 }}>
            <button type="button" className="btn btn-primary btn-sm" disabled={!ready} onClick={add}>Add payment</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setDraft(blank())}><Plus size={14} /> Record a payment</button></div>
      )}
      <p className="step-question" style={{ margin: 0 }}>Is the full amount received?</p>
      <Actions needs={[balance > 0 && `the last ${money(balance)}`]}>
        <button type="button" className="btn btn-primary" disabled={balance > 0} onClick={() => complete({}, { log: `Full amount of ${money(total)} received` })}>Yes, paid in full</button>
        {data.block || balance <= 0 ? null : <button type="button" className="btn btn-no" onClick={() => block({ text: "Payment is not received in full.", to: ["Finance manager", "Owner"], priority: "high" })}>No, notify finance</button>}
      </Actions>
    </>
  );
}
