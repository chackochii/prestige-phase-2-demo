// The job stages this demo covers, from procurement to the end of the DLP, and
// the steps inside each one. Every box and diamond on the chart is a step here;
// the Yes / No branches are handled by the step's own screen (see features/).

export const STAGES = [
  {
    id: 5,
    key: "procurement",
    path: "/procurement",
    short: "Procurement",
    label: "Procurement & Delivery",
    description: "Check the BOQ against the site, price it with suppliers, get any variation approved, send the POs and create the Green Deal job.",
  },
  {
    id: 6,
    key: "construction",
    path: "/construction",
    short: "Construction",
    label: "Construction & Commissioning",
    description: "Book the crew and the customer, sign off before work starts, install, then verify everything before invoicing.",
  },
  {
    id: 7,
    key: "invoicing",
    path: "/invoicing",
    short: "Invoicing",
    label: "Invoicing & Payments",
    description: "Confirm the job is complete, add any variation, invoice the client or the loan company and collect the payment.",
  },
  {
    id: 8,
    key: "warranty",
    path: "/warranty",
    short: "Warranty",
    label: "Warranty Registration",
    description: "Share the CCEW and warranty documents, follow the registration through and file everything.",
  },
  {
    id: 9,
    key: "referrals",
    path: "/referrals",
    short: "Referrals",
    label: "Referrals & Feedback",
    description: "Once everything is finished and nothing is outstanding, sales contacts the client for feedback and referrals.",
  },
  {
    id: 10,
    key: "dlp",
    path: "/dlp",
    short: "DLP / O&M",
    label: "DLP / O&M",
    description: "Complaints during the defects liability period, from the first call to the cost of putting it right.",
  },
];

/** The stage number of a closed job: its DLP is over. */
export const FINISHED = 11;

export const stageById = (id) => STAGES.find((stage) => stage.id === Number(id)) ?? null;
export const stageByKey = (key) => STAGES.find((stage) => stage.key === key) ?? null;
export const stageLabel = (id) => stageById(id)?.label ?? "Closed";

