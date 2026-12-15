// What a job costs and earns. Every amount is ex GST unless it says otherwise.

import { LABOUR_SUPPLIER } from "@/constants/reference";
import { complaintScopes } from "@/constants/stages";

export const num = (value) => Number(value) || 0;
const cents = (value) => Math.round(value * 100) / 100;
const sum = (list, pick) => cents(list.reduce((total, entry) => total + pick(entry), 0));
const filled = (value) => value !== "" && value !== null && value !== undefined;

// ---- Procurement -------------------------------------------------------------

export const mismatchedLines = (job) => job.boq.filter((line) => num(line.proposalQty) !== num(line.siteQty));
export const proposalCost = (job) => sum(job.boq, (line) => num(line.proposalQty) * num(line.proposalCost));
export const supplierCost = (job) => sum(job.boq, (line) => num(line.siteQty) * num(line.quotedCost));
export const allPriced = (job) => job.boq.length > 0 && job.boq.every((line) => filled(line.quotedCost));

/** Signed % from the proposal cost, or null until every line has a supplier price. */
export function variationPct(job) {
  if (!allPriced(job)) return null;
  const base = proposalCost(job);
  if (!base) return supplierCost(job) ? 100 : 0;
  return ((supplierCost(job) - base) / base) * 100;
}

const THRESHOLD = 5;

/**
 * Who has to approve a price variation. A saving counts the same as an
 * increase, and exactly 5% goes to the owner too, as in prestige-fe.
 */
export function variationTier(job) {
  const pct = variationPct(job);
  if (pct === null) return null;
  const size = Math.abs(pct);
  if (size < 0.005) return { key: "none", label: "No variation", tone: "success", approvers: [] };
  if (size < THRESHOLD) return { key: "below", label: "Below 5%", tone: "warning", approvers: ["Sales manager"] };
  return { key: "above", label: "5% or more", tone: "danger", approvers: ["Owner", "Sales manager"] };
}

/** One purchase order per supplier. Labour is booked, not ordered. */
export function supplierOrders(job) {
  const suppliers = [...new Set(job.boq.map((line) => line.supplier.trim()))].filter((name) => name !== LABOUR_SUPPLIER);
  return suppliers.map((supplier, index) => {
    const lines = job.boq.filter((line) => line.supplier.trim() === supplier && num(line.siteQty) > 0);
    return { supplier, number: `${job.number}-PO${index + 1}`, lines, total: sum(lines, (line) => num(line.siteQty) * num(line.quotedCost)) };
  }).filter((order) => order.lines.length);
}

// ---- Variations and invoicing --------------------------------------------------

/** Extras quoted on site plus any order added at invoicing: [{ number, description, price, cost }]. */
export function variationOrders(job) {
  const site = job.steps.construction.extras?.quote;
  return [...(site ? [site] : []), ...(job.steps.invoicing.variationOrders?.orders ?? [])];
}

export function invoiceTotals(job) {
  const main = num(job.quote);
  const variations = sum(variationOrders(job), (order) => num(order.price));
  const subtotal = cents(main + variations);
  const gst = cents(subtotal * 0.1);
  return { main, variations, subtotal, gst, total: cents(subtotal + gst) };
}

export const PAYMENT_TYPES = {
  cash: { label: "Cash", hint: "Full payment by the client" },
  bank: { label: "Bank transfer", hint: "Full payment by the client" },
  loan_full: { label: "Full loan", hint: "Interest-free, paid by the loan company" },
  loan_partial: { label: "Partial loan", hint: "Loan company and client each pay a part" },
};

export const isLoan = (job) => String(job.steps.invoicing.payment?.type ?? "").startsWith("loan");

/** Who gets invoiced, and for how much (inc GST). */
export function invoicesFor(job) {
  const payment = job.steps.invoicing.payment ?? {};
  const { total } = invoiceTotals(job);
  const client = (amount, index) => ({ number: `INV-${job.number}-${index}`, to: job.customer, kind: "client", amount });
  if (!isLoan(job)) return [client(total, 1)];
  const loan = payment.type === "loan_partial" ? num(payment.loanAmount) : total;
  const lender = { number: `INV-${job.number}-1`, to: payment.lender, kind: "lender", amount: loan };
  return payment.type === "loan_partial" ? [lender, client(cents(total - loan), 2)] : [lender];
}

export const paymentsOf = (job) => job.steps.invoicing.received?.payments ?? [];
export const balanceOwing = (job) => cents(invoiceTotals(job).total - sum(paymentsOf(job), (payment) => num(payment.amount)));

// ---- Complaints ------------------------------------------------------------------

/** What resolving the job's complaints has cost. */
export const complaintCosts = (job) => sum(complaintScopes(job), (scope) => num(job.steps[scope].cost?.total));

// ---- Margin --------------------------------------------------------------------

/** Base price, supplier-quoted and final margin. A margin is null until its costs are known. */
export function marginsOf(job) {
  const margin = (revenue, cost) => (revenue ? { revenue, cost, profit: cents(revenue - cost), pct: ((revenue - cost) / revenue) * 100 } : null);
  const quoted = allPriced(job) ? supplierCost(job) : null;
  const extras = sum(variationOrders(job), (order) => num(order.cost));
  const crew = job.steps.construction.crew;
  const external = crew?.done && crew.type === "external" ? num(crew.extraCost) : 0;
  return {
    base: margin(num(job.quote), proposalCost(job)),
    quoted: quoted === null ? null : margin(num(job.quote), quoted),
    final: quoted === null ? null : margin(invoiceTotals(job).subtotal, cents(quoted + extras + external + complaintCosts(job))),
  };
}
