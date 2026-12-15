// Who has to approve something, and where each approval stands. Used for a
// price variation and for an external crew's extra cost.

import { useState } from "react";
import { Check, X } from "lucide-react";
import Badge from "@/components/Badge";
import { formatTime } from "@/helpers/dates";

const STATUS = { approved: ["success", "Approved"], declined: ["danger", "Declined"] };

export default function ApprovalList({ approvers, decisions = {}, onDecide, readOnly }) {
  const [notes, setNotes] = useState({});
  return (
    <div className="list-stack">
      {approvers.map((role) => {
        const decision = decisions[role];
        const [tone, label] = STATUS[decision?.status] ?? ["warning", "Pending"];
        const decide = (status) => onDecide(role, { status, note: (notes[role] ?? "").trim() });
        return (
          <div className="attempt" key={role} style={{ margin: 0 }}>
            <div className="attempt-head" style={{ marginBottom: 0, justifyContent: "space-between" }}>
              <div>
                <div className="row-title">{role}</div>
                {decision ? (
                  <div className="row-meta">
                    {label} by {decision.by}, {formatTime(decision.at)}
                    {decision.note ? ` - ${decision.note}` : ""}
                  </div>
                ) : null}
              </div>
              <Badge tone={tone}>{label}</Badge>
            </div>
            {!readOnly && decision?.status !== "approved" ? (
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <div className="field" style={{ flex: "1 1 200px" }}>
                  <input value={notes[role] ?? ""} onChange={(e) => setNotes({ ...notes, [role]: e.target.value })} placeholder="Note (optional)" aria-label={`Note from ${role}`} />
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => decide("approved")}>
                  <Check size={14} /> Approve
                </button>
                <button type="button" className="btn btn-no btn-sm" onClick={() => decide("declined")}>
                  <X size={14} /> Decline
                </button>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
