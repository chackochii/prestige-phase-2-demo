// Supplier prices against the proposal. No variation: POs can go out. A
// variation goes to the sales manager, and to the owner as well from 5%.

import Alert from "@/components/Alert";
import StatCard from "@/components/StatCard";
import Actions from "@/features/jobs/Actions";
import { num, proposalCost, supplierCost, variationPct, variationTier } from "@/helpers/money";
import { useStep } from "@/hooks/useStep";
import { formatCurrency } from "@/utils/formatCurrency";

const signedPct = (pct) => `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`;

export default function VariationStep() {
  const { job, readOnly, updateJob, complete } = useStep();
  const pct = variationPct(job);
  const tier = variationTier(job);
  const unpriced = job.boq.filter((line) => line.quotedCost === "" || line.quotedCost === null);
  const setPrice = (id, quotedCost) => updateJob(job, (entry) => ({ ...entry, boq: entry.boq.map((line) => (line.id === id ? { ...line, quotedCost } : line)) }));
  const fill = () => updateJob(job, (entry) => ({ ...entry, boq: entry.boq.map((line) => (line.quotedCost === "" ? { ...line, quotedCost: line.proposalCost } : line)) }));

  const submit = () => {
    if (tier.key === "none") return complete({}, { log: "No price variation. Procurement team can start sending POs" });
    const text = `Price variation of ${signedPct(pct)} needs approval (${formatCurrency(proposalCost(job))} to ${formatCurrency(supplierCost(job))}).`;
    return complete({}, { log: `Price variation ${signedPct(pct)}`, notify: { to: tier.approvers, priority: "high", text } });
  };

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Item</th><th className="num">Site qty</th><th className="num">Proposal price</th><th className="num">Supplier price</th><th className="num">Line total</th></tr>
          </thead>
          <tbody>
            {job.boq.map((line) => (
              <tr key={line.id}>
                <td><div className="row-title">{line.item}</div><div className="row-meta">{line.supplier}</div></td>
                <td className="num">{line.siteQty} {line.unit}</td>
                <td className="num">{formatCurrency(line.proposalCost, { withCents: true })}</td>
                <td className="num"><input type="number" min={0} step="any" value={line.quotedCost} aria-label={`Supplier price for ${line.item}`} onChange={(e) => setPrice(line.id, e.target.value)} /></td>
                <td className="num">{line.quotedCost === "" ? "-" : formatCurrency(num(line.siteQty) * num(line.quotedCost))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!readOnly && unpriced.length ? <div><button type="button" className="btn btn-ghost btn-sm" onClick={fill}>Fill empty prices from the proposal</button></div> : null}
      {tier ? (
        <>
          <div className="stats">
            <StatCard label="Proposal cost" value={formatCurrency(proposalCost(job))} />
            <StatCard label="Supplier cost" value={formatCurrency(supplierCost(job))} />
            <StatCard label="Variation" value={signedPct(pct)} hint={tier.label} />
          </div>
          <Alert tone={tier.tone}>{tier.key === "none" ? "No price variation, so no approval is needed. POs can be sent." : `${tier.label}: needs approval from ${tier.approvers.join(" + ")}.`}</Alert>
        </>
      ) : null}
      <Actions needs={unpriced.length ? [`a supplier price on ${unpriced.length} line${unpriced.length === 1 ? "" : "s"}`] : []}>
        <button type="button" className="btn btn-primary" disabled={!tier} onClick={submit}>{!tier ? "Check price variation" : tier.key === "none" ? "No variation, start sending POs" : "Yes, send for approval"}</button>
      </Actions>
    </>
  );
}
