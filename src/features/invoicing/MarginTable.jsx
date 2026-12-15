// The three margins for each job being invoiced or already invoiced, and overall.

import { Link } from "react-router-dom";
import Card from "@/components/Card";
import { marginsOf } from "@/helpers/money";
import { formatCurrency, formatPercent } from "@/utils/formatCurrency";

const KEYS = ["base", "quoted", "final"];

export default function MarginTable({ jobs }) {
  const rows = jobs.filter((job) => job.stage >= 7).map((job) => ({ job, margins: marginsOf(job) })).filter(({ margins }) => KEYS.every((key) => margins[key]));
  if (!rows.length) return null;
  const overall = (key) => {
    const sum = (field) => rows.reduce((total, { margins }) => total + margins[key][field], 0);
    return (sum("profit") / sum("revenue")) * 100;
  };
  return (
    <Card title="Margin by job" sub="Base price, quoted and final margin for jobs at invoicing or later, ex GST." style={{ marginTop: 20 }}>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Job</th><th className="num">Base price</th><th className="num">Quoted</th><th className="num">Final</th><th className="num">Final profit</th></tr></thead>
          <tbody>
            {rows.map(({ job, margins }) => (
              <tr key={job.id}>
                <td><Link to={`/jobs/${job.id}`} className="row-title">{job.customer}</Link><div className="row-meta">{job.number}</div></td>
                {KEYS.map((key) => <td key={key} className="num">{formatPercent(margins[key].pct)}</td>)}
                <td className="num">{formatCurrency(margins.final.profit)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td>Overall</td>{KEYS.map((key) => <td key={key} className="num">{formatPercent(overall(key))}</td>)}<td className="num">{formatCurrency(rows.reduce((total, { margins }) => total + margins.final.profit, 0))}</td></tr></tfoot>
        </table>
      </div>
    </Card>
  );
}
