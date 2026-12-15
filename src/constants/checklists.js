// The construction sign-offs. One screen draws them all
// (features/construction/ChecklistStep.jsx); what differs is listed here.
//
// items    - what has to be ticked
// signers  - who signs. "Installation crew" signs as the booked crew's lead.
// files    - pictures that must be stored, one slot each
// fields   - text that must be filled in
// no       - what a "No" does: who is told, how urgently, and then
//              block    - the job stops here until it is a Yes
//              continue - it is recorded and work carries on
//              delay    - accepted late: carries on, with a date to fix it by
//              gap      - identify the gap, resolve it, then sign off again

const CREW = "Installation crew";
const OP = "Op coordinator";
const NOT_ACCEPTED = "Can't accept work completion, no invoicing.";

export const CHECKLISTS = {
  boqSignoff: {
    question: "Is everything on the BOQ on site and correct?",
    items: ["All items on the final BOS are on site", "Quantities match the purchase orders", "Nothing is damaged or missing"],
    signers: [OP, CREW],
    no: { effect: "gap", to: [OP], priority: "high", text: "BOQ gap is not resolved." },
  },
  tools: {
    question: "Is the tools checklist complete?",
    items: ["Ladders, harness and edge protection", "Test equipment", "Power tools and batteries", "PPE for every crew member"],
    signers: [OP, CREW],
    no: { effect: "continue", to: ["Owner"], priority: "normal", text: "Tools checklist is not complete. No need to stop work." },
  },
  swms: {
    question: "Has the crew signed the SWMS?",
    items: ["SWMS explained on site", "Working at heights controls in place", "Electrical isolation agreed"],
    signers: [CREW],
    no: { effect: "block", to: ["Owner"], priority: "high", text: "SWMS is not signed. Work can't start." },
  },
  labelling: {
    question: "Is all the labelling verified?",
    items: ["Main switchboard labels", "Inverter and isolator labels", "Warning and shutdown labels"],
    signers: [OP, CREW],
    files: ["Labelling pictures"],
    no: { effect: "block", to: ["Owner"], priority: "high", text: `Labelling is not verified. ${NOT_ACCEPTED}` },
  },
  commissioning: {
    question: "Is the commissioning checklist verified?",
    items: ["String voltage and polarity tested", "Insulation and earth tested", "Inverter set up and online", "Monitoring app set up for the customer"],
    signers: [OP, CREW, "Person handling operations"],
    no: { effect: "block", to: ["Owner"], priority: "high", text: `Commissioning is not verified. ${NOT_ACCEPTED}` },
  },
  greenDealPhotos: {
    question: "Are all the photos and serial numbers captured?",
    items: [],
    fields: [
      { key: "panelSerials", label: "Panel serial numbers", placeholder: "One per line", multiline: true },
      { key: "inverterSerials", label: "Inverter / battery serial numbers", placeholder: "One per line", multiline: true },
    ],
    signers: ["Person handling STC"],
    files: ["Start selfie", "Mid selfie", "End selfie"],
    no: { effect: "block", to: ["Owner"], priority: "high", text: `Green Deal photos or serial numbers are missing. ${NOT_ACCEPTED}` },
  },
  cleanup: {
    question: "Is the site clean?",
    items: ["All debris and waste removed", "Work area cleaned with a blower"],
    signers: [CREW],
    files: ["Site pictures after installation"],
    no: { effect: "delay", to: ["Owner"], priority: "normal", text: "Site clean-up is not done. Work completion and invoicing accepted with a delay." },
  },
};
