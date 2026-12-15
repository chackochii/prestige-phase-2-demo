// People the client referred, kept as leads under the client's name.

import { useState } from "react";
import { Plus, X } from "lucide-react";
import Badge from "@/components/Badge";
import Field from "@/components/Field";
import Actions from "@/features/jobs/Actions";
import { uid } from "@/helpers/uid";
import { useStep } from "@/hooks/useStep";
import { plural } from "@/utils/text";

const EMPTY = { name: "", phone: "", interest: "" };

export default function ReferralsStep() {
  const { job, data, readOnly, save, complete } = useStep();
  const [form, setForm] = useState(EMPTY);
  const leads = data.leads ?? [];
  const ready = form.name.trim() && form.phone.replace(/\D/g, "").length >= 8;
  const typed = Object.values(form).some((value) => value.trim());
  const input = (key, props) => ({ id: `referral-${key}`, value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), ...props });

  const add = () => {
    save({ leads: [...leads, { id: uid("lead"), name: form.name.trim(), phone: form.phone.trim(), interest: form.interest.trim() }] });
    setForm(EMPTY);
  };

  return (
    <>
      {leads.length ? (
        <div>
          {leads.map((lead) => (
            <div className="list-row" key={lead.id} style={{ alignItems: "center" }}>
              <div><div className="row-title">{lead.name}</div><div className="row-meta">{[lead.phone, lead.interest].filter(Boolean).join(" · ")}</div></div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge tone="gold">Referred by {job.customer}</Badge>
                {readOnly ? null : <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${lead.name}`} onClick={() => save({ leads: leads.filter((entry) => entry.id !== lead.id) })}><X size={14} /></button>}
              </div>
            </div>
          ))}
        </div>
      ) : readOnly ? <p className="row-meta" style={{ margin: 0 }}>The client made no referrals.</p> : null}
      {readOnly ? null : (
        <div className="decision-card" style={{ margin: 0 }}>
          <div className="form-grid">
            <Field label="Referral's name" required htmlFor="referral-name"><input {...input("name")} /></Field>
            <Field label="Phone" required htmlFor="referral-phone"><input {...input("phone", { type: "tel" })} /></Field>
            <Field label="Interested in" className="span-2" htmlFor="referral-interest"><input {...input("interest", { placeholder: "For example, 6.6 kW solar" })} /></Field>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} disabled={!ready} onClick={add}><Plus size={14} /> Add referral</button>
        </div>
      )}
      <Actions needs={[typed && "the referral you are typing, added or cleared"]}>
        {leads.length ? (
          <button type="button" className="btn btn-primary" disabled={typed} onClick={() => complete({ leads }, { log: `${plural(leads.length, "referral")} recorded as leads, tagged under ${job.customer}: ${leads.map((lead) => lead.name).join(", ")}` })}>Save {plural(leads.length, "lead")}</button>
        ) : (
          <button type="button" className="btn btn-primary" disabled={typed} onClick={() => complete({ leads }, { log: "The client made no referrals" })}>No referrals</button>
        )}
      </Actions>
    </>
  );
}
