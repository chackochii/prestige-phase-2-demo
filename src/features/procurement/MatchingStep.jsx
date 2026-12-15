// Proposal BOQ against the BOQ the site needs. The quantities settle the
// answer, so only the true one can be recorded. Either way the prices are
// checked next; a No prices the job on the site quantities.

import Alert from "@/components/Alert";
import Badge from "@/components/Badge";
import Actions from "@/features/jobs/Actions";
import { mismatchedLines, num } from "@/helpers/money";
import { useStep } from "@/hooks/useStep";

export default function MatchingStep() {
  const { job, complete } = useStep();
  const differs = mismatchedLines(job);
  const matches = differs.length === 0;
  const summary = differs.map((line) => `${line.item} ${line.proposalQty} to ${line.siteQty} ${line.unit}`).join(", ");

  return (
    <>
      {matches ? (
        <Alert tone="success">Every site quantity matches the proposal.</Alert>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Item</th><th className="num">Proposal</th><th className="num">Site needs</th><th className="num">Difference</th></tr></thead>
            <tbody>
              {differs.map((line) => {
                const diff = num(line.siteQty) - num(line.proposalQty);
                return (
                  <tr key={line.id}>
                    <td className="row-title">{line.item}</td>
                    <td className="num">{line.proposalQty} {line.unit}</td>
                    <td className="num">{line.siteQty} {line.unit}</td>
                    <td className="num"><Badge tone={diff > 0 ? "warning" : "info"}>{diff > 0 ? "+" : ""}{Number(diff.toFixed(2))}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div>
        <p className="step-question">Do the proposal BOQ and the actual site BOQ match?</p>
        <p className="row-meta" style={{ margin: 0 }}>
          {matches ? "Yes lets the procurement team start getting quotes." : `${differs.length} line${differs.length === 1 ? " differs" : "s differ"}, so the answer is No. Quotes will use the site quantities. If a quantity is wrong, reopen the BOQ / BOS check.`}
        </p>
      </div>
      <Actions>
        <button type="button" className="btn btn-primary" disabled={!matches} onClick={() => complete({ answer: "yes" }, { log: "BOQ matches the site. Procurement team can start getting quotes" })}>Yes, start getting quotes</button>
        <button type="button" className="btn btn-no" disabled={matches} onClick={() => complete({ answer: "no" }, { log: `BOQ does not match the site: ${summary}. Checking the price variation` })}>No, check price variation</button>
      </Actions>
    </>
  );
}
