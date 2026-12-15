// Every referral so far, under the client who made it.

import { Link } from "react-router-dom";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import { formatDay } from "@/helpers/dates";

export default function LeadsTable({ jobs }) {
  const rows = jobs.flatMap((job) => {
    const { feedback, referrals } = job.steps.referrals;
    return referrals?.done ? referrals.leads.map((lead) => ({ job, lead, rating: feedback.rating, at: referrals.doneAt })) : [];
  });
  return (
    <Card title="Referral leads" sub="Tagged under the client who referred them." style={{ marginTop: 20 }}>
      {rows.length ? (
        <div className="table-wrap">
          <table className="table stack">
            <thead><tr><th>Lead</th><th>Interested in</th><th>Referred by</th><th>Client's rating</th><th>Recorded</th></tr></thead>
            <tbody>
              {rows.map(({ job, lead, rating, at }) => (
                <tr key={lead.id}>
                  <td data-label="Lead"><div className="row-title">{lead.name}</div><div className="row-meta">{lead.phone}</div></td>
                  <td data-label="Interested in">{lead.interest || "-"}</td>
                  <td data-label="Referred by"><Link to={`/jobs/${job.id}`} className="row-title">{job.customer}</Link><div className="row-meta">{job.number}</div></td>
                  <td data-label="Client's rating">{rating} out of 5</td>
                  <td data-label="Recorded">{formatDay(at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No referrals yet" body="Referrals recorded on a job are listed here." />}
    </Card>
  );
}
