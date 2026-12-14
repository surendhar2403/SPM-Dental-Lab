export const CASE_TYPES = ["PFM", "Zirconia", "Premium Zirconia", "CD", "RPD"] as const;
export type CaseType = (typeof CASE_TYPES)[number];

export const CASE_STATUSES = ["Pending", "Completed"] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

export const CASE_TYPE_LABELS: Record<CaseType, string> = {
  PFM: "Porcelain fused to metal",
  Zirconia: "Zirconia crown or bridge",
  "Premium Zirconia": "Premium zirconia crown or bridge",
  CD: "Complete denture",
  RPD: "Removable partial denture",
};

/** A case as stored and displayed. Timestamps are ISO 8601 strings. */
export interface LabCase {
  id: string;
  caseNo: number;
  clinicName: string;
  doctorName: string;
  patientName: string;
  caseType: CaseType;
  units: number;
  selectedTeeth: string[];
  status: CaseStatus;
  receivedAt: string;
  completedAt: string | null;
}

/** What the form collects. Dates are never entered by hand. */
export interface CaseInput {
  clinicName: string;
  doctorName: string;
  patientName: string;
  caseType: CaseType;
  units: number;
  selectedTeeth: string[];
  status: CaseStatus;
}
