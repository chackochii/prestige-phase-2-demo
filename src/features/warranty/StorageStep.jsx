import { FolderOpen } from "lucide-react";
import Alert from "@/components/Alert";
import { FileRow } from "@/components/FilePicker";
import Actions from "@/features/jobs/Actions";
import { STEPS } from "@/constants/stages";
import { jobFiles } from "@/helpers/flow";
import { useStep } from "@/hooks/useStep";
import { midSentence } from "@/utils/text";

const FILED = ["CCEW document", "Warranty documents", "Registration confirmation"];

export default function StorageStep() {
  const { job, data, save, complete } = useStep();
  const stored = data.stored ?? [];
  const folder = `${job.number} ${job.customer} / Warranty`;
  const warrantySteps = STEPS.warranty.map((step) => step.label);
  const files = jobFiles(job).filter((file) => warrantySteps.includes(file.from));
  const missing = FILED.filter((name) => !stored.includes(name));
  const toggle = (name) => save({ stored: stored.includes(name) ? stored.filter((entry) => entry !== name) : [...stored, name] });
  return (
    <>
      <Alert tone="info"><span style={{ display: "flex", gap: 8, alignItems: "center" }}><FolderOpen size={16} /> {folder}</span></Alert>
      {files.length ? <div>{files.map((file) => <FileRow key={file.id} file={file} />)}</div> : null}
      <div className="choice-grid">
        {FILED.map((name) => <label className="choice" key={name}><input type="checkbox" checked={stored.includes(name)} onChange={() => toggle(name)} /><span>{name} stored</span></label>)}
      </div>
      <Actions needs={missing.map((name) => midSentence(name))}>
        <button type="button" className="btn btn-primary" disabled={missing.length > 0} onClick={() => complete({ stored }, { log: `Warranty documents stored in ${folder}` })}>All documents stored</button>
      </Actions>
    </>
  );
}
