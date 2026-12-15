// Hardcoded demo jobs. Dates are relative to today, so the demo always looks
// current. Customers, phone numbers and references are made up.

import { FINISHED, emptySteps, stageByKey, stepsOf } from "@/constants/stages";
import { CHECKLISTS } from "@/constants/checklists";
import { TEMPLATES, WARRANTY_DOCS, crewById } from "@/constants/reference";
import { addDays, isoDay, nextWorkdays } from "@/helpers/dates";
import { invoicesFor, invoiceTotals, supplierOrders } from "@/helpers/money";
import { uid } from "@/helpers/uid";

const ago = (days, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 3600000).toISOString();
const dayAgo = (days) => addDays(isoDay(), -days);
const done = (days, by, data = {}) => ({ ...data, done: true, doneAt: ago(days), doneBy: by });
const file = (name, slot) => ({ id: uid("file"), name, slot });

/** A template's lines as a job's BOQ. `change(line, index)` can adjust one. */
const boqFrom = (key, change = () => ({})) =>
  TEMPLATES.find((template) => template.key === key).lines.map((line, index) => ({
    id: uid("line"),
    ...line,
    siteQty: line.proposalQty,
    quotedCost: "",
    availability: "available",
    ...change(line, index),
  }));
const priced = (factor = 1) => (line) => ({ quotedCost: Math.round(line.proposalCost * factor * 100) / 100 });

const signed = (key, days, crewName) => ({
  ticked: CHECKLISTS[key].items,
  signatures: Object.fromEntries(
    CHECKLISTS[key].signers.map((role) => [role, { by: role === "Installation crew" ? `${crewName} lead` : "Hema", at: ago(days) }]),
  ),
});

// ---- Stages already worked through -------------------------------------------------

const procurementDone = (job, days, { approvals } = {}) => ({
  boq: done(days + 4, "Arshitha"),
  matching: done(days + 4, "Arshitha", { answer: "yes" }),
  variation: done(days + 3, "Arshitha"),
  ...(approvals ? { approvals: done(days + 2, "Sales manager", { decisions: approvals }) } : {}),
  orders: done(days + 1, "Arshitha", {
    orders: Object.fromEntries(
      supplierOrders(job).map((order) => [order.supplier, { number: order.number, deliveryDay: dayAgo(Math.max(days - 1, 0)), sentAt: ago(days + 1) }]),
    ),
  }),
  greenDeal: done(days, "Monisha", { number: `GD-${job.number.slice(-4)}26` }),
});

const salesApproved = (days) => ({ "Sales manager": { status: "approved", by: "Sales manager", at: ago(days), note: "" } });

const bookedCrew = (crewId, day, days) => ({
  crew: done(days + 3, "Hema", { type: crewById(crewId).type, crewId, extraCost: 0 }),
  customer: done(days + 2, "Hema", { mode: "online", slots: [day] }),
  lock: done(days + 2, "Hema", { day, channels: ["SMS", "Email"] }),
});

const constructionDone = (crewId, installedDaysAgo, extra = {}) => {
  const days = installedDaysAgo;
  const { name } = crewById(crewId);
  return {
    ...bookedCrew(crewId, dayAgo(days), days),
    handover: done(days + 1, "Hema"),
    boqSignoff: done(days, "Hema", signed("boqSignoff", days, name)),
    tools: done(days, "Hema", signed("tools", days, name)),
    swms: done(days, "Hema", signed("swms", days, name)),
    install: done(days, "Hema", { startedAt: ago(days, 8), completedAt: ago(days, 1) }),
    extras: done(days, "Hema", { used: false, quote: null }),
    labelling: done(days, "Hema", { ...signed("labelling", days, name), files: [file("switchboard-labels.jpg", "Labelling pictures")] }),
    commissioning: done(days, "Hema", signed("commissioning", days, name)),
    greenDealPhotos: done(days, "Monisha", {
      ...signed("greenDealPhotos", days, name),
      panelSerials: "PNL-1001 to PNL-1015",
      inverterSerials: "INV-5501",
      files: [file("start-selfie.jpg", "Start selfie"), file("mid-selfie.jpg", "Mid selfie"), file("end-selfie.jpg", "End selfie")],
    }),
    cleanup: done(days, "Hema", { ...signed("cleanup", days, name), files: [file("roof-after.jpg", "Site pictures after installation")] }),
    ...extra,
  };
};

