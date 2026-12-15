import { CircleCheck, Play } from "lucide-react";
import Alert from "@/components/Alert";
import Actions from "@/features/jobs/Actions";
import { formatTime } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";

export default function InstallStep() {
  const { data, readOnly, save, complete } = useStep();
  return (
    <>
      {data.startedAt ? (
        <div className="list-stack">
          <div className="list-row"><span className="row-meta">Started</span><span className="row-title">{formatTime(data.startedAt)}</span></div>
          <div className="list-row"><span className="row-meta">Completed</span><span className="row-title">{readOnly && data.completedAt ? formatTime(data.completedAt) : "In progress"}</span></div>
        </div>
      ) : (
        <Alert tone="info">The SWMS is signed, so work can start.</Alert>
      )}
      <Actions>
        {data.startedAt ? (
          <button type="button" className="btn btn-primary" onClick={() => complete({ completedAt: new Date().toISOString() }, { log: "Installation work completed" })}><CircleCheck size={15} /> Complete installation</button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => save({ startedAt: new Date().toISOString() }, { log: "Installation work started", toast: "Installation started" })}><Play size={15} /> Start installation</button>
        )}
      </Actions>
    </>
  );
}
