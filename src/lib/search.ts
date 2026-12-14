import type { LabCase } from "@/types/case";

export interface CaseRowData {
  item: LabCase;
  isMatch: boolean;
}

/**
 * Puts cases whose clinic name matches the search first.
 * Every case stays in the list; within each group the newest case comes first.
 */
export function orderByClinicMatch(cases: LabCase[], query: string): CaseRowData[] {
  const q = query.trim().toLowerCase();
  const rows = cases.map((item) => ({
    item,
    isMatch: q !== "" && item.clinicName.toLowerCase().includes(q),
  }));

  return rows.sort((a, b) => {
    if (a.isMatch !== b.isMatch) return a.isMatch ? -1 : 1;
    return new Date(b.item.receivedAt).getTime() - new Date(a.item.receivedAt).getTime();
  });
}
