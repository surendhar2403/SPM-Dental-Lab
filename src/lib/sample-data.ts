import type { LabCase } from "@/types/case";

const BASE_CASES: Omit<LabCase, "selectedTeeth">[] = [
  { id: "s-1012", caseNo: 1012, clinicName: "Smile Craft Dental", doctorName: "Dr. Ananya Rao", patientName: "Karthik Subramanian", caseType: "Zirconia", units: 4, status: "Pending", receivedAt: "2026-12-13T09:40:00+05:30", completedAt: null },
  { id: "s-1011", caseNo: 1011, clinicName: "Dental Arts Clinic", doctorName: "Dr. Imran Sheikh", patientName: "Meera Nair", caseType: "PFM", units: 3, status: "Pending", receivedAt: "2026-12-12T16:15:00+05:30", completedAt: null },
  { id: "s-1010", caseNo: 1010, clinicName: "SPM Dental Care", doctorName: "Dr. Saji", patientName: "Arjun Pillai", caseType: "CD", units: 2, status: "Pending", receivedAt: "2026-12-12T11:05:00+05:30", completedAt: null },
  { id: "s-1009", caseNo: 1009, clinicName: "Smile Craft Dental", doctorName: "Dr. Ananya Rao", patientName: "Lakshmi Venkat", caseType: "Zirconia", units: 2, status: "Completed", receivedAt: "2026-12-09T10:30:00+05:30", completedAt: "2026-12-12T17:20:00+05:30" },
  { id: "s-1008", caseNo: 1008, clinicName: "Bright Roots Dental", doctorName: "Dr. Farhan Ali", patientName: "Suresh Babu", caseType: "RPD", units: 6, status: "Pending", receivedAt: "2026-12-10T14:50:00+05:30", completedAt: null },
  { id: "s-1007", caseNo: 1007, clinicName: "Dental Arts Clinic", doctorName: "Dr. Imran Sheikh", patientName: "Divya Menon", caseType: "PFM", units: 5, status: "Completed", receivedAt: "2026-12-08T12:10:00+05:30", completedAt: "2026-12-11T15:45:00+05:30" },
  { id: "s-1006", caseNo: 1006, clinicName: "SPM Dental Care", doctorName: "Dr. Saji", patientName: "Rahul Krishnan", caseType: "Zirconia", units: 1, status: "Completed", receivedAt: "2026-12-07T09:00:00+05:30", completedAt: "2026-12-10T13:30:00+05:30" },
  { id: "s-1005", caseNo: 1005, clinicName: "Bright Roots Dental", doctorName: "Dr. Farhan Ali", patientName: "Nandini Iyer", caseType: "CD", units: 2, status: "Completed", receivedAt: "2026-12-05T15:25:00+05:30", completedAt: "2026-12-09T11:10:00+05:30" },
  { id: "s-1004", caseNo: 1004, clinicName: "Smile Craft Dental", doctorName: "Dr. Priya Raman", patientName: "Vignesh Kumar", caseType: "PFM", units: 3, status: "Completed", receivedAt: "2026-12-04T10:00:00+05:30", completedAt: "2026-12-08T16:05:00+05:30" },
  { id: "s-1003", caseNo: 1003, clinicName: "Green Valley Dental", doctorName: "Dr. Priya Raman", patientName: "Anitha George", caseType: "RPD", units: 4, status: "Pending", receivedAt: "2026-12-03T13:40:00+05:30", completedAt: null },
  { id: "s-1002", caseNo: 1002, clinicName: "Green Valley Dental", doctorName: "Dr. Naveen Chandran", patientName: "Mohammed Rafi", caseType: "Zirconia", units: 3, status: "Completed", receivedAt: "2026-12-02T09:20:00+05:30", completedAt: "2026-12-06T14:15:00+05:30" },
  { id: "s-1001", caseNo: 1001, clinicName: "SPM Dental Care", doctorName: "Dr. Saji", patientName: "Revathi Das", caseType: "PFM", units: 2, status: "Completed", receivedAt: "2026-12-01T11:45:00+05:30", completedAt: "2026-12-05T12:30:00+05:30" },
];

export const SAMPLE_CASES: LabCase[] = BASE_CASES.map((c) => ({ ...c, selectedTeeth: [] }));
