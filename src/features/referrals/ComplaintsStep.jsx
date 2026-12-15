// Nobody asks a client for a referral while a complaint is open.

import { useState } from "react";
import { Link } from "react-router-dom";
import ComplaintModal from "@/features/dlp/ComplaintModal";
import Actions from "@/features/jobs/Actions";
import { openComplaints } from "@/helpers/flow";
import { useStep } from "@/hooks/useStep";
import { formatDay } from "@/helpers/dates";

export default function ComplaintsStep() {
  const { job, readOnly, complete } = useStep();
  const [adding, setAdding] = useState(false);
  const open = readOnly ? [] : openComplaints(job);
  return (
    <>
      {open.length ? (
        <div>
          {open.map((complaint) => (
            <div className="list-row" key={complaint.id} style={{ alignItems: "center" }}>
              <div><div className="row-title">{complaint.issue}</div><div className="row-meta">{complaint.number}, received {formatDay(complaint.day)}. Now at {complaint.current.label}</div></div>
              <Link to={`?stage=dlp&complaint=${complaint.id}`} className="btn btn-ghost btn-sm">Open complaint</Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="row-meta" style={{ margin: 0 }}>{readOnly ? "No complaint was open when this was answered." : "No open complaints are registered on this job."}</p>
      )}
      <p className="step-question" style={{ margin: 0 }}>Are there any outstanding complaints?</p>
      <Actions needs={open.map((complaint) => `${complaint.number} resolved`)}>
        <button type="button" className="btn btn-primary" disabled={open.length > 0} onClick={() => complete({}, { log: "No outstanding complaints" })}>No, none outstanding</button>
        <button type="button" className="btn btn-no" onClick={() => setAdding(true)}>Yes, register a complaint</button>
      </Actions>
      {adding ? <ComplaintModal job={job} onClose={() => setAdding(false)} /> : null}
    </>
  );
}
