// Dependency-free A4 PDF in Courier (fixed width, so columns cannot overlap).
const W = [4, 16, 16, 16, 5, 25, 12, 13];
const money = (n: number) => "Rs. " + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 });
const wrap = (s: string, w: number) => {
  const out = [""];
  for (const word of String(s).split(" ")) {
    const last = out[out.length - 1];
    if ((last + " " + word).trim().length <= w) out[out.length - 1] = (last + " " + word).trim();
    else out.push(...(word.match(new RegExp(`.{1,${w}}`, "g")) ?? []));
  }
  return out.filter(Boolean);
};
const row = (cells: string[]) => {
  const c = cells.map((v, i) => wrap(v, W[i]));
  return Array.from({ length: Math.max(1, ...c.map((x) => x.length)) }, (_, l) => c.map((x, i) => (x[l] ?? "").padEnd(W[i])).join(" "));
};

export function invoicePdf(inv: any): Uint8Array<ArrayBuffer> {
  const b = inv.business, head = row(["S.No", "Doctor Name", "Patient Name", "Case Type", "Units", "Selected Teeth", "Rate", "Amount"]);
  const pages: string[][] = [[]];
  const add = (lines: string[], table = false) => {
    if (pages[pages.length - 1].length + lines.length > 68) pages.push(table ? [...head, "-".repeat(114)] : []);
    pages[pages.length - 1].push(...lines);
  };
  const text = (s: string) => add(wrap(s, 114));
  [b["Business name"], b["Mobile number"], b["Gmail"], b["Address"]].filter(Boolean).forEach(text);
  text(" "); add([" "]);
  text(`Clinic: ${inv.clinic_name}`);
  text(`Doctor: ${[...new Set(inv.invoice_items.map((i: any) => i.doctor_name))].join(", ")}`);
  text(`Billing month: ${inv.bill_month.slice(0, 7)}    Bill date: ${new Date(inv.created_at).toLocaleDateString("en-IN")}`);
  add([" ", ...head, "-".repeat(114)]);
  inv.invoice_items.forEach((i: any, n: number) =>
    add(row([String(n + 1), i.doctor_name, i.patient_name, i.case_type, String(i.units), i.selected_teeth.join(" "), money(i.rate), money(i.amount)]), true));
  add([" ", `Subtotal: ${money(inv.subtotal)}`, `Discount: ${money(inv.discount)}`, `Grand Total: ${money(inv.total)}`, `Payment status: ${inv.status}`, " "]);
  ["GPay number", "Bank name", "Branch", "IFSC code", "Account number"].forEach((f) => text(`${f}: ${b[f] ?? ""}`));
  add([" ", "Thank you for choosing SPM DENTAL CARE!"]);

  const esc = (s: string) => s.replace(/[^\x20-\x7e]/g, "?").replace(/[\\()]/g, "\\$&");
  const objs = ["<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>"];
  pages.forEach((p, i) => {
    const s = `BT /F1 7.5 Tf 11 TL 40 800 Td ${p.map((l) => `(${esc(l)}) Tj T*`).join(" ")} ET`;
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
      `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
  });
  let out = "%PDF-1.4\n";
  const at = objs.map((o, i) => { const n = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return n; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return new TextEncoder().encode(out);
}
