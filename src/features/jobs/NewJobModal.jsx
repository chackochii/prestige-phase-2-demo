// Create a job. It starts at Procurement with the chosen template's BOQ, which
// can be changed line by line in the first step.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Field from "@/components/Field";
import Modal from "@/components/Modal";
import { SALES_REPS, SUBURBS, TEMPLATES } from "@/constants/reference";
import { uid } from "@/helpers/uid";
import { useJobs } from "@/hooks/useJobs";

const EMPTY = { customer: "", phone: "", email: "", street: "", suburb: "", template: "solar66", system: TEMPLATES[0].label, quote: TEMPLATES[0].quote, salesRep: SALES_REPS[0] };

function validate(form) {
  const errors = {};
  if (!form.customer.trim()) errors.customer = "Enter the customer's name.";
  if (form.phone.replace(/\D/g, "").length < 8) errors.phone = "Enter a phone number.";
  if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (!form.street.trim()) errors.street = "Enter the street address.";
  if (!form.suburb) errors.suburb = "Choose a suburb.";
  if (!form.system.trim()) errors.system = "Describe the system.";
  if (!(Number(form.quote) > 0)) errors.quote = "Enter the accepted quote value.";
  return errors;
}

export default function NewJobModal({ onClose }) {
  const { addJob } = useJobs();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  // An error clears as soon as its field is changed.
  const change = (patch) => {
    setForm({ ...form, ...patch });
    setErrors(Object.fromEntries(Object.entries(errors).filter(([key]) => !(key in patch))));
  };
  const input = (key, props = {}) => ({ id: `job-${key}`, value: form[key], onChange: (e) => change({ [key]: e.target.value }), ...props });

  const pickTemplate = (e) => {
    const template = TEMPLATES.find((entry) => entry.key === e.target.value);
    change({ template: template.key, system: template.lines.length ? template.label : "", quote: template.quote });
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    const { template, ...details } = form;
    const boq = TEMPLATES.find((entry) => entry.key === template).lines.map((line) => ({ id: uid("line"), ...line, siteQty: line.proposalQty, quotedCost: "", availability: "available" }));
    const id = addJob({ ...details, customer: form.customer.trim(), email: form.email.trim(), street: form.street.trim(), system: form.system.trim(), quote: Number(form.quote), boq });
    onClose();
    navigate(`/jobs/${id}`);
  };

  return (
    <Modal title="New job" body="The job starts at Procurement & Delivery." className="wide" confirmClose={form !== EMPTY} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Customer name" required error={errors.customer} htmlFor="job-customer"><input {...input("customer", { autoFocus: true })} /></Field>
          <Field label="Phone" required error={errors.phone} htmlFor="job-phone"><input {...input("phone", { type: "tel" })} /></Field>
          <Field label="Email" error={errors.email} htmlFor="job-email"><input {...input("email", { type: "email" })} /></Field>
          <Field label="Sales representative" htmlFor="job-salesRep">
            <select {...input("salesRep")}>{SALES_REPS.map((name) => <option key={name}>{name}</option>)}</select>
          </Field>
          <Field label="Street address" required error={errors.street} htmlFor="job-street"><input {...input("street")} /></Field>
          <Field label="Suburb" required error={errors.suburb} htmlFor="job-suburb">
            <select {...input("suburb")}>
              <option value="">Select…</option>
              {SUBURBS.map((suburb) => <option key={suburb.name} value={suburb.name}>{suburb.name} {suburb.postcode}</option>)}
            </select>
          </Field>
          <Field label="BOQ template" className="span-2" htmlFor="job-template">
            <select id="job-template" value={form.template} onChange={pickTemplate}>
              {TEMPLATES.map((template) => <option key={template.key} value={template.key}>{template.label}</option>)}
            </select>
          </Field>
          <Field label="System" required error={errors.system} htmlFor="job-system"><input {...input("system")} /></Field>
          <Field label="Accepted quote" hint="ex GST" required error={errors.quote} htmlFor="job-quote"><input {...input("quote", { type: "number", min: 0, step: "any" })} /></Field>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Create job</button>
        </div>
      </form>
    </Modal>
  );
}
