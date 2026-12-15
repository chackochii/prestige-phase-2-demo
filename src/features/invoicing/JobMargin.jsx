// Base price, supplier-quoted and final margin for one job.

import Card from "@/components/Card";
import { marginsOf } from "@/helpers/money";
import { formatCurrency, formatPercent } from "@/utils/formatCurrency";

const ROWS = [
  ["base", "Base price margin", "Main quote against the base prices in the proposal BOQ"],
  ["quoted", "Quoted margin", "Main quote against the suppliers' quoted prices"],
  ["final", "Final margin", "Including variations, extras, external crew and complaint costs"],
];

export default function JobMargin({ job }) {
  const margins = marginsOf(job);
  return (
    <Card title="Margin" sub="All amounts ex GST.">
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Margin</th><th className="num">Revenue</th><th className="num">Cost</th><th className="num">Profit</th><th className="num">Margin</th></tr></thead>
          <tbody>
            {ROWS.map(([key, label, hint]) => {
              const margin = margins[key];
              return (
                <tr key={key}>
                  <td><div className="row-title">{label}</div><div className="row-meta">{hint}</div></td>
                  {margin ? (
                    <><td className="num">{formatCurrency(margin.revenue)}</td><td className="num">{formatCurrency(margin.cost)}</td><td className="num">{formatCurrency(margin.profit)}</td><td className="num"><strong>{formatPercent(margin.pct)}</strong></td></>
                  ) : (
                    <td colSpan={4} className="num row-meta">Needs every supplier price</td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
