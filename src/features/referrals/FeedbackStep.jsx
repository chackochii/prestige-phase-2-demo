// The salesperson and the sales manager are told to contact the client, then
// what the client said is recorded here.

import { Phone, Send } from "lucide-react";
import Alert from "@/components/Alert";
import Field from "@/components/Field";
import Actions from "@/features/jobs/Actions";
import { formatTime } from "@/helpers/dates";
import { openComplaints } from "@/helpers/flow";
import { useStep } from "@/hooks/useStep";

const RATINGS = [1, 2, 3, 4, 5];

export default function FeedbackStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const { notifiedAt, rating, comment = "" } = data;
  const sales = [job.salesRep, "Sales manager"];
  // A complaint can still come in after the check before this one.
  const open = readOnly ? [] : openComplaints(job);

  const notify = () =>
    save({ notifiedAt: new Date().toISOString() }, { notify: { to: sales, priority: "normal", text: `Contact ${job.customer} on ${job.phone} for feedback and referrals.` } });

  if (!notifiedAt) {
    return (
      <>
        <p className="message-preview">{sales.join(" and ")}: please contact {job.customer} on {job.phone} for feedback on the {job.system}, and ask who else might be interested.</p>
        <Actions needs={open.map((complaint) => `${complaint.number} resolved`)}>
          <button type="button" className="btn btn-primary" disabled={open.length > 0} onClick={notify}><Send size={15} /> Notify {sales.join(" + ")}</button>
        </Actions>
      </>
    );
  }
  return (
    <>
      <Alert tone="info" className="notice-bar">
        <div><strong>{sales.join(" and ")} notified {formatTime(notifiedAt)}.</strong>{[job.customer, job.phone, job.email].filter(Boolean).join(" · ")}</div>
        <a className="btn btn-ghost btn-sm" href={`tel:${job.phone.replace(/\s/g, "")}`}><Phone size={14} /> Call</a>
      </Alert>
      <div>
        <p className="step-question">How does the client rate the job out of 5?</p>
        <div className="chips">{RATINGS.map((value) => <button key={value} type="button" className="chip" aria-pressed={rating === value} onClick={() => save({ rating: value })}>{value}</button>)}</div>
      </div>
      <Field label="What the client said" required htmlFor="feedback-comment"><textarea id="feedback-comment" rows={3} value={comment} onChange={(e) => save({ comment: e.target.value })} /></Field>
      <Actions needs={[!rating && "a rating", !comment.trim() && "what the client said", ...open.map((complaint) => `${complaint.number} resolved`)]}>
        <button type="button" className="btn btn-primary" disabled={!rating || !comment.trim() || open.length > 0} onClick={() => complete({ comment: comment.trim() }, { log: `Client feedback, ${rating} out of 5: ${comment.trim()}` })}>Save feedback</button>
      </Actions>
    </>
  );
}
