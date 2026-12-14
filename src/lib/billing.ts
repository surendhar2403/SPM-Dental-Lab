export interface Item { case_id: string; doctor_name: string; patient_name: string; case_type: string; units: number; selected_teeth: string[]; rate: number }
/** Calendar month in India time; end is exclusive. month = "YYYY-MM". */
export function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  const at = (yy: number, mm: number) => new Date(`${yy}-${String(mm).padStart(2, "0")}-01T00:00:00+05:30`).toISOString();
  return { from: at(y, m), to: m === 12 ? at(y + 1, 1) : at(y, m + 1) };
}
export const subtotal = (items: Item[]) => items.reduce((s, i) => s + i.units * i.rate, 0);
export const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
