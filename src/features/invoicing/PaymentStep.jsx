// How the client pays. A loan goes through the STC step before it is invoiced.

import Field from "@/components/Field";
import { LENDERS } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { PAYMENT_TYPES, invoiceTotals, num } from "@/helpers/money";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const money = (value) => formatCurrency(value, { withCents: true });

export default function PaymentStep() {
  const { job, data, save, complete } = useStep();
  const { total } = invoiceTotals(job);
  const loan = data.type?.startsWith("loan");
  const partial = data.type === "loan_partial";
  const amount = num(data.loanAmount);
  const badAmount = partial && !(amount > 0 && amount < total);
  const ready = data.type && (!loan || data.lender) && !badAmount;

  const finish = () => {
    const label = PAYMENT_TYPES[data.type].label;
    const detail = partial ? `${money(amount)} from ${data.lender}, ${money(total - amount)} from the client` : loan ? `${money(total)} from ${data.lender}` : money(total);
    complete({}, { log: `Payment type: ${label}, ${detail}` });
  };

  return (
    <>
      <p className="step-question" style={{ margin: 0 }}>How is the customer paying {money(total)}?</p>
      <div className="choice-grid">
        {Object.entries(PAYMENT_TYPES).map(([key, type]) => (
          <label className="choice" key={key}>
            <input type="radio" name="payment-type" checked={data.type === key} onChange={() => save({ type: key, lender: key.startsWith("loan") ? (data.lender ?? LENDERS[0]) : null })} />
            <span>{type.label}<small>{type.hint}</small></span>
          </label>
        ))}
      </div>
      {loan ? (
        <div className="form-grid">
          <Field label="Loan company" required htmlFor="lender"><select id="lender" value={data.lender ?? ""} onChange={(e) => save({ lender: e.target.value })}>{LENDERS.map((name) => <option key={name}>{name}</option>)}</select></Field>
          {partial ? (
            <Field label="Loan amount" hint="inc GST" required htmlFor="loan-amount" error={data.loanAmount && badAmount ? `Enter less than ${money(total)}.` : undefined}>
              <input id="loan-amount" type="number" min={0} step="any" value={data.loanAmount ?? ""} onChange={(e) => save({ loanAmount: e.target.value })} />
            </Field>
          ) : null}
        </div>
      ) : null}
      <Actions needs={[!data.type && "a payment type", badAmount && "a loan amount below the total"]}>
        <button type="button" className="btn btn-primary" disabled={!ready} onClick={finish}>Save payment type</button>
      </Actions>
    </>
  );
}