const base = (fields) => ({
  email: `${fields.customer.split(" ")[0].toLowerCase()}@example.com`,
  ...fields,
  steps: emptySteps(),
});

// ---- The jobs -------------------------------------------------------------------------

export function seedJobs() {
  const workdays = nextWorkdays();

  // Just arrived from Approvals. The site needs two more panels than the proposal.
  const fresh = base({
    id: "job-1", number: "SYD-26-0048", customer: "Olivia Bennett", phone: "0491 570 006", street: "14 Wattle Street", suburb: "Parramatta",
    system: "6.6 kW solar", salesRep: "Jagath", quote: 8400, stage: 5, enteredAt: ago(1), boq: boqFrom("solar66", (line, i) => (i === 0 ? { siteQty: 17 } : i === 1 ? { availability: "lead_time" } : {})),
  });

  // Prices came back about 7% higher, so the owner and the sales manager both approve.
  const approvals = base({
    id: "job-2", number: "SYD-26-0046", customer: "Marcus Lee", phone: "0491 570 156", street: "8 Harbour View Road", suburb: "Ryde",
    system: "6.6 kW solar + 10 kWh battery", salesRep: "Nick", quote: 17900, stage: 5, enteredAt: ago(4), boq: boqFrom("solarBattery", priced(1.07)),
  });
  approvals.steps.procurement = {
    boq: done(3, "Arshitha"),
    matching: done(3, "Arshitha", { answer: "yes" }),
    variation: done(2, "Arshitha"),
    approvals: {
      decisions: { "Sales manager": { status: "approved", by: "Sales manager", at: ago(1), note: "Supplier price rise confirmed." } },
      block: { text: "Price variation is waiting for approval.", to: ["Owner"], priority: "high", count: 2, lastAt: ago(0, 5) },
    },
  };

  const scheduling = base({
    id: "job-3", number: "SYD-26-0043", customer: "Grace Thompson", phone: "0491 570 157", street: "31 Banksia Avenue", suburb: "Castle Hill",
    system: "6.6 kW solar", salesRep: "Toufiq", quote: 8400, stage: 6, enteredAt: ago(1), boq: boqFrom("solar66", priced()),
  });
  scheduling.steps.procurement = procurementDone(scheduling, 1);

  // Locked for a coming day nearby, so it shows in the crew calendar and as a nearby job.
  const booked = base({
    id: "job-4", number: "SYD-26-0041", customer: "Daniel Novak", phone: "0491 570 158", street: "5 Ridgeline Close", suburb: "Kellyville",
    system: "6.6 kW solar + 10 kWh battery", salesRep: "Sanish", quote: 17900, stage: 6, enteredAt: ago(4), boq: boqFrom("solarBattery", priced(1.02)),
  });
  booked.steps.procurement = procurementDone(booked, 4, { approvals: salesApproved(6) });
  booked.steps.construction = bookedCrew("crew-a", workdays[3], 1);

  const labelling = base({
    id: "job-5", number: "SYD-26-0037", customer: "Hannah Price", phone: "0491 570 159", street: "77 Station Street", suburb: "Penrith",
    system: "30 kW commercial solar", salesRep: "Jagath", quote: 33500, stage: 6, enteredAt: ago(9), boq: boqFrom("commercial30", priced()),
  });
  labelling.steps.procurement = procurementDone(labelling, 9);
  const worked = constructionDone("crew-b", 1);
  labelling.steps.construction = {
    ...Object.fromEntries(["crew", "customer", "lock", "handover", "boqSignoff", "tools", "swms", "install"].map((key) => [key, worked[key]])),
    extras: done(1, "Hema", {
      used: true,
      quote: { number: "SYD-26-0037-V1", description: "Cabling (per metre) x 30, Smoke sensor x 2", price: 760, cost: 370, lines: [{ name: "Cabling (per metre)", qty: 30, cost: 8, price: 16 }, { name: "Smoke sensor", qty: 2, cost: 65, price: 140 }] },
    }),
    labelling: {
      ticked: CHECKLISTS.labelling.items.slice(0, 2),
      block: { text: CHECKLISTS.labelling.no.text, reason: "Shutdown label is missing at the main switchboard.", to: ["Owner"], priority: "high", count: 1, lastAt: ago(0, 3) },
    },
  };

  const loan = base({
    id: "job-6", number: "SYD-26-0034", customer: "Samuel Wright", phone: "0491 570 110", street: "22 Jacaranda Drive", suburb: "Blacktown",
    system: "6.6 kW solar + 10 kWh battery", salesRep: "Nick", quote: 17900, stage: 7, enteredAt: ago(2), boq: boqFrom("solarBattery", priced(1.03)),
  });
  loan.steps.procurement = procurementDone(loan, 12, { approvals: salesApproved(14) });
  loan.steps.construction = constructionDone("crew-a", 3);
  loan.steps.invoicing = {
    completion: done(2, "Monisha", { confirmed: ["works", "stc", "checklists"] }),
    variationOrders: done(2, "Monisha", { orders: [] }),
    payment: done(2, "Arshitha", { type: "loan_full", lender: "Brighte" }),
    stc: { block: { text: "STC is not lodged, so the loan company can't be invoiced.", to: ["Finance manager", "Owner"], priority: "high", count: 1, lastAt: ago(1) } },
  };

  const unpaid = base({
    id: "job-7", number: "SYD-26-0031", customer: "Priya Nair", phone: "0491 571 266", street: "9 Coral Crescent", suburb: "Sutherland",
    system: "6.6 kW solar", salesRep: "Toufiq", quote: 8400, stage: 7, enteredAt: ago(6), boq: boqFrom("solar66", priced()),
  });
  unpaid.steps.procurement = procurementDone(unpaid, 16);
  unpaid.steps.construction = constructionDone("crew-b", 7, {
    extras: done(7, "Hema", {
      used: true,
      quote: { number: "SYD-26-0031-V1", description: "Backup x 1", price: 690, cost: 420, lines: [{ name: "Backup", qty: 1, cost: 420, price: 690 }] },
    }),
  });
  unpaid.steps.invoicing = {
    completion: done(6, "Monisha", { confirmed: ["works", "stc", "checklists"] }),
    variationOrders: done(6, "Monisha", { orders: [] }),
    payment: done(6, "Arshitha", { type: "bank" }),
  };
  unpaid.steps.invoicing.invoice = done(5, "Monisha", { sentDay: dayAgo(5), invoices: invoicesFor(unpaid) });
  unpaid.steps.invoicing.received = { payments: [{ id: uid("pay"), from: unpaid.customer, amount: 4000, method: "Bank transfer", day: dayAgo(3), reference: "SYD-26-0031 part 1", receivedBy: "" }] };

  const invoicedAndPaid = (job, days) => {
    job.steps.invoicing = {
      completion: done(days + 6, "Monisha", { confirmed: ["works", "stc", "checklists"] }),
      variationOrders: done(days + 6, "Monisha", { orders: [] }),
      payment: done(days + 6, "Arshitha", { type: "bank" }),
    };
    job.steps.invoicing.invoice = done(days + 5, "Monisha", { sentDay: dayAgo(days + 5), invoices: invoicesFor(job) });
    job.steps.invoicing.received = done(days + 1, "Monisha", {
      payments: [{ id: uid("pay"), from: job.customer, amount: invoiceTotals(job).total, method: "Bank transfer", day: dayAgo(days + 1), reference: `${job.number} full`, receivedBy: "" }],
    });
    job.steps.invoicing.ccew = done(days, "Monisha", { reference: `CCEW-${job.number.slice(-4)}`, day: dayAgo(days) });
  };

  const warrantyDone = (job, days) => ({
    ccewShared: done(days + 12, "Monisha", { channel: "Email", files: [file(`CCEW-${job.number.slice(-4)}.pdf`, "CCEW")] }),
    documents: done(days + 12, "Monisha", { shared: WARRANTY_DOCS, sharedDay: dayAgo(days + 12), files: [file("warranty-pack.pdf", "Warranty pack")] }),
    registration: done(days + 7, "Monisha", { number: `WR-2${job.number.slice(-4)}`, day: dayAgo(days + 7), followUps: [] }),
    storage: done(days, "Monisha", { stored: ["CCEW document", "Warranty documents", "Registration confirmation"] }),
  });

  const readyForFeedback = (days) => Object.fromEntries(["operational", "warrantyDone", "paid", "complaints"].map((key) => [key, done(days, "Hema")]));
  const referralsDone = (days, rating, comment, leads) => ({
    ...readyForFeedback(days + 4),
    feedback: done(days + 1, "Sales manager", { notifiedAt: ago(days + 3), rating, comment }),
    referrals: done(days, "Sales manager", { leads: leads.map((lead) => ({ id: uid("lead"), ...lead })) }),
  });
  const complaint = (job, days, method, issue) => done(days, "Hema", { method, issue, day: dayAgo(days), email: job.email, files: [] });

  // Documents went out six days ago and the client has not registered: past the owner's 5-day mark.
  const warranty = base({
    id: "job-8", number: "SYD-26-0026", customer: "Thomas Reid", phone: "0491 572 549", street: "40 Seaview Parade", suburb: "Manly",
    system: "6.6 kW solar", salesRep: "Sanish", quote: 8400, stage: 8, enteredAt: ago(7), boq: boqFrom("solar66", priced(0.97)),
  });
  warranty.steps.procurement = procurementDone(warranty, 28, { approvals: salesApproved(30) });
  warranty.steps.construction = constructionDone("crew-a", 18);
  invoicedAndPaid(warranty, 7);
  warranty.steps.warranty = {
    ccewShared: done(6, "Monisha", { channel: "Email", files: [file("CCEW-0026.pdf", "CCEW")] }),
    documents: done(6, "Monisha", { shared: WARRANTY_DOCS, sharedDay: dayAgo(6), files: [file("warranty-pack.pdf", "Warranty pack")] }),
    registration: { followUps: [{ id: uid("fu"), at: ago(3), by: "Monisha", note: "Called the client, will register this week." }] },
  };

  // Everything is done and paid. Sales has been asked to contact the client.
  const referrals = base({
    id: "job-9", number: "SYD-26-0019", customer: "Ella Morrison", phone: "0491 573 770", street: "3 Orchard Lane", suburb: "Hornsby",
    system: "6.6 kW solar", salesRep: "Jagath", quote: 8400, stage: 9, enteredAt: ago(3), boq: boqFrom("solar66", priced()),
  });
  referrals.steps.procurement = procurementDone(referrals, 40);
  referrals.steps.construction = constructionDone("crew-b", 30);
  invoicedAndPaid(referrals, 20);
  referrals.steps.warranty = warrantyDone(referrals, 3);
  referrals.steps.referrals = { ...readyForFeedback(2), feedback: { notifiedAt: ago(1) } };

  // More than an hour from the city, with a job booked nearby this fortnight.
  const remote = base({
    id: "job-10", number: "SYD-26-0012", customer: "Liam Foster", phone: "0491 574 118", street: "18 Ridge Road", suburb: "Springwood",
    system: "6.6 kW solar", salesRep: "Nick", quote: 8400, stage: 10, enteredAt: ago(60), boq: boqFrom("solar66", priced()),
  });
  remote.steps.procurement = procurementDone(remote, 110);
  remote.steps.construction = constructionDone("crew-a", 100);
  invoicedAndPaid(remote, 85);
  remote.steps.warranty = warrantyDone(remote, 70);
  remote.steps.referrals = referralsDone(60, 4, "Happy with the install, a little slow on paperwork.", []);
  remote.steps["complaint:C1"] = {
    intake: complaint(remote, 1, "Phone", "Conduit on the side wall has come loose and rattles in the wind."),
    nature: done(0, "Hema", { type: "workmanship", finding: "Two conduit saddles were not fixed to the brickwork." }),
    resolver: done(0, "Hema", { internal: true }),
  };

  // The manufacturer has had a faulty battery for six days, so the owner has been told.
  const defect = base({
    id: "job-11", number: "SYD-26-0007", customer: "Sophie Grant", phone: "0491 575 254", street: "62 Acacia Street", suburb: "Liverpool",
    system: "6.6 kW solar + 10 kWh battery", salesRep: "Sanish", quote: 17900, stage: 10, enteredAt: ago(140), boq: boqFrom("solarBattery", priced(1.01)),
  });
  defect.steps.procurement = procurementDone(defect, 190, { approvals: salesApproved(192) });
  defect.steps.construction = constructionDone("crew-b", 180);
  invoicedAndPaid(defect, 165);
  defect.steps.warranty = warrantyDone(defect, 150);
  defect.steps.referrals = referralsDone(140, 5, "Very tidy team. Already recommended you to my sister.", [
    { name: "Chloe Grant", phone: "0491 576 398", interest: "10 kWh battery" },
    { name: "Ben Harrow", phone: "0491 576 801", interest: "6.6 kW solar" },
  ]);
  defect.steps["complaint:C1"] = {
    intake: complaint(defect, 45, "Email", "One string of panels was producing nothing."),
    nature: done(45, "Hema", { type: "workmanship", finding: "Loose connector at the DC isolator." }),
    resolver: done(45, "Hema", { internal: true }),
    technician: done(44, "Hema", { crewId: "tech-1", day: dayAgo(43) }),
    outcome: done(43, "Hema", { fix: "Connector replaced and string retested.", day: dayAgo(43) }),
    cost: done(42, "Arshitha", { labour: 180, materials: 25, other: 0, note: "", total: 205 }),
  };
  defect.steps["complaint:C2"] = {
    intake: complaint(defect, 6, "Phone", "Battery shows a fault and will not charge."),
    nature: done(5, "Hema", { type: "defect", finding: "Battery module reports an internal fault." }),
    resolver: done(5, "Hema", { internal: false }),
    manufacturer: done(5, "Monisha", { name: "Battery manufacturer", email: "support@example.com" }),
    outcome: {
      followUps: [{ id: uid("fu"), at: ago(1), by: "Monisha", note: "Replacement module approved, no delivery date yet." }],
      block: { text: "The complaint is not resolved 5 days after it was received.", reason: "Last follow-up: Replacement module approved, no delivery date yet.", to: ["Operations manager", "Owner"], priority: "high", count: 1, lastAt: ago(1) },
    },
  };

  // Installed more than a year ago: the DLP is over and the job is closed.
  const closed = base({
    id: "job-12", number: `SYD-${String(new Date().getFullYear() - 1).slice(-2)}-0031`, customer: "Robert Ellis", phone: "0491 577 426", street: "11 Grevillea Place", suburb: "Campbelltown",
    system: "6.6 kW solar", salesRep: "Toufiq", quote: 8400, stage: FINISHED, enteredAt: ago(4), boq: boqFrom("solar66", priced()),
  });
  closed.steps.procurement = procurementDone(closed, 385);
  closed.steps.construction = constructionDone("crew-a", 375);
  invoicedAndPaid(closed, 360);
  closed.steps.warranty = warrantyDone(closed, 345);
  closed.steps.referrals = referralsDone(335, 4, "Good value and the crew explained everything.", [{ name: "Nina Ellis", phone: "0491 578 957", interest: "6.6 kW solar" }]);

  return [fresh, approvals, scheduling, booked, labelling, loan, unpaid, warranty, referrals, remote, defect, closed].map((job) => ({ ...job, history: seedHistory(job) }));
}

