// Registers a complaint. The client is sent an acknowledgement straight away.

import { useState } from "react";
import { Send } from "lucide-react";
import Field from "@/components/Field";
import FilePicker from "@/components/FilePicker";
import Modal from "@/components/Modal";
import { CONTACT_METHODS } from "@/constants/reference";
import { isoDay } from "@/helpers/dates";
import { useJobs } from "@/hooks/useJobs";

export default function ComplaintModal({ job, onClose, onAdded }) {
  const { addComplaint } = useJobs();
  const [form, setForm] = useState({ issue: "", method: CONTACT_METHODS[0], day: isoDay(), email: job.email ?? "", files: [] });
  const [errors, setErrors] = useState({});
  const change = (patch) => {
    setForm({ ...form, ...patch });
    setErrors(Object.fromEntries(Object.entries(errors).filter(([key]) => !(key in patch))));
  };

  const submit = (e) => {
    e.preventDefault();
    const found = {};
    if (!form.issue.trim()) found.issue = "Describe the complaint.";
    if (!form.day || form.day > isoDay()) found.day = "Enter a date up to today.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Enter the client's email address.";
    setErrors(found);
    if (Object.keys(found).length) return;
    const id = addComplaint(job, { ...form, issue: form.issue.trim(), email: form.email.trim() });
    onClose();
    onAdded?.(id);
  };

  return (
    <Modal title="Register a complaint" body={`${job.customer}, ${job.number}. The client gets an acknowledgement email immediately.`} className="wide" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="What is the complaint?" required error={errors.issue} className="span-2" htmlFor="complaint-issue"><textarea id="complaint-issue" rows={3} autoFocus value={form.issue} onChange={(e) => change({ issue: e.target.value })} /></Field>
          <Field label="Received by" htmlFor="complaint-method"><select id="complaint-method" value={form.method} onChange={(e) => change({ method: e.target.value })}>{CONTACT_METHODS.map((name) => <option key={name}>{name}</option>)}</select></Field>
          <Field label="Received on" required error={errors.day} htmlFor="complaint-day"><input id="complaint-day" type="date" max={isoDay()} value={form.day} onChange={(e) => change({ day: e.target.value })} /></Field>
          <Field label="Client's email" required error={errors.email} className="span-2" htmlFor="complaint-email"><input id="complaint-email" type="email" value={form.email} onChange={(e) => change({ email: e.target.value })} /></Field>
        </div>
        <div style={{ marginTop: 16 }}><FilePicker slots={["Pictures of the problem"]} files={form.files} onChange={(files) => change({ files })} /></div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary"><Send size={15} /> Register and acknowledge</button>
        </div>
      </form>
    </Modal>
  );
}
