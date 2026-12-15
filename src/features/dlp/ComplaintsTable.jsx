import Badge from "@/components/Badge";
import { NATURES } from "@/constants/reference";
import { daysSince, formatDay } from "@/helpers/dates";
import { formatCurrency } from "@/utils/formatCurrency";
import { plural } from "@/utils/text";

/** `rows` are complaints from helpers/flow. `onOpen(complaint)` runs on click; `openId` marks the one shown. */
export default function ComplaintsTable({ rows, onOpen, openId, showCustomer = false }) {
  return (
    <div className="table-wrap">
      <table className="table clickable stack complaints">
        <thead><tr><th>Complaint</th><th>Issue</th><th>Nature</th><th>Received</th><th>Now</th></tr></thead>
        <tbody>
          {rows.map((complaint) => {
            const { job, nature, cost } = complaint;
            return (
              <tr key={complaint.number} className={complaint.id === openId ? "is-open" : ""} tabIndex={0} onClick={() => onOpen(complaint)} onKeyDown={(e) => e.key === "Enter" && onOpen(complaint)}>
                <td data-label="Complaint"><div className="row-title">{showCustomer ? job.customer : complaint.id}</div><div className="row-meta nowrap">{complaint.number}</div></td>
                <td data-label="Issue">{complaint.issue}</td>
                <td data-label="Nature">{nature?.done ? NATURES[nature.type].label : "-"}</td>
                <td data-label="Received" className="nowrap">{formatDay(complaint.day)}{complaint.open ? <div className="row-meta">{plural(daysSince(complaint.day), "day")} ago</div> : null}</td>
                <td data-label="Now">
                  {complaint.open ? (
                    <Badge tone={complaint.block ? "danger" : "warning"} title={complaint.block?.text}>{complaint.block ? `Escalated: ${complaint.current.label}` : complaint.current.label}</Badge>
                  ) : (
                    <Badge tone="success">Closed, {formatCurrency(cost.total)}</Badge>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
