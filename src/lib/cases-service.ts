import type { CaseInput, CaseStatus, CaseType, LabCase } from "@/types/case";
import { SAMPLE_CASES } from "@/lib/sample-data";
import { getSupabase } from "@/lib/supabase";

/**
 * Data access for cases. The UI only talks to these three functions.
 * - Without Supabase credentials they work on in-memory sample data.
 * - With NEXT_PUBLIC_USE_SUPABASE=true they read and write the `dental_cases` table
 *   (see supabase/schema.sql).
 */

const TABLE = "dental_cases";

// ---------- Sample (in-memory) mode ----------

let sampleStore: LabCase[] = [...SAMPLE_CASES];

function nextCaseNo(): number {
  return sampleStore.reduce((max, c) => Math.max(max, c.caseNo), 1000) + 1;
}

/** Completed date follows status: set when completed, cleared when reopened. */
function resolveCompletedAt(previous: LabCase | null, status: CaseStatus): string | null {
  if (status === "Pending") return null;
  if (previous && previous.status === "Completed") return previous.completedAt;
  return new Date().toISOString();
}

// ---------- Supabase mode ----------

interface CaseRow {
  id: string;
  case_no: number;
  clinic_name: string;
  doctor_name: string;
  patient_name: string;
  case_type: CaseType;
  units: number;
  selected_teeth: string[] | null;
  status: CaseStatus;
  received_at: string;
  completed_at: string | null;
}

function fromRow(row: CaseRow): LabCase {
  return {
    id: row.id,
    caseNo: row.case_no,
    clinicName: row.clinic_name,
    doctorName: row.doctor_name,
    patientName: row.patient_name,
    caseType: row.case_type,
    units: row.units,
    selectedTeeth: row.selected_teeth ?? [],
    status: row.status,
    receivedAt: row.received_at,
    completedAt: row.completed_at,
  };
}

function toRow(input: CaseInput) {
  // received_at and completed_at are handled by the database.
  return {
    clinic_name: input.clinicName,
    doctor_name: input.doctorName,
    patient_name: input.patientName,
    case_type: input.caseType,
    units: input.units,
    selected_teeth: input.selectedTeeth,
    status: input.status,
  };
}

// ---------- Public API ----------

export async function listCases(): Promise<LabCase[]> {
  const supabase = getSupabase();
  if (!supabase) return [...sampleStore];

  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("received_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as CaseRow[]).map(fromRow);
}

export async function createCase(input: CaseInput): Promise<LabCase> {
  const supabase = getSupabase();
  if (!supabase) {
    const now = new Date().toISOString();
    const created: LabCase = {
      ...input,
      id: `case-${Date.now()}`,
      caseNo: nextCaseNo(),
      receivedAt: now,
      completedAt: input.status === "Completed" ? now : null,
    };
    sampleStore = [created, ...sampleStore];
    return created;
  }

  const { data, error } = await supabase.from(TABLE).insert(toRow(input)).select().single();
  if (error) throw new Error(error.message);
  return fromRow(data as CaseRow);
}

export async function updateCase(existing: LabCase, input: CaseInput): Promise<LabCase> {
  const supabase = getSupabase();
  if (!supabase) {
    const updated: LabCase = {
      ...existing,
      ...input,
      completedAt: resolveCompletedAt(existing, input.status),
    };
    sampleStore = sampleStore.map((c) => (c.id === existing.id ? updated : c));
    return updated;
  }

  const { data, error } = await supabase
    .from(TABLE)
    .update(toRow(input))
    .eq("id", existing.id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return fromRow(data as CaseRow);
}
