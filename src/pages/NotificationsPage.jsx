// Every notification the flow has sent. They are recorded here only: the demo
// does not send a real SMS or email.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { formatTime } from "@/helpers/dates";
import { useJobs } from "@/hooks/useJobs";

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "high", label: "High priority", test: (notice) => notice.priority === "high" },
  { key: "unread", label: "Unread", test: (notice) => !notice.read },
];

export default function NotificationsPage() {
  const { notices, readNotice, readAllNotices } = useJobs();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const shown = notices.filter(FILTERS.find((entry) => entry.key === filter).test);

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Who was told what, and for which job. Nothing is really sent from this demo."
        actions={<button type="button" className="btn btn-ghost" onClick={readAllNotices} disabled={notices.every((notice) => notice.read)}>Mark all as read</button>}
      />
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Filter">
          {FILTERS.map((entry) => (
            <button key={entry.key} type="button" className={filter === entry.key ? "active" : ""} aria-pressed={filter === entry.key} onClick={() => setFilter(entry.key)}>{entry.label}</button>
          ))}
        </div>
      </div>
      <div className="card card-pad">
        {shown.length ? (
          shown.map((notice) => (
            <button
              key={notice.id}
              type="button"
              className={`list-row notice ${notice.read ? "" : "unread"}`.trim()}
              onClick={() => {
                readNotice(notice.id);
                navigate(`/jobs/${notice.jobId}`);
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div className="row-title">{notice.read ? null : <span className="notice-dot" />}{notice.text}</div>
                <div className="row-meta">{notice.jobNumber} · {notice.customer} · To {notice.to.join(" + ")} · {formatTime(notice.at)}</div>
              </div>
              {notice.priority === "high" ? <span><Badge tone="danger">High priority</Badge></span> : null}
            </button>
          ))
        ) : (
          <EmptyState title="No notifications" body="Notifications appear here when a step is answered No or an approval is needed." />
        )}
      </div>
    </>
  );
}
