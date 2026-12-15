// Which screen each step opens. Step keys are in constants/stages.js.

import ApprovalsStep from "@/features/procurement/ApprovalsStep";
import BoqStep from "@/features/procurement/BoqStep";
import GreenDealStep from "@/features/procurement/GreenDealStep";
import MatchingStep from "@/features/procurement/MatchingStep";
import OrdersStep from "@/features/procurement/OrdersStep";
import VariationStep from "@/features/procurement/VariationStep";
import ChecklistStep from "@/features/construction/ChecklistStep";
import CrewStep from "@/features/construction/CrewStep";
import CustomerStep from "@/features/construction/CustomerStep";
import ExtrasStep from "@/features/construction/ExtrasStep";
import HandoverStep from "@/features/construction/HandoverStep";
import InstallStep from "@/features/construction/InstallStep";
import LockStep from "@/features/construction/LockStep";
import ApplyCcewStep from "@/features/invoicing/ApplyCcewStep";
import CompletionStep from "@/features/invoicing/CompletionStep";
import InvoiceStep from "@/features/invoicing/InvoiceStep";
import PaymentStep from "@/features/invoicing/PaymentStep";
import ReceivedStep from "@/features/invoicing/ReceivedStep";
import StcStep from "@/features/invoicing/StcStep";
import VariationOrdersStep from "@/features/invoicing/VariationOrdersStep";
import CostStep from "@/features/dlp/CostStep";
import IntakeStep from "@/features/dlp/IntakeStep";
import ManufacturerStep from "@/features/dlp/ManufacturerStep";
import NatureStep from "@/features/dlp/NatureStep";
import OutcomeStep from "@/features/dlp/OutcomeStep";
import ResolverStep from "@/features/dlp/ResolverStep";
import TechnicianStep from "@/features/dlp/TechnicianStep";
import ComplaintsStep from "@/features/referrals/ComplaintsStep";
import FeedbackStep from "@/features/referrals/FeedbackStep";
import ReadyStep from "@/features/referrals/ReadyStep";
import ReferralsStep from "@/features/referrals/ReferralsStep";
import CcewSharedStep from "@/features/warranty/CcewSharedStep";
import DocumentsStep from "@/features/warranty/DocumentsStep";
import RegistrationStep from "@/features/warranty/RegistrationStep";
import StorageStep from "@/features/warranty/StorageStep";

export const STEP_SCREENS = {
  boq: BoqStep,
  matching: MatchingStep,
  variation: VariationStep,
  approvals: ApprovalsStep,
  orders: OrdersStep,
  greenDeal: GreenDealStep,

  crew: CrewStep,
  customer: CustomerStep,
  lock: LockStep,
  handover: HandoverStep,
  boqSignoff: ChecklistStep,
  tools: ChecklistStep,
  swms: ChecklistStep,
  install: InstallStep,
  extras: ExtrasStep,
  labelling: ChecklistStep,
  commissioning: ChecklistStep,
  greenDealPhotos: ChecklistStep,
  cleanup: ChecklistStep,

  completion: CompletionStep,
  variationOrders: VariationOrdersStep,
  payment: PaymentStep,
  stc: StcStep,
  invoice: InvoiceStep,
  received: ReceivedStep,
  ccew: ApplyCcewStep,

  ccewShared: CcewSharedStep,
  documents: DocumentsStep,
  registration: RegistrationStep,
  storage: StorageStep,

  operational: ReadyStep,
  warrantyDone: ReadyStep,
  paid: ReadyStep,
  complaints: ComplaintsStep,
  feedback: FeedbackStep,
  referrals: ReferralsStep,

  intake: IntakeStep,
  nature: NatureStep,
  resolver: ResolverStep,
  technician: TechnicianStep,
  manufacturer: ManufacturerStep,
  outcome: OutcomeStep,
  cost: CostStep,
};
