"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { monthRange } from "@/lib/billing";

export default function BillingReminder() {
  const [due, setDue] = useState<string[]>([]);
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    const now = new Date(Date.now() + 19800000); // India time
    const y = now.getUTCFullYear(), m = now.getUTCMonth(), d = now.getUTCDate();
    const months = [new Date(Date.UTC(y, m - 1, 1))];
    if (d >= new Date(Date.UTC(y, m + 1, 0)).getUTCDate() - 2) months.push(new Date(Date.UTC(y, m, 1)));
    Promise.all(months.map(async (x) => {
      const month = x.toISOString().slice(0, 7), { from, to } = monthRange(month);
      const [c, b] = await Promise.all([
        sb.from("dental_cases").select("clinic_name").eq("status", "Completed").gte("completed_at", from).lt("completed_at", to),
        sb.from("invoices").select("clinic_name").eq("bill_month", `${month}-01`),
      ]);
      if (c.error || b.error) return [];
      const done = new Set(b.data.map((r) => r.clinic_name.trim().toLowerCase()));
      return [...new Map(c.data.map((r) => [r.clinic_name.trim().toLowerCase(), r.clinic_name])).entries()]
        .filter(([k]) => !done.has(k)).map(([, name]) => `${name} (${month})`);
    })).then((r) => setDue(r.flat()));
  }, []);
  if (!due.length) return null;
  return (
    <div role="status" className="m-3 rounded-lg bg-amber-100 p-3 text-sm">
      <b>Month-end billing reminder: Generate bills for completed cases.</b> {due.join(", ")} · <a className="underline" href="/billing">Open billing</a>
    </div>
  );
}