// `timeline` is the process timeline the chart gives a step. `parallelWith`
// opens a step at the same time as another one. `locked` can't be reopened.
//
// DLP / O&M has no steps of its own: a job can have any number of complaints,
// and each one goes through STEPS.complaint.
export const STEPS = {
  procurement: [
    { key: "boq", label: "BOQ / BOS check", description: "Check each line is available and enter the quantity the site actually needs." },
    { key: "matching", label: "BOQ matches site?", description: "Proposal BOQ items against the BOQ the site requires." },
    { key: "variation", label: "Price variation", description: "Enter the suppliers' prices. The difference from the proposal decides who has to approve." },
    { key: "approvals", label: "Approvals", description: "Below 5%: sales manager. 5% or more: owner and sales manager." },
    { key: "orders", label: "Purchase orders", description: "Send a PO to each supplier with a delivery date." },
    { key: "greenDeal", label: "Green Deal job", description: "Create the job in Green Deal before it goes to construction." },
  ],
  construction: [
    { key: "crew", label: "Crew availability", description: "Check the internal crews first, then external teams." },
    { key: "customer", label: "Customer slots", description: "The customer can pick several dates from the days the crew is free." },
    { key: "lock", label: "Lock crew & date", description: "Lock the agreed date and tell the customer and the crew." },
    { key: "handover", label: "Job details to crew", description: "Send the job details and the final BOS, matching the purchase orders." },
    { key: "boqSignoff", label: "BOQ sign-off", description: "Signed by the op coordinator and the installation crew." },
    { key: "tools", label: "Tools checklist", description: "Signed by the op coordinator and the installation crew. Work does not stop if this is a No." },
    { key: "swms", label: "SWMS sign-off", description: "Signed by the installation crew. Work can't start without it." },
    { key: "install", label: "Installation", description: "Start and complete the installation work." },
    { key: "extras", label: "Extra materials", description: "Anything used on top of the BOM becomes a variation quote." },
    { key: "labelling", label: "Labelling", description: "Verified by the op coordinator and the installation crew, with pictures stored." },
    { key: "commissioning", label: "Commissioning", description: "Checklist signed off, then verified by the person handling operations." },
    { key: "greenDealPhotos", label: "Green Deal photos", description: "Serial numbers and the start, mid and end selfies needed to submit the STC." },
    { key: "cleanup", label: "Site clean-up", description: "Debris removed, area cleaned with a blower and site pictures stored." },
  ],
  invoicing: [
    { key: "completion", label: "Confirm completion", description: "Works complete, STC inputs okay and all checklists signed off.", timeline: "Same day or +1 day" },
    { key: "variationOrders", label: "Variation orders", description: "Add any variation to the main quote." },
    { key: "payment", label: "Payment type", description: "Cash, bank transfer, or a full or partial interest-free loan." },
    { key: "stc", label: "STC lodgement", description: "A loan company can only be invoiced after the STC is lodged. The report takes 3 to 48 hours.", timeline: "Same day or +1 day" },
    { key: "invoice", label: "Send invoice", description: "To the client, or to the loan company with the STC document." },
    { key: "received", label: "Collect payment", description: "Record each payment until nothing is owing.", timeline: "1 to 7 days" },
    { key: "ccew", label: "Apply for CCEW", description: "Apply for the Certificate of Compliance for Electrical Work." },
  ],
  warranty: [
    { key: "ccewShared", label: "Share CCEW", description: "CCEW document received and shared with the client." },
    { key: "documents", label: "Share warranty documents", description: "Registration details and documents shared with the client.", parallelWith: "ccewShared" },
    { key: "registration", label: "Warranty registration", description: "Follow up with the client until the warranty is registered.", timeline: "Same day or +1 day" },
    { key: "storage", label: "Store documents", description: "File all warranty documents in the job's folder." },
  ],
  referrals: [
    { key: "operational", label: "System operational", description: "The client is only contacted once the system is working as it should." },
    { key: "warrantyDone", label: "Warranty complete", description: "Registration completed and all relevant documents stored." },
    { key: "paid", label: "Payment collected", description: "100% of the payment is in." },
    { key: "complaints", label: "No open complaints", description: "Complaints are resolved before the client is asked for feedback." },
    { key: "feedback", label: "Client feedback", description: "The salesperson and sales manager contact the client." },
    { key: "referrals", label: "Record referrals", description: "Each referral becomes a lead, tagged under this client's name.", timeline: "Same day or +1 day" },
  ],
  complaint: [
    { key: "intake", label: "Complaint received", description: "The client gets an acknowledgement email straight away.", locked: true },
    { key: "nature", label: "Nature of complaint", description: "A workmanship issue from the installation, or a manufacturer defect.", timeline: "Same day or +1 day" },
    { key: "resolver", label: "Who can fix it?", description: "The internal team, or the manufacturer." },
    { key: "technician", label: "Assign technician", description: "The op coordinator assigns a suitable site person from the schedule.", timeline: "Nearest availability, max 5 days" },
    { key: "manufacturer", label: "Email manufacturer", description: "Sent by admin staff, with the client in CC.", timeline: "Same day or +1 day" },
    { key: "outcome", label: "Problem resolved?", description: "Followed up until the problem is fixed." },
    { key: "cost", label: "Record the cost", description: "What it cost to resolve. This closes the complaint." },
  ],
};

// ---- Step scopes -------------------------------------------------------------
// job.steps is keyed by scope: a stage key, or "complaint:C1" for one complaint.

export const emptySteps = () => ({ procurement: {}, construction: {}, invoicing: {}, warranty: {}, referrals: {} });
export const stepsOf = (scope) => STEPS[scope.split(":")[0]];
export const complaintScopes = (job) => Object.keys(job.steps).filter((scope) => scope.startsWith("complaint:"));
