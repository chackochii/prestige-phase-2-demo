import FilePicker from "@/components/FilePicker";
import SectionHead from "@/components/SectionHead";
import { formatDay } from "@/helpers/dates";
import { useStep } from "@/hooks/useStep";

export default function IntakeStep() {
  const { job, data } = useStep();
  return (
    <>
      <div>
        <p className="step-question" style={{ marginBottom: 4 }}>{data.issue}</p>
        <p className="row-meta" style={{ margin: 0 }}>{data.method}, {formatDay(data.day)}</p>
      </div>
      <div>
        <SectionHead title={`Acknowledgement sent to ${data.email}`} />
        <p className="message-preview">Hi {job.customer.split(" ")[0]}, we have received your complaint about your {job.system}. We are identifying the cause and will contact you by the next business day. Sydpro Electrical</p>
      </div>
      {data.files.length ? <FilePicker slots={["Pictures of the problem"]} files={data.files} readOnly /> : null}
    </>
  );
}
