// The jobs sitting at one stage. Invoicing also shows the margin across jobs,
// Referrals the leads and DLP / O&M every complaint.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HardHat, MessageSquareHeart, Plus, ShieldCheck, ShoppingCart, Wallet, Wrench } from "lucide-react";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { STEPS } from "@/constants/stages";
import ComplaintsTable from "@/features/dlp/ComplaintsTable";
import MarginTable from "@/features/invoicing/MarginTable";
import JobsTable from "@/features/jobs/JobsTable";
import NewJobModal from "@/features/jobs/NewJobModal";
import LeadsTable from "@/features/referrals/LeadsTable";
import { complaintsOf, jobStatus, stepsFor } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";

const ICONS = { procurement: ShoppingCart, construction: HardHat, invoicing: Wallet, warranty: ShieldCheck, referrals: MessageSquareHeart, dlp: Wrench };

// Steps worth counting at each stage: jobs whose current step is one of these.
const COUNTS = {
  procurement: [["BOQ and pricing", ["boq", "matching", "variation"]], ["Waiting for approval", ["approvals"]], ["Ordering", ["orders", "greenDeal"]]],
  construction: [["Scheduling", ["crew", "customer", "lock"]], ["Pre-start and install", ["handover", "boqSignoff", "tools", "swms", "install"]], ["Checks after install", ["extras", "labelling", "commissioning", "greenDealPhotos", "cleanup"]]],
  invoicing: [["Preparing invoice", ["completion", "variationOrders", "payment", "stc", "invoice"]], ["Waiting for payment", ["received"]], ["CCEW to apply", ["ccew"]]],
  warranty: [["Documents to share", ["ccewShared", "documents"]], ["Waiting on registration", ["registration"]], ["To be filed", ["storage"]]],
  referrals: [["Checks before contact", ["operational", "warrantyDone", "paid", "complaints"]], ["Waiting for feedback", ["feedback"]], ["Referrals to record", ["referrals"]]],
};

export default function StagePage({ stage }) {
  const { jobs } = useJobs();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const here = jobs.filter((job) => job.stage === stage.id);
  const Icon = ICONS[stage.key];
  const stepOf = (job) => stepsFor(job, stage.key).find((step) => !step.done && !step.skipped)?.key;
  // Newest first. Includes complaints on jobs still at Referrals.
  const complaints = stage.key === "dlp" ? jobs.flatMap(complaintsOf).sort((a, b) => b.open - a.open || b.day.localeCompare(a.day)) : [];
  const open = complaints.filter((complaint) => complaint.open);
  const counts = stage.key === "dlp"
    ? [["Open complaints", open.length], ["With the manufacturer", open.filter(({ resolver }) => resolver?.done && !resolver.internal).length], ["Escalated", open.filter(({ block }) => block).length]]
    : COUNTS[stage.key].map(([label, keys]) => [label, here.filter((job) => keys.includes(stepOf(job))).length]);
  const blocked = here.filter((job) => jobStatus(job).blocked).length;

  return (
    <>
      <PageHeader
        title={stage.label}
        description={stage.description}
        actions={stage.key === "procurement" ? <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} /> New job</button> : null}
      />
      <div className="stats">
        <StatCard label="Jobs in this stage" value={here.length} hint={blocked ? `${blocked} blocked` : "None blocked"} hintTone={blocked ? "danger" : undefined} icon={<Icon size={14} />} />
        {counts.map(([label, value]) => <StatCard key={label} label={label} value={value} />)}
      </div>
      <Card title="Jobs" icon={<Icon size={16} />} sub={stage.key === "dlp" ? "Progress is how much of the DLP has passed. Open a job to register a complaint." : `${STEPS[stage.key].length} steps in this stage. Open a job to work on it.`}>
        {here.length ? <JobsTable jobs={here} /> : <EmptyState icon={<Icon size={26} strokeWidth={1.5} />} title="No jobs at this stage" body="Jobs appear here when the stage before is completed." />}
      </Card>
      {stage.key === "invoicing" ? <MarginTable jobs={jobs} /> : null}
      {stage.key === "referrals" ? <LeadsTable jobs={jobs} /> : null}
      {complaints.length ? (
        <Card title="Complaints" sub="Open complaints first, across every job." style={{ marginTop: 20 }}>
          <ComplaintsTable rows={complaints} showCustomer onOpen={({ job, id }) => navigate(`/jobs/${job.id}?stage=dlp&complaint=${id}`)} />
        </Card>
      ) : null}
      {creating ? <NewJobModal onClose={() => setCreating(false)} /> : null}
    </>
  );
}
