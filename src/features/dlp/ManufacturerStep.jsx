import { Send } from "lucide-react";
import Field from "@/components/Field";
import Actions from "@/features/jobs/Actions";
import { useStep } from "@/hooks/useStep";

export default function ManufacturerStep() {
  const { job, answers, data, save, complete } = useStep();
  const { name = "", email = "" } = data;
  const ready = name.trim() && /^\S+@\S+\.\S+$/.test(email.trim());
  const send = () =>
    complete({ name: name.trim(), email: email.trim() }, {
      log: `Emailed ${name.trim()} (${email.trim()}), CC ${answers.intake.email}`,
      notify: { to: [name.trim(), "Customer (CC)"], priority: "normal", text: `${job.number}: ${answers.nature.finding}` },
    });
  return (
    <>
      <div className="form-grid">
        <Field label="Manufacturer" required htmlFor="manufacturer-name"><input id="manufacturer-name" value={name} onChange={(e) => save({ name: e.target.value })} /></Field>
        <Field label="Manufacturer's email" required htmlFor="manufacturer-email"><input id="manufacturer-email" type="email" value={email} onChange={(e) => save({ email: e.target.value })} /></Field>
      </div>
      <div className="message-preview">
        <div className="row-meta">To: {email.trim() || "the manufacturer"} · CC: {answers.intake.email}</div>
        Hello{name.trim() ? ` ${name.trim()}` : ""}, our client {job.customer} has a problem with the {job.system} we installed at {job.street}, {job.suburb}. {answers.nature.finding.replace(/\.?$/, ".")} Warranty registration {job.steps.warranty.registration.number}. Please advise on a repair or replacement. Sydpro Electrical
      </div>
      <Actions needs={[!ready && "the manufacturer's name and email"]}>
        <button type="button" className="btn btn-primary" disabled={!ready} onClick={send}><Send size={15} /> Send email, client in CC</button>
      </Actions>
    </>
  );
}
