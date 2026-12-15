// Everything that happened on a job, newest first, in Sydney and India time.

import { useState } from "react";
import { BellRing, Check, MessageSquarePlus, StickyNote } from "lucide-react";
import Badge from "@/components/Badge";
import { stageById } from "@/constants/stages";
import { formatBothTimes } from "@/helpers/dates";
import { uid } from "@/helpers/uid";
import { useJobs } from "@/hooks/useJobs";

const ICONS = { step: <Check size={15} />, notice: <BellRing size={15} />, note: <StickyNote size={15} /> };

export default function HistoryTab({ job }) {
  const { updateJob, actor } = useJobs();
  const [note, setNote] = useState("");

  const add = (e) => {
    e.preventDefault();
    const entry = { id: uid("log"), at: new Date().toISOString(), by: actor, stage: job.stage, kind: "note", text: note.trim() };
    updateJob(job, (current) => ({ ...current, history: [...current.history, entry] }), { toast: "Note added" });
    setNote("");
  };

  return (
    <div className="card card-pad">
      <form onSubmit={add} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 16 }}>
        <div className="field" style={{ flex: 1 }}>
          <textarea rows={2} placeholder="Add to the job history…" aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={!note.trim()}><MessageSquarePlus size={14} /> Add</button>
      </form>
      {[...job.history].reverse().map((entry) => {
        const time = formatBothTimes(entry.at);
        return (
          <div key={entry.id} className="list-row">
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start", minWidth: 0 }}>
              <span className="card-icon">{ICONS[entry.kind]}</span>
              <div>
                <div className="row-title">{entry.text}</div>
                <div className="row-meta" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  {entry.by} · {stageById(entry.stage)?.short ?? "Closed"}
                  {entry.priority === "high" ? <Badge tone="danger">High priority</Badge> : null}
                </div>
              </div>
            </div>
            <div className="row-meta">{time.sydney}<br />{time.india}</div>
          </div>
        );
      })}
    </div>
  );
}
