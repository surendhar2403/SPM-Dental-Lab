"use client";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { invoicePdf } from "@/lib/pdf";
import { inr } from "@/lib/billing";
import { CASE_TYPES } from "@/types/case";

export default function InvoiceActions({ invoice, onChange }: { invoice: any; onChange: () => Promise<void> }) {
  const sb = getSupabase()!;
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [payments, setPayments] = useState<any[]>([]);
  const [draft, setDraft] = useState<any>(null);
  const box = "rounded border p-1.5", btn = "rounded bg-teal-700 px-3 py-1.5 text-white disabled:opacity-50";
  const load = useCallback(async () => {
    const r = await sb.from("payments").select("*").eq("invoice_id", invoice.id).order("paid_on");
    setPayments(r.data ?? []); if (r.error) setMsg(r.error.message);
  }, [sb, invoice.id]);
  useEffect(() => { setDraft(null); load(); }, [load]);

  const file = () => new File([invoicePdf(invoice)], `${invoice.clinic_name}-${invoice.bill_month.slice(0, 7)}.pdf`, { type: "application/pdf" });
  function download() {
    const f = file(), a = document.createElement("a");
    a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const note = `Dear ${invoice.clinic_name}, your ${invoice.bill_month.slice(0, 7)} bill from SPM DENTAL CARE is ${inr(invoice.total)}.`;
  async function share() {
    const f = file();
    if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], text: note }).catch(() => {});
    download();
    window.open(`https://wa.me/${phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(note)}`, "_blank");
    setMsg("PDF downloaded. Attach it in the WhatsApp chat and press send.");
  }
  async function run(q: PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    const { error } = await q;
    setMsg(error?.message ?? "Saved.");
    if (!error) { setDraft(null); await load(); await onChange(); }
    setBusy(false);
  }
  const set = (n: number, p: object) => setDraft({ ...draft, items: draft.items.map((i: any, k: number) => (k === n ? { ...i, ...p } : i)) });

  return (
    <div className="grid gap-3 print:hidden">
      <p className="text-red-600">{msg}</p>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={download}>Download PDF</button>
        <button className={btn} onClick={() => window.print()}>Print</button>
        <input className={box} placeholder="WhatsApp number (if no file sharing)" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button className={btn} onClick={share}>Share on WhatsApp</button>
        <button className="underline" onClick={() => setDraft({ discount: invoice.discount, items: invoice.invoice_items })}>Edit invoice</button>
      </div>
      {draft && (
        <div className="grid gap-2">
          {draft.items.map((i: any, n: number) => (
            <div key={i.id} className="flex flex-wrap gap-1">
              <input aria-label="Doctor" className={box} value={i.doctor_name} onChange={(e) => set(n, { doctor_name: e.target.value })} />
              <input aria-label="Patient" className={box} value={i.patient_name} onChange={(e) => set(n, { patient_name: e.target.value })} />
              <select aria-label="Case type" className={box} value={i.case_type} onChange={(e) => set(n, { case_type: e.target.value })}>{CASE_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
              <input aria-label="Teeth" className={box} defaultValue={i.selected_teeth.join(" ")} onBlur={(e) => { const t = e.target.value.split(/\s+/).filter(Boolean); set(n, { selected_teeth: t, ...(t.length ? { units: t.length } : {}) }); }} />
              <input aria-label="Units" type="number" className={`${box} w-16`} value={i.units} readOnly={i.selected_teeth.length > 0} onChange={(e) => set(n, { units: Number(e.target.value) })} />
              <input aria-label="Rate" type="number" className={`${box} w-24`} value={i.rate} onChange={(e) => set(n, { rate: Number(e.target.value) })} />
              <button className="underline" onClick={() => setDraft({ ...draft, items: draft.items.filter((_: any, k: number) => k !== n) })}>Remove</button>
            </div>
          ))}
          <label>Discount <input type="number" className={box} value={draft.discount} onChange={(e) => setDraft({ ...draft, discount: Number(e.target.value) })} /></label>
          <button className={btn} disabled={busy} onClick={() => run(sb.rpc("update_invoice", { p_id: invoice.id, p_discount: draft.discount, p_items: draft.items }))}>Save invoice</button>
        </div>
      )}
      <h3 className="font-semibold">Payments · paid {inr(invoice.paid)} · due {inr(invoice.total - invoice.paid)}</h3>
      {payments.map((p) => <p key={p.id}>{p.paid_on} · {inr(p.amount)} · {p.method} {p.notes}</p>)}
      <form className="flex flex-wrap gap-2" onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget, d = Object.fromEntries(new FormData(form));
        run(sb.from("payments").insert({ ...d, invoice_id: invoice.id })).then(() => form.reset());
      }}>
        <input name="paid_on" type="date" required className={box} />
        <input name="amount" type="number" min="0.01" step="0.01" required placeholder="Amount" className={box} />
        <select name="method" className={box}>{["Cash", "GPay", "Bank transfer", "Cheque"].map((m) => <option key={m}>{m}</option>)}</select>
        <input name="notes" placeholder="Notes" className={box} />
        <button className={btn} disabled={busy}>Add payment</button>
      </form>
    </div>
  );
}
