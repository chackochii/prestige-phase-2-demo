// Where a job is. A job keeps each step's answers in
// job.steps[scope][stepKey]; `done` marks it finished and `block` says why it
// is stuck. A scope is a stage, or one complaint (see constants/stages.js).
// Everything else on screen is worked out from that.

import { FINISHED, complaintScopes, stageById, stepsOf } from "@/constants/stages";
import { crewById, suburbByName } from "@/constants/reference";
import { addYears, daysSince, isoDay } from "@/helpers/dates";
import { isLoan, variationTier } from "@/helpers/money";

const SKIPPED = {
  approvals: (job) => Boolean(job.steps.procurement.variation?.done) && variationTier(job)?.key === "none",
  stc: (job) => Boolean(job.steps.invoicing.payment?.done) && !isLoan(job),
  technician: (job, answers) => Boolean(answers.resolver?.done) && !answers.resolver.internal,
  manufacturer: (job, answers) => Boolean(answers.resolver?.done) && answers.resolver.internal,
};

/** A scope's steps with their state: done | skipped | blocked | current | todo, and whether each can be opened. */
export function stepsFor(job, scope) {
  const answers = job.steps[scope];
  const steps = stepsOf(scope).map((step) => {
    const data = answers[step.key] ?? {};
    return { ...step, data, done: Boolean(data.done), skipped: SKIPPED[step.key]?.(job, answers) ?? false };
  });
  const firstOpen = steps.findIndex((step) => !step.done && !step.skipped);
  return steps.map((step, index) => {
    const parallel = step.parallelWith && steps[firstOpen]?.key === step.parallelWith;
    const open = index === firstOpen || Boolean(parallel && !step.done);
    const state = step.skipped ? "skipped" : step.done ? "done" : step.data.block ? "blocked" : open ? "current" : "todo";
    return { ...step, number: index + 1, state, reachable: !step.skipped && (step.done || open) };
  });
}

export const currentStep = (steps) => steps.find((step) => !step.done && !step.skipped) ?? null;

/** One line on where the job is, for lists and cards. */
export function jobStatus(job) {
  if (job.stage >= FINISHED) return { label: "Closed", tone: "success", blocked: false, progress: 100 };
  const { key } = stageById(job.stage);
  if (key === "dlp") return dlpStatus(job);
  const steps = stepsFor(job, key);
  const step = currentStep(steps);
  const finished = steps.filter((entry) => entry.done || entry.skipped).length;
  const progress = Math.round((finished / steps.length) * 100);
  if (!step) return { label: "Ready to move on", tone: "success", blocked: false, progress };
  const stuck = steps.find((entry) => entry.state === "blocked");
  if (stuck) return { label: stuck.label, tone: "danger", blocked: true, reason: stuck.data.block.text, progress };
  if (step.key === "complaints" && openComplaints(job).length) return { label: "Waiting on a complaint", tone: "warning", blocked: false, progress };
  return { label: step.label, tone: "info", blocked: false, progress };
}

/** A job's past and current stages, and the DLP already from Referrals: complaints can come in at any time. */
export const canOpenStage = (job, stage) => stage.id <= job.stage || (stage.key === "dlp" && job.stage === stage.id - 1);

// ---- DLP / O&M --------------------------------------------------------------------

/** The job's complaints, oldest first: what came in, where each one is and its answers so far. */
export const complaintsOf = (job) =>
  complaintScopes(job).map((scope) => {
    const steps = stepsFor(job, scope);
    const current = currentStep(steps);
    const id = scope.split(":")[1];
    const { intake, nature, resolver, cost } = job.steps[scope];
    return { job, scope, id, number: `${job.number}-${id}`, issue: intake.issue, day: intake.day, nature, resolver, cost, current, open: Boolean(current), block: current?.data.block ?? null };
  });

export const openComplaints = (job) => complaintsOf(job).filter((complaint) => complaint.open);

/** The DLP runs from the end of installation, for 12 months unless another end date is set. */
export function dlpPeriod(job) {
  const startDay = isoDay(job.steps.construction.install?.completedAt);
  const endDay = job.dlpEndDay ?? addYears(startDay, 1);
  const length = (new Date(endDay) - new Date(startDay)) / 86400000;
  const elapsed = daysSince(startDay);
  return { startDay, endDay, daysLeft: Math.max(0, length - elapsed), progress: length > 0 ? Math.min(100, Math.round((elapsed / length) * 100)) : 100 };
}

function dlpStatus(job) {
  const { progress, daysLeft } = dlpPeriod(job);
  const open = openComplaints(job);
  const stuck = open.find((complaint) => complaint.block);
  if (stuck) return { label: `${stuck.id} ${stuck.current.label}`, tone: "danger", blocked: true, reason: stuck.block.text, progress };
  if (open.length) return { label: `${open.length} open complaint${open.length === 1 ? "" : "s"}`, tone: "warning", blocked: false, progress };
  return { label: daysLeft ? "No open complaints" : "DLP ended, ready to close", tone: daysLeft ? "info" : "success", blocked: false, progress };
}

// ---- Crew calendar --------------------------------------------------------------

/** Every locked installation and every technician visit: { job, crewId, day }. */
export const bookings = (jobs) =>
  jobs.flatMap((job) => {
    const { lock, crew } = job.steps.construction;
    const visits = complaintScopes(job).map((scope) => job.steps[scope].technician).filter((visit) => visit?.done);
    return [...(lock?.done ? [{ job, crewId: crew.crewId, day: lock.day }] : []), ...visits.map((visit) => ({ job, crewId: visit.crewId, day: visit.day }))];
  });

/** What a crew has on a day: null when free, else a short reason. `jobId` is ignored, so a job never blocks itself. */
export function crewBusy(jobs, crewId, day, days, jobId) {
  const booked = bookings(jobs).find((entry) => entry.crewId === crewId && entry.day === day && entry.job.id !== jobId);
  if (booked) return booked.job.number;
  return crewById(crewId)?.busy.includes(days.indexOf(day)) ? "Busy" : null;
}

const distanceKm = (a, b) => {
  const rad = (deg) => (deg * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

/** Upcoming bookings within `radius` km, closest first, so one trip can cover both. */
export function nearbyBookings(jobs, job, fromDay, radius = 15) {
  const here = suburbByName(job.suburb);
  if (!here) return [];
  return bookings(jobs)
    .filter((entry) => entry.job.id !== job.id && entry.day >= fromDay && suburbByName(entry.job.suburb))
    .map((entry) => ({ ...entry, km: distanceKm(here, suburbByName(entry.job.suburb)) }))
    .filter((entry) => entry.km <= radius)
    .sort((a, b) => a.km - b.km);
}

// ---- Files ----------------------------------------------------------------------

/** Every file stored on the job, with the step it came from. */
export function jobFiles(job) {
  return Object.keys(job.steps).flatMap((scope) =>
    stepsOf(scope).flatMap((step) => (job.steps[scope][step.key]?.files ?? []).map((file) => ({ ...file, from: step.label }))),
  );
}
