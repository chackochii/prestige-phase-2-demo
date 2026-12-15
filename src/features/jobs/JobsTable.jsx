import { useNavigate } from "react-router-dom";
import Badge from "@/components/Badge";
import { FINISHED, stageById } from "@/constants/stages";
import { daysSince } from "@/helpers/dates";
import { jobStatus } from "@/helpers/flow";
import { formatCurrency } from "@/utils/formatCurrency";

export function Progress({ value }) {
  return (
    <div className="table-progress">
      <div className="tp-track"><i style={{ width: `${value}%` }} /></div>
      <span className="tp-val">{value}%</span>
    </div>
  );
}

export default function JobsTable({ jobs, showStage = false }) {
  const navigate = useNavigate();
  return (
    <div className="table-wrap">
      <table className="table clickable stack">
        <thead>
          <tr>
            <th>Job</th>
            <th>System</th>
            {showStage ? <th>Stage</th> : null}
            <th>Current step</th>
            <th>Progress</th>
            <th>In stage</th>
            <th className="num">Quote ex GST</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const status = jobStatus(job);
            const days = daysSince(job.enteredAt);
            const open = () => navigate(`/jobs/${job.id}`);
            return (
              <tr key={job.id} onClick={open} onKeyDown={(e) => e.key === "Enter" && open()} tabIndex={0}>
                <td data-label="Job">
                  <div className="row-title">{job.customer}</div>
                  <div className="row-meta">{job.number} · {job.suburb}</div>
                </td>
                <td data-label="System">{job.system}</td>
                {showStage ? <td data-label="Stage">{stageById(job.stage)?.short ?? "Closed"}</td> : null}
                <td data-label="Current step"><Badge tone={status.tone} title={status.reason}>{status.blocked ? `Blocked: ${status.label}` : status.label}</Badge></td>
                <td data-label="Progress"><Progress value={status.progress} /></td>
                <td data-label="In stage">{job.stage >= FINISHED ? "-" : `${days} day${days === 1 ? "" : "s"}`}</td>
                <td data-label="Quote ex GST" className="num">{formatCurrency(job.quote)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
