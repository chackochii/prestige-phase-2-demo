// One job: where it is across the stages, the work of the open stage,
// and its documents, margin and history.

import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Archive, Check, CircleDollarSign, Clock, FileStack, FolderOpen, MapPin } from "lucide-react";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import Tabs from "@/components/Tabs";
import { FileRow } from "@/components/FilePicker";
import { FINISHED, STAGES, stageById, stageByKey } from "@/constants/stages";
import { suburbByName } from "@/constants/reference";
import DlpStage from "@/features/dlp/DlpStage";
import JobMargin from "@/features/invoicing/JobMargin";
import HistoryTab from "@/features/jobs/HistoryTab";
import StageSteps from "@/features/jobs/StageSteps";
import { formatDay } from "@/helpers/dates";
import { canOpenStage, dlpPeriod, jobFiles, jobStatus } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";
import { formatCurrency } from "@/utils/formatCurrency";

function StageStepper({ job, viewing, onSelect }) {
  return (
    <div className="stepper" aria-label="Job stages">
      {STAGES.map((stage) => {
        const done = stage.id < job.stage;
        const canOpen = canOpenStage(job, stage);
        const classes = ["step", done ? "done" : "", stage.id === job.stage ? "current" : "", viewing.id === stage.id ? "viewing" : "", canOpen ? "clickable" : ""];
        return (
          <button key={stage.key} type="button" className={classes.filter(Boolean).join(" ")} disabled={!canOpen} aria-current={viewing.id === stage.id ? "step" : undefined} onClick={() => onSelect(stage.key)}>
            <div className="step-dot">{done ? <Check size={13} strokeWidth={3} /> : stage.id}</div>
            <div className="step-label">{stage.short}</div>
          </button>
        );
      })}
      <div className={`step ${job.stage >= FINISHED ? "current" : ""}`.trim()}>
        <div className="step-dot"><Archive size={12} /></div>
        <div className="step-label">Closed</div>
      </div>
    </div>
  );
}

export default function JobPage() {
  const { id } = useParams();
  const { jobs, setStep } = useJobs();
  const [tab, setTab] = useState("work");
  const [params, setParams] = useSearchParams();
  const job = jobs.find((entry) => entry.id === id);

  if (!job) {
    return (
      <div className="card card-pad">
        <EmptyState title="Job not found" body="Refreshing the page resets the demo, so jobs you created are gone." action={<Link to="/" className="btn btn-primary">Back to Jobs Board</Link>} />
      </div>
    );
  }

  const finished = job.stage >= FINISHED;
  // ?stage= looks at another stage than the one the job is in.
  const asked = stageByKey(params.get("stage"));
  const viewing = asked && canOpenStage(job, asked) ? asked : (stageById(job.stage) ?? STAGES.at(-1));
  const backToCurrent = () => setParams({});
  const status = jobStatus(job);
  const files = jobFiles(job);
  const address = `${job.street}, ${job.suburb} NSW ${suburbByName(job.suburb)?.postcode ?? ""}`.trim();
  const cleanup = job.steps.construction.cleanup?.delayed;

  return (
    <>
      <Link to="/" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>Jobs Board</Link>
      <div className="opp-hero">
        <div>
          <div className="kicker">{job.number}</div>
          <h1>{job.customer}</h1>
          <div className="meta-row">
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer" style={{ display: "inline-flex", gap: 5, alignItems: "center", textDecoration: "underline" }}><MapPin size={15} /> {address}</a>
            <span>{job.phone}</span>
            <span>{job.system}</span>
            <span>{formatCurrency(job.quote)} ex GST</span>
            <span>Sales: {job.salesRep}</span>
            {status.blocked ? <Badge tone="danger">Blocked</Badge> : finished ? <Badge tone="success">Closed</Badge> : null}
          </div>
        </div>
      </div>

      <StageStepper job={job} viewing={viewing} onSelect={(key) => { setParams({ stage: key }); setTab("work"); }} />

      {finished ? <Alert tone="success">This job is closed. Its DLP ended on {formatDay(dlpPeriod(job).endDay)}.</Alert> : null}
      {cleanup && !cleanup.resolvedAt ? (
        <Alert tone="warning" className="notice-bar">
          <div><strong>Site clean-up is outstanding, due {formatDay(cleanup.dueDay)}.</strong>Work completion and invoicing were accepted with a delay. {cleanup.reason}</div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep(job, "construction", "cleanup", { delayed: { ...cleanup, resolvedAt: new Date().toISOString() } }, { log: "Outstanding site clean-up done", toast: "Clean-up marked as done" })}>Mark clean-up done</button>
        </Alert>
      ) : null}

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { key: "work", label: "Stage Tasks", icon: <FileStack size={14} /> },
          { key: "documents", label: "Documents", icon: <FolderOpen size={14} />, count: files.length },
          { key: "margin", label: "Margin", icon: <CircleDollarSign size={14} /> },
          { key: "history", label: "History", icon: <Clock size={14} />, count: job.history.length },
        ]}
      />

      {tab === "work" ? (
        <>
          {!finished && viewing.id !== job.stage ? (
            <Alert tone="info" className="notice-bar">
              <div>Viewing {viewing.label}. The job is now in {stageById(job.stage).label}.</div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={backToCurrent}>Back to current stage</button>
            </Alert>
          ) : null}
          {viewing.key === "dlp" ? (
            <DlpStage key={job.id} job={job} stage={viewing} onAdvanced={backToCurrent} />
          ) : (
            <StageSteps key={`${job.id}-${viewing.key}`} job={job} stage={viewing} onAdvanced={backToCurrent} />
          )}
        </>
      ) : tab === "documents" ? (
        <div className="card card-pad">
          {files.length ? files.map((file) => <FileRow key={file.id} file={file} />) : <EmptyState title="No documents yet" body="Pictures and documents attached in any step are listed here." />}
        </div>
      ) : tab === "margin" ? (
        <JobMargin job={job} />
      ) : (
        <HistoryTab job={job} />
      )}
    </>
  );
}
