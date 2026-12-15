// Hardcoded reference data: people, crews, suburbs, BOQ templates and extras.

export const PEOPLE = [
  { name: "Hema", role: "Admin Coordinator" },
  { name: "Arshitha", role: "Finance, PO & delivery" },
  { name: "Monisha", role: "Green Deal, STC & payments" },
  { name: "Sales manager", role: "Sales" },
  { name: "Owner", role: "Business owner" },
];

export const SALES_REPS = ["Jagath", "Toufiq", "Nick", "Sanish"];

// `busy` holds positions in the two-week calendar that are already taken.
export const CREWS = [
  { id: "crew-a", name: "Crew A", lead: "Crew A lead", type: "internal", busy: [0, 1, 4, 7] },
  { id: "crew-b", name: "Crew B", lead: "Crew B lead", type: "internal", busy: [0, 2, 3, 5, 8] },
  { id: "ext-1", name: "External team 1", lead: "External team 1 lead", type: "external", busy: [1, 6], extraCost: 450 },
  { id: "ext-2", name: "External team 2", lead: "External team 2 lead", type: "external", busy: [0, 3, 9], extraCost: 620 },
  { id: "tech-1", name: "Technician 1", type: "technician", busy: [0, 2] },
  { id: "tech-2", name: "Technician 2", type: "technician", busy: [1, 3, 4] },
];

/** What a complaint turns out to be. */
export const NATURES = {
  workmanship: { label: "Installation issue", hint: "Workmanship" },
  defect: { label: "Manufacturer defect", hint: "A faulty product" },
};

/** How a complaint can come in. */
export const CONTACT_METHODS = ["Phone", "Email", "SMS", "WhatsApp"];

export const crewById = (id) => CREWS.find((crew) => crew.id === id) ?? null;

// Coordinates stand in for a Google Maps integration, to group nearby jobs.
// `remote` is more than a 1-hour drive from the city.
export const SUBURBS = [
  { name: "Bankstown", postcode: "2200", lat: -33.918, lng: 151.035 },
  { name: "Blacktown", postcode: "2148", lat: -33.771, lng: 150.906 },
  { name: "Campbelltown", postcode: "2560", lat: -34.065, lng: 150.814 },
  { name: "Castle Hill", postcode: "2154", lat: -33.731, lng: 151.004 },
  { name: "Hornsby", postcode: "2077", lat: -33.703, lng: 151.099 },
  { name: "Katoomba", postcode: "2780", lat: -33.715, lng: 150.312, remote: true },
  { name: "Kellyville", postcode: "2155", lat: -33.713, lng: 150.955 },
  { name: "Liverpool", postcode: "2170", lat: -33.92, lng: 150.923 },
  { name: "Manly", postcode: "2095", lat: -33.797, lng: 151.285 },
  { name: "Parramatta", postcode: "2150", lat: -33.815, lng: 151.001 },
  { name: "Penrith", postcode: "2750", lat: -33.751, lng: 150.694 },
  { name: "Ryde", postcode: "2112", lat: -33.815, lng: 151.101 },
  { name: "Springwood", postcode: "2777", lat: -33.699, lng: 150.563, remote: true },
  { name: "Sutherland", postcode: "2232", lat: -34.031, lng: 151.058 },
  { name: "Wollongong", postcode: "2500", lat: -34.425, lng: 150.893, remote: true },
];
export const suburbByName = (name) => SUBURBS.find((suburb) => suburb.name === name) ?? null;

export const AVAILABILITY = {
  available: { label: "In stock", tone: "success" },
  lead_time: { label: "Lead time", tone: "warning" },
  backorder: { label: "Back-ordered", tone: "danger" },
};

/** Lines supplied by this name are labour, so they never get a purchase order. */
export const LABOUR_SUPPLIER = "Installation crew";

const line = (item, supplier, unit, qty, cost) => ({ item, supplier, unit, proposalQty: qty, proposalCost: cost });

// [item, supplier, unit, quantity, unit cost ex GST]
export const TEMPLATES = [
  {
    key: "solar66",
    label: "6.6 kW solar",
    quote: 8400,
    lines: [
      line("Solar panel 440 W", "Solar Wholesale", "ea", 15, 165),
      line("Inverter 5 kW", "Inverter Direct", "ea", 1, 1150),
      line("Mounting rail kit", "Solar Wholesale", "kit", 4, 120),
      line("DC isolator", "Trade Electrical", "ea", 2, 48),
      line("Cabling and conduit", "Trade Electrical", "m", 40, 6.5),
      line("Installation labour", LABOUR_SUPPLIER, "day", 2, 680),
    ],
  },
  {
    key: "solarBattery",
    label: "6.6 kW solar + 10 kWh battery",
    quote: 17900,
    lines: [
      line("Solar panel 440 W", "Solar Wholesale", "ea", 15, 165),
      line("Hybrid inverter 5 kW", "Inverter Direct", "ea", 1, 1150),
      line("Battery 10 kWh", "Inverter Direct", "ea", 1, 5200),
      line("Backup gateway", "Inverter Direct", "ea", 1, 890),
      line("Mounting rail kit", "Solar Wholesale", "kit", 4, 120),
      line("DC isolator", "Trade Electrical", "ea", 2, 48),
      line("Cabling and conduit", "Trade Electrical", "m", 40, 6.5),
      line("Installation labour", LABOUR_SUPPLIER, "day", 3, 680),
    ],
  },
  {
    key: "commercial30",
    label: "30 kW commercial solar",
    quote: 33500,
    lines: [
      line("Solar panel 440 W", "Solar Wholesale", "ea", 68, 165),
      line("Inverter 30 kW", "Inverter Direct", "ea", 1, 4300),
      line("Mounting rail kit", "Solar Wholesale", "kit", 17, 120),
      line("DC isolator", "Trade Electrical", "ea", 6, 48),
      line("Cabling and conduit", "Trade Electrical", "m", 180, 6.5),
      line("Installation labour", LABOUR_SUPPLIER, "day", 6, 680),
    ],
  },
  { key: "blank", label: "Blank BOQ", quote: "", lines: [] },
];

// Extras the chart names, with a default cost and sell price ex GST.
export const EXTRAS = [
  { name: "Cabling (per metre)", cost: 8, price: 16 },
  { name: "Backup", cost: 420, price: 690 },
  { name: "Canopy", cost: 180, price: 320 },
  { name: "Smoke sensor", cost: 65, price: 140 },
  { name: "Fireproof panel", cost: 110, price: 210 },
  { name: "Other", cost: 0, price: 0 },
];

export const LENDERS = ["Brighte", "Other lender"];
export const CHANNELS = ["SMS", "Email", "WhatsApp"];

export const WARRANTY_DOCS = ["Panel warranty", "Inverter warranty", "Battery warranty (if fitted)", "Workmanship warranty", "How to register guide"];