/** Every step answered on a job: { scope, stage, step, data }. A complaint belongs to DLP / O&M. */
const answered = (job) =>
  Object.entries(job.steps).flatMap(([scope, answers]) =>
    stepsOf(scope).filter((step) => answers[step.key]).map((step) => ({ scope, stage: stageByKey(scope) ?? stageByKey("dlp"), step, data: answers[step.key] })),
  );
const blockedSteps = (job) => answered(job).filter(({ data }) => data.block);

/** The history a seeded job would have: one entry per finished step, plus its open notifications. Oldest first. */
function seedHistory(job) {
  const finished = answered(job)
    .filter(({ data }) => data.done)
    .map(({ scope, stage, step, data }) => {
      const complaintId = scope.split(":")[1];
      return { id: uid("log"), at: data.doneAt, by: data.doneBy, stage: stage.id, kind: "step", text: `${complaintId ? `${complaintId} ` : ""}${step.label} completed` };
    });
  const alerts = blockedSteps(job).map(({ stage, data: { block } }) => ({
    id: uid("log"), at: block.lastAt, by: "System", stage: stage.id, kind: "notice", priority: block.priority, text: `Notified ${block.to.join(" + ")}: ${block.text}`,
  }));
  const arrived = finished.length || alerts.length ? [] : [{ id: uid("log"), at: job.enteredAt, by: "System", stage: job.stage, kind: "step", text: "All approvals received. Moved to Procurement & Delivery" }];
  return [...arrived, ...finished, ...alerts].sort((a, b) => new Date(a.at) - new Date(b.at));
}

/** Notifications already waiting when the demo opens, newest first. */
export const seedNotices = (jobs) =>
  jobs
    .flatMap((job) =>
      blockedSteps(job).map(({ data: { block } }) => ({
        id: uid("notice"), at: block.lastAt, jobId: job.id, jobNumber: job.number, customer: job.customer, to: block.to, priority: block.priority, text: block.text, read: false,
      })),
    )
    .sort((a, b) => new Date(b.at) - new Date(a.at));
