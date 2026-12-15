// DLP / O&M on one job: how long the defects liability period has left, its
// complaints, and the one being worked on. The job is closed from here.

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Archive, MessageSquareWarning } from "lucide-react";
import Alert from "@/components/Alert";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import Field from "@/components/Field";
import { FINISHED } from "@/constants/stages";
import ComplaintModal from "@/features/dlp/ComplaintModal";
import ComplaintsTable from "@/features/dlp/ComplaintsTable";
import { Progress } from "@/features/jobs/JobsTable";
import StepFlow from "@/features/jobs/StepFlow";
import { formatDay } from "@/helpers/dates";
import { complaintsOf, dlpPeriod } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";
import { plural } from "@/utils/text";

function PeriodCard({ job, period, readOnly }) {
  const { updateJob } = useJobs();
  const [day, setDay] = useState(null);
  const editing = day !== null;
  const save = () => {
    updateJob(job, (entry) => ({ ...entry, dlpEndDay: day }), { log: `DLP end date changed from ${formatDay(period.endDay)} to ${formatDay(day)}`, toast: "DLP end date changed" });
    setDay(null);
  };
  return (
    <Card
      title="Defects liability period"
      sub={`${formatDay(period.startDay)} to ${formatDay(period.endDay)}, ${period.daysLeft ? `${plural(period.daysLeft, "day")} left` : "ended"}.${readOnly ? "" : " The job is closed once it ends with no complaint open."}`}
      actions={readOnly || editing ? null : <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDay(period.endDay)}>Change end date</button>}
    >
      <Progress value={period.progress} />
      {editing ? (
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap", marginTop: 16 }}>
          <Field label="DLP ends on" hint={`${formatDay(period.startDay)} or later`} htmlFor="dlp-end"><input id="dlp-end" type="date" min={period.startDay} value={day} onChange={(e) => setDay(e.target.value)} /></Field>
          <button type="button" className="btn btn-primary" disabled={!day || day < period.startDay || day === period.endDay} onClick={save}>Save date</button>
          <button type="button" className="btn btn-ghost" onClick={() => setDay(null)}>Cancel</button>
        </div>
      ) : null}
    </Card>
  );
}

export default function DlpStage({ job, stage, onAdvanced }) {
  const { advanceStage } = useJobs();
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const closed = job.stage >= FINISHED;
  const period = dlpPeriod(job);
  const complaints = complaintsOf(job);
  const open = complaints.filter((complaint) => complaint.open);
  const shown = complaints.find((complaint) => complaint.id === params.get("complaint")) ?? open[0] ?? complaints.at(-1);
  const show = (id) => setParams({ stage: stage.key, complaint: id });
  const close = () => {
    advanceStage(job);
    onAdvanced();
    window.scrollTo(0, 0);
  };

  return (
    <>
      {job.stage === stage.id && !period.daysLeft && !open.length ? (
        <Alert tone="success" className="notice-bar">
          <div><strong>The DLP has ended and no complaint is open.</strong>The job can be closed.</div>
          <button type="button" className="btn btn-primary" onClick={close}><Archive size={16} /> Close job</button>
        </Alert>
      ) : null}
      <PeriodCard job={job} period={period} readOnly={closed} />
      <Card
        title="Complaints"
        sub="Each one is followed until it is resolved and its cost is recorded."
        style={{ margin: "20px 0" }}
        actions={closed ? null : <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><MessageSquareWarning size={16} /> Register complaint</button>}
      >
        {complaints.length ? (
          <ComplaintsTable rows={complaints} openId={shown.id} onOpen={(complaint) => show(complaint.id)} />
        ) : (
          <EmptyState title="No complaints" body={closed ? "The client made no complaints during the DLP." : "Register one when the client gets in touch."} />
        )}
      </Card>
      {shown ? <StepFlow key={shown.scope} job={job} scope={shown.scope} label={shown.number} canEdit={!closed} /> : null}
      {adding ? <ComplaintModal job={job} onClose={() => setAdding(false)} onAdded={show} /> : null}
    </>
  );
}
