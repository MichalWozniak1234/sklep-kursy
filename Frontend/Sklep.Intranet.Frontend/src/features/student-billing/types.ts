export interface TuitionRate {
  id: number;
  studyPlanId: number;
  monthlyGrossAmount: number;
  currency: string;
  validFrom: string;
  validTo: string | null;
  changeReason: string;
}

export interface BillingAgreement {
  id: number;
  studentProfileId: number;
  studyPlanId: number;
  studyPlanName: string;
  installmentCount: number;
  firstBillingMonth: string;
  dueDayOfMonth: number;
  endDate: string | null;
  status: number;
  payerName: string;
  payerNip: string;
  payerAddress: string;
  payerEmail: string;
}

export interface BillingCharge {
  id: number;
  billingPeriod: string;
  dueDate: string;
  finalAmount: number;
  currency: string;
  status: number;
  statusLabel: string;
}

export interface StudentBilling {
  amountDue: number;
  overdueAmount: number;
  totalPaid: number;
  charges: BillingCharge[];
}

export interface DiscountRequestAdmin {
  id: number;
  studentProfileId: number;
  studentName: string;
  agreementId: number;
  category: number;
  justification: string;
  requestedType: number;
  requestedValue: number;
  requestedValidFrom: string;
  requestedValidTo: string | null;
  status: number;
  statusLabel: string;
  approvedType: number | null;
  approvedValue: number | null;
  approvedValidFrom: string | null;
  approvedValidTo: string | null;
  decisionComment: string;
  hasAttachment: boolean;
}
