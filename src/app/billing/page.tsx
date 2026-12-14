"use client";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { inr, monthRange, subtotal, type Item } from "@/lib/billing";
import InvoiceActions from "@/components/InvoiceActions";
import { CASE_TYPES } from "@/types/case";

const FIELDS = ["Business name", "Mobile number", "Gmail", "Address", "GPay number", "Bank name", "Branch", "IFSC code", "Account number"];
const box = "rounded border p-1.5";
const btn = "rounded bg-teal-700 px-3 py-1.5 text-white disabled:opacity-50";
const monthName = (d: string) => new Date(d).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

export default function Billing() {
  const sb = getSupabase();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [cases, setCases] = useState<any[]>([]);
  const [rates, setRates] = useState<Record<string, number>>({});
  const [clinic, setClinic] = useState("");
  const [items, setItems] = useState<(Item & { on: boolean })[]>([]);
  const [discount, setDiscount] = useState(0);
  const [bills, setBills] = useState<any[]>([]);
  const [open, setOpen] = useState<any>(null);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const key = (s: string) => s.trim().toLowerCase();

  const load = useCallback(async () => {
    if (!sb) return;
    const { from, to } = monthRange(month);
    const [c, p, b, s] = await Promise.all([
      sb.from("dental_cases").select("*").eq("status", "Completed").gte("completed_at", from).lt("completed_at", to),
      sb.from("case_prices").select("*"),
      sb.from("invoices").select("*, invoice_items(*)").order("created_at", { ascending: false }),
      sb.from("business_settings").select("data").single(),
    ]);
    setMsg((c.error || p.error || b.error || s.error)?.message ?? "");
    setCases(c.data ?? []);
    setRates(Object.fromEntries((p.data ?? []).map((r) => [r.case_type, Number(r.rate)])));
    setBills(b.data ?? []);
    setSettings(s.data?.data ?? {});
    setClinic(""); setItems([]);
  }, [sb, month]);
  useEffect(() => { load(); }, [load]);

  if (!sb) return <p className="p-6">Billing needs Supabase to be switched on.</p>;

  const clinics = [...new Map(cases.map((c) => [key(c.clinic_name), c.clinic_name as string])).values()];
  const billed = (name: string) => bills.find((b) => key(b.clinic_name) === key(name) && b.bill_month.startsWith(month));
  const chosen = items.filter((i) => i.on);
  const sub = subtotal(chosen);

  function pick(name: string) {
    const existing = name && billed(name);
    if (existing) { alert("A bill already exists for this clinic and month."); setOpen(existing); }
    setClinic(existing ? "" : name); setDiscount(0);
    setItems(existing ? [] : cases.filter((c) => key(c.clinic_name) === key(name)).map((c) => ({
      on: true, case_id: c.id, doctor_name: c.doctor_name, patient_name: c.patient_name, case_type: c.case_type,
      units: c.units, selected_teeth: c.selected_teeth ?? [], rate: rates[c.case_type] ?? 0,
    })));
  }
  const edit = (n: number, patch: Partial<Item & { on: boolean }>) => setItems(items.map((i, k) => (k === n ? { ...i, ...patch } : i)));

  async function generate() {
    if (!chosen.length || chosen.some((i) => !i.doctor_name || !i.patient_name || !Number.isInteger(i.units) || i.units < 1 || !(i.rate > 0)) || discount < 0 || discount > sub)
      return setMsg("Check names, units, rates (RPD needs a rate) and discount.");
    setBusy(true);
    const { error } = await sb!.rpc("create_invoice", { p_clinic: clinic, p_month: `${month}-01`, p_discount: discount, p_items: chosen.map(({ on, ...i }) => i) });
    setBusy(false);
    if (error) return setMsg(error.code === "23505" ? "A bill already exists for this clinic and month." : error.message);
    await load();
  }
  async function refresh() {
    const { data, error } = await sb!.from("invoices").select("*, invoice_items(*)").order("created_at", { ascending: false });
    if (error) return setMsg(error.message);
    setBills(data); setOpen(data.find((x) => x.id === open.id));
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-6 p-4 text-sm">
      <section className="grid gap-3 print:hidden">
        <h1 className="text-xl font-semibold">Monthly billing</h1>
        <p className="text-red-600">{msg}</p>
        <div className="flex flex-wrap gap-2">
          <input type="month" className={box} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
          <select className={box} value={clinic} onChange={(e) => pick(e.target.value)}>
            <option value="">{clinics.length ? "Select clinic" : "No completed cases this month"}</option>
            {clinics.map((c) => <option key={c} value={c}>{c}{billed(c) ? " (billed)" : ""}</option>)}
          </select>
        </div>
        {clinic && (
          <>
            <div className="overflow-x-auto">
              <table>
                <thead><tr>{["", "Doctor", "Patient", "Case type", "Teeth", "Units", "Rate", "Amount"].map((h) => <th key={h} className="p-1 text-left">{h}</th>)}</tr></thead>
                <tbody>
                  {items.map((i, n) => (
                    <tr key={n}>
                      <td><input type="checkbox" checked={i.on} onChange={(e) => edit(n, { on: e.target.checked })} /></td>
                      <td><input className={box} value={i.doctor_name} onChange={(e) => edit(n, { doctor_name: e.target.value })} /></td>
                      <td><input className={box} value={i.patient_name} onChange={(e) => edit(n, { patient_name: e.target.value })} /></td>
                      <td><select className={box} value={i.case_type} onChange={(e) => edit(n, { case_type: e.target.value, rate: rates[e.target.value] ?? 0 })}>{CASE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></td>
                      <td><input className={box} defaultValue={i.selected_teeth.join(" ")} onBlur={(e) => { const t = e.target.value.split(/\s+/).filter(Boolean); edit(n, t.length ? { selected_teeth: t, units: t.length } : { selected_teeth: t }); }} /></td>
                      <td><input type="number" min={1} className={`${box} w-16`} value={i.units} readOnly={i.selected_teeth.length > 0} onChange={(e) => edit(n, { units: Number(e.target.value) })} /></td>
                      <td><input type="number" min={0} className={`${box} w-24`} value={i.rate} onChange={(e) => edit(n, { rate: Number(e.target.value) })} /></td>
                      <td className="p-1">{inr(i.units * i.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <label>Discount ₹ <input type="number" min={0} className={box} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></label>
            <p>Subtotal {inr(sub)} · <b>Grand total {inr(sub - discount)}</b></p>
            <button className={`${btn} justify-self-start`} disabled={busy} onClick={generate}>Generate Bill</button>
          </>
        )}
        <h2 className="font-semibold">Bill history</h2>
        {!bills.length && <p>No bills yet.</p>}
        {bills.map((b) => (
          <button key={b.id} className="text-left underline" onClick={() => setOpen(b)}>
            {b.clinic_name} · {monthName(b.bill_month)} · {inr(b.total)} · generated {new Date(b.created_at).toLocaleDateString("en-IN")} · {b.status}
          </button>
        ))}
        <details>
          <summary className="cursor-pointer font-semibold">Business and payment settings</summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {FIELDS.map((f) => <label key={f}>{f}<input className={`${box} block w-full`} value={settings[f] ?? ""} onChange={(e) => setSettings({ ...settings, [f]: e.target.value })} /></label>)}
          </div>
          <button className={`${btn} mt-2`} onClick={async () => { const { error } = await sb.from("business_settings").update({ data: settings }).eq("id", 1); setMsg(error?.message ?? "Settings saved."); }}>Save settings</button>
        </details>
      </section>

      {open && (
        <article className="grid gap-3 bg-white p-4 text-black print:p-0">
          <header className="text-center">
            <h2 className="text-2xl font-bold">{open.business["Business name"]}</h2>
            <p>{["Mobile number", "Gmail", "Address"].map((f) => open.business[f]).filter(Boolean).join(" · ")}</p>
          </header>
          <p>Clinic: {open.clinic_name}<br />Doctor: {[...new Set(open.invoice_items.map((i: any) => i.doctor_name))].join(", ")}<br />Billing month: {monthName(open.bill_month)}<br />Bill date: {new Date(open.created_at).toLocaleDateString("en-IN")}</p>
          <table className="w-full border-collapse text-xs [&_td]:border [&_td]:p-1 [&_th]:border [&_th]:p-1 [&_tr]:break-inside-avoid">
            <thead><tr>{["S.No", "Doctor Name", "Patient Name", "Case Type", "Units", "Selected Teeth", "Rate", "Amount"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{open.invoice_items.map((i: any, n: number) => (
              <tr key={i.id}><td>{n + 1}</td><td>{i.doctor_name}</td><td>{i.patient_name}</td><td>{i.case_type}</td><td>{i.units}</td><td>{i.selected_teeth.join(" · ")}</td><td>{inr(i.rate)}</td><td>{inr(i.amount)}</td></tr>
            ))}</tbody>
          </table>
          <p className="text-right">Subtotal {inr(open.subtotal)}<br />Discount {inr(open.discount)}<br /><b>Grand Total {inr(open.total)}</b><br />Payment status: {open.status}</p>
          <p>{FIELDS.slice(4).map((f) => <span key={f} className="block">{f}: {open.business[f]}</span>)}</p>
          <p className="text-center">Thank you for choosing SPM DENTAL CARE!</p>
          <InvoiceActions key={open.id} invoice={open} onChange={refresh} />
        </article>
      )}
    </main>
  );
}
