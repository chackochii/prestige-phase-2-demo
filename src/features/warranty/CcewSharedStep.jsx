import FilePicker from "@/components/FilePicker";
import { CHANNELS } from "@/constants/reference";
import Actions from "@/features/jobs/Actions";
import { useStep } from "@/hooks/useStep";

export default function CcewSharedStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const { files = [], channel = "Email" } = data;
  return (
    <>
      <FilePicker slots={["CCEW document"]} files={files} readOnly={readOnly} onChange={(next) => save({ files: next })} />
      <div>
        <p className="step-question">Shared with {job.customer} by</p>
        <div className="chips">{CHANNELS.map((name) => <button key={name} type="button" className="chip" aria-pressed={channel === name} onClick={() => save({ channel: name })}>{name}</button>)}</div>
      </div>
      <Actions needs={[!files.length && "the CCEW document"]}>
        <button type="button" className="btn btn-primary" disabled={!files.length} onClick={() => complete({ channel }, { log: `CCEW received and shared with the client by ${channel}` })}>Yes, received and shared</button>
      </Actions>
    </>
  );
}
