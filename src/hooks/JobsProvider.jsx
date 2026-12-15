// All the demo's data, in useState. Nothing is saved: refreshing the page
// starts again from data/seedJobs.js.

import { useCallback, useMemo, useState } from "react";
import { FINISHED, complaintScopes, emptySteps, stageById, stageLabel, stepsOf } from "@/constants/stages";
import { PEOPLE } from "@/constants/reference";
import { seedJobs, seedNotices } from "@/data/seedJobs";
import { JobsContext } from "@/hooks/useJobs";
import { uid } from "@/helpers/uid";

const list = (value) => (value ? [value].flat() : []);

const withStep = (job, scope, stepKey, patch) => ({
  ...job,
  steps: { ...job.steps, [scope]: { ...job.steps[scope], [stepKey]: { ...job.steps[scope][stepKey], ...patch } } },
});

export default function JobsProvider({ children }) {
  const [jobs, setJobs] = useState(seedJobs);
  const [notices, setNotices] = useState(() => seedNotices(jobs));
  const [toasts, setToasts] = useState([]);
  const [actor, setActor] = useState(PEOPLE[0].name);

  const dismissToast = useCallback((id) => setToasts((all) => all.filter((toast) => toast.id !== id)), []);
  const toast = useCallback(
    (text, tone = "success") => {
      const id = uid("toast");
      setToasts((all) => [...all.slice(-2), { id, text, tone }]);
      setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast],
  );

  /** Changes one job, writing history and sending notifications along with it. */
  const updateJob = useCallback(
    (job, change, { log, notify, toast: message } = {}) => {
      const at = new Date().toISOString();
      const sent = list(notify);
      const entries = [
        ...list(log).map((text) => ({ id: uid("log"), at, by: actor, stage: job.stage, kind: "step", text })),
        ...sent.map((notice) => ({
          id: uid("log"), at, by: actor, stage: job.stage, kind: "notice", priority: notice.priority, text: `Notified ${notice.to.join(" + ")}: ${notice.text}`,
        })),
      ];
      setJobs((all) =>
        all.map((entry) => {
          if (entry.id !== job.id) return entry;
          const next = change(entry);
          return { ...next, history: [...next.history, ...entries] };
        }),
      );
      if (sent.length) {
        const added = sent.map((notice) => ({ id: uid("notice"), at, jobId: job.id, jobNumber: job.number, customer: job.customer, read: false, ...notice }));
        setNotices((all) => [...added, ...all]);
      }
      const text = message ?? (sent.length ? `Notified ${sent[0].to.join(" + ")}` : null);
      if (text) toast(text, sent.length ? "info" : "success");
    },
    [actor, toast],
  );

  const setStep = useCallback(
    (job, scope, stepKey, patch, effects) => updateJob(job, (entry) => withStep(entry, scope, stepKey, patch), effects),
    [updateJob],
  );

  const completeStep = useCallback(
    (job, scope, stepKey, patch, effects) =>
      setStep(job, scope, stepKey, { ...patch, block: null, done: true, doneAt: new Date().toISOString(), doneBy: actor }, effects),
    [setStep, actor],
  );

  /** Opens a finished step again. Its answers stay; the later steps start over. */
  const reopenStep = useCallback(
    (job, scope, stepKey) => {
      const keys = stepsOf(scope).map((step) => step.key);
      const later = keys.slice(keys.indexOf(stepKey) + 1);
      const complaint = scope.split(":")[1];
      const label = `${complaint ? `${complaint} ` : ""}${stepsOf(scope).find((step) => step.key === stepKey).label}`;
      updateJob(
        job,
        (entry) => {
          const steps = Object.fromEntries(Object.entries(entry.steps[scope]).filter(([key]) => !later.includes(key)));
          return { ...entry, steps: { ...entry.steps, [scope]: { ...steps, [stepKey]: { ...steps[stepKey], done: false } } } };
        },
        { log: `${label} reopened`, toast: `${label} reopened` },
      );
    },
    [updateJob],
  );

  const advanceStage = useCallback(
    (job) => {
      const next = job.stage + 1;
      updateJob(job, (entry) => ({ ...entry, stage: next, enteredAt: new Date().toISOString() }), {
        log: `${stageById(job.stage).label} completed. ${next === FINISHED ? "Job closed" : `Moved to ${stageLabel(next)}`}`,
        toast: next === FINISHED ? "Job closed" : `Moved to ${stageLabel(next)}`,
      });
    },
    [updateJob],
  );

  /** Registers a complaint, acknowledges it to the client and returns its id. */
  const addComplaint = useCallback(
    (job, details) => {
      const id = `C${complaintScopes(job).length + 1}`;
      const scope = `complaint:${id}`;
      const intake = { ...details, done: true, doneAt: new Date().toISOString(), doneBy: actor };
      updateJob(job, (entry) => ({ ...entry, steps: { ...entry.steps, [scope]: { intake } } }), {
        log: `Complaint ${job.number}-${id} received by ${details.method.toLowerCase()}: ${details.issue}`,
        notify: { to: ["Customer"], priority: "normal", text: `Acknowledgement email for complaint ${job.number}-${id} sent to ${details.email}.` },
        toast: `${job.number}-${id} registered, client acknowledged`,
      });
      return id;
    },
    [updateJob, actor],
  );

  /** Adds a job at Procurement and returns its id. */
  const addJob = (form) => {
    const year = String(new Date().getFullYear()).slice(-2);
    const thisYear = jobs.filter((job) => job.number.startsWith(`SYD-${year}-`));
    const highest = Math.max(0, ...thisYear.map((job) => Number(job.number.split("-")[2])));
    const number = `SYD-${year}-${String(highest + 1).padStart(4, "0")}`;
    const at = new Date().toISOString();
    const job = {
      ...form,
      id: uid("new-job"),
      number,
      stage: 5,
      enteredAt: at,
      steps: emptySteps(),
      history: [{ id: uid("log"), at, by: actor, stage: 5, kind: "step", text: "Job created in Procurement & Delivery" }],
    };
    setJobs((all) => [job, ...all]);
    toast(`${number} created`);
    return job.id;
  };

  const readNotice = useCallback((id) => setNotices((all) => all.map((notice) => (notice.id === id ? { ...notice, read: true } : notice))), []);
  const readAllNotices = useCallback(() => setNotices((all) => all.map((notice) => ({ ...notice, read: true }))), []);

  const value = useMemo(
    () => ({ jobs, notices, toasts, actor, setActor, addJob, updateJob, setStep, completeStep, reopenStep, advanceStage, addComplaint, readNotice, readAllNotices, dismissToast }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- addJob only depends on jobs, actor and toast
    [jobs, notices, toasts, actor, updateJob, setStep, completeStep, reopenStep, advanceStage, addComplaint, readNotice, readAllNotices, dismissToast],
  );
  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
}
