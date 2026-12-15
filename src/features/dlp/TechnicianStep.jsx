// The op coordinator picks the nearest free slot. More than an hour from the
// city, the O&M manager is told first and can pair the visit with a job nearby.

import { useState } from "react";
import { BellRing } from "lucide-react";
import Alert from "@/components/Alert";
import { CREWS, crewById, suburbByName } from "@/constants/reference";
import CrewCalendar from "@/features/construction/CrewCalendar";
import FollowUp from "@/features/jobs/FollowUp";
import { daysSince, formatSlot, nextWorkdays } from "@/helpers/dates";
import { crewBusy, nearbyBookings } from "@/helpers/flow";
import { useJobs } from "@/hooks/useJobs";
import { useStep } from "@/hooks/useStep";

const TECHNICIANS = CREWS.filter((crew) => crew.type === "technician");
const MAX_DAYS = 5;

export default function TechnicianStep() {
  const { job, answers, data, readOnly, save, complete } = useStep();
  const { jobs } = useJobs();
  const [days] = useState(() => nextWorkdays(MAX_DAYS));
  const { issue, day: receivedDay } = answers.intake;
  const remote = Boolean(suburbByName(job.suburb)?.remote);
  const needsManager = remote && !data.managerNotified;
  const nearby = remote && !readOnly ? nearbyBookings(jobs, job, days[0], 40) : [];
  const slots = days.flatMap((day) => TECHNICIANS.filter((crew) => !crewBusy(jobs, crew.id, day, days, job.id)).map((crew) => ({ day, crew })));
  const picked = slots.find((slot) => slot.day === data.day && slot.crew.id === data.crewId);
  const waited = daysSince(receivedDay);

  if (readOnly && data.crewId) return <p className="step-question" style={{ margin: 0 }}>{crewById(data.crewId).name} visits on {formatSlot(data.day)}.</p>;

  const assign = () =>
    complete({}, {
      log: `${picked.crew.name} assigned for ${formatSlot(picked.day)}`,
      notify: { to: [picked.crew.name, "Customer"], priority: "normal", text: `Visit on ${formatSlot(picked.day)} at ${job.street}, ${job.suburb}: ${issue}` },
    });

  return (
    <FollowUp
      days={waited}
      since="the complaint was received"
      first={{ who: "Op coordinator", text: "Assign a technician" }}
      overdue={`No technician is assigned ${waited} days after the complaint was received.`}
      log="Technician not assigned yet"
      question="Is a technician assigned?"
      needs={[needsManager && "the O&M manager notified", !picked && "a technician and day"]}
      yes={<button type="button" className="btn btn-primary" disabled={!picked || needsManager} onClick={assign}>{picked ? `Yes, assign ${picked.crew.name}` : "Yes, assigned"}</button>}
      noLabel="No, not yet"
      noteLabel="Why is nobody assigned?"
    >
      {remote ? (
        <Alert tone={needsManager ? "warning" : "info"} className="notice-bar">
          <div>
            <strong>{job.suburb} is more than a 1-hour drive from the city.</strong>
            {nearby.length ? `Upcoming nearby: ${nearby.map((entry) => `${entry.job.suburb} on ${formatSlot(entry.day)} (${entry.km.toFixed(0)} km away)`).join("; ")}.` : "No jobs are booked nearby."}
          </div>
          {needsManager ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => save({ managerNotified: true }, { notify: { to: ["O&M manager"], priority: "normal", text: `Complaint in ${job.suburb}, more than an hour from the city. Schedule a visit with the jobs nearby.` } })}><BellRing size={14} /> Notify O&M manager</button>
          ) : <span>O&M manager notified</span>}
        </Alert>
      ) : null}
      <CrewCalendar heading="Technician" crews={TECHNICIANS} days={days} jobs={jobs} jobId={job.id} />
      <div>
        <p className="step-question">Choose a visit, nearest first</p>
        <div className="chips">
          {slots.map(({ day, crew }) => (
            <button key={`${day}-${crew.id}`} type="button" className="chip" aria-pressed={picked?.day === day && picked.crew.id === crew.id} onClick={() => save({ day, crewId: crew.id })}>{formatSlot(day)} · {crew.name}</button>
          ))}
        </div>
      </div>
    </FollowUp>
  );
}
