// Every job, as a board with a column per stage or as a list.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BellRing, Briefcase, CircleDollarSign, Columns3, Plus, Rows3, TriangleAlert } from "lucide-react";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { FINISHED, STAGES } from "@/constants/stages";
import JobsTable, { Progress } from "@/features/jobs/JobsTable";
import NewJobModal from "@/features/jobs/NewJobModal";
import { daysSince } from "@/helpers/dates";
import { jobStatus } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";
import { formatCurrency } from "@/utils/formatCurrency";

const COLUMNS = [...STAGES, { id: FINISHED, key: "finished", short: "Closed" }];

function BoardCard({ job }) {
  const navigate = useNavigate();
  const status = jobStatus(job);
  const open = () => navigate(`/jobs/${job.id}`);
  return (
    <div className="kanban-card" role="button" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === "Enter" && open()}>
      <div className="kanban-card-top">
        <span className="row-title">{job.customer}</span>
        {status.blocked ? <Badge tone="danger" title={status.reason}>Blocked</Badge> : null}
      </div>
      <div className="kanban-card-company">{job.number} · {job.suburb}</div>
      <div className="kanban-card-value-row"><span className="kanban-card-value">{formatCurrency(job.quote)}</span></div>
      <Progress value={status.progress} />
      <div className="kanban-card-foot">
        <span className="row-meta">{status.label}</span>
        {job.stage < FINISHED ? <span className="row-meta">{daysSince(job.enteredAt)}d in stage</span> : null}
      </div>
    </div>
  );
}

export default function JobsBoardPage() {
  const { jobs, notices } = useJobs();
  const [view, setView] = useState("board");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const open = jobs.filter((job) => job.stage < FINISHED);
  const term = search.trim().toLowerCase();
  const shown = jobs.filter((job) => [job.customer, job.number, job.suburb, job.system].join(" ").toLowerCase().includes(term));
  const urgent = notices.filter((notice) => notice.priority === "high" && !notice.read).length;

  return (
    <>
      <PageHeader
        title="Jobs Board"
        description="From procurement to the end of the defects liability period."
        actions={<button type="button" className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} /> New job</button>}
      />
      <div className="stats">
        <StatCard label="Open jobs" value={open.length} icon={<Briefcase size={14} />} />
        <StatCard label="Blocked" value={open.filter((job) => jobStatus(job).blocked).length} icon={<TriangleAlert size={14} />} hint="Waiting on someone" />
        <StatCard label="High priority" value={urgent} icon={<BellRing size={14} />} hint="Unread notifications" />
        <StatCard label="Open value" value={formatCurrency(open.reduce((total, job) => total + job.quote, 0))} icon={<CircleDollarSign size={14} />} hint="Main quotes, ex GST" />
      </div>
      <div className="toolbar">
        <input className="search" type="search" placeholder="Search customer, job or suburb" aria-label="Search jobs" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="view-toggle" style={{ marginLeft: "auto" }} role="group" aria-label="View">
          <button type="button" className={`btn btn-sm${view === "board" ? " is-on" : ""}`} aria-pressed={view === "board"} onClick={() => setView("board")}><Columns3 size={14} /> Board</button>
          <button type="button" className={`btn btn-sm${view === "list" ? " is-on" : ""}`} aria-pressed={view === "list"} onClick={() => setView("list")}><Rows3 size={14} /> List</button>
        </div>
      </div>
      {!shown.length ? (
        <div className="card card-pad"><EmptyState title="Nothing matches" body="Try another search." /></div>
      ) : view === "list" ? (
        <div className="card card-pad"><JobsTable jobs={shown} showStage /></div>
      ) : (
        <div className="kanban">
          {COLUMNS.map((column) => {
            const cards = shown.filter((job) => job.stage === column.id);
            return (
              <div className="kanban-col" key={column.key}>
                <div className="kanban-col-head">
                  <h3>{column.short}</h3>
                  <span className="kanban-col-value">{formatCurrency(cards.reduce((total, job) => total + job.quote, 0))}</span>
                </div>
                <div className="kanban-col-sub">{cards.length} job{cards.length === 1 ? "" : "s"}</div>
                <div className="kanban-cards">{cards.length ? cards.map((job) => <BoardCard key={job.id} job={job} />) : <div className="kanban-empty">No jobs here</div>}</div>
              </div>
            );
          })}
        </div>
      )}
      {creating ? <NewJobModal onClose={() => setCreating(false)} /> : null}
    </>
  );
}
