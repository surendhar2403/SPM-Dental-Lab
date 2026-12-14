import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: number;
  note: string;
  accent: string;
  children?: ReactNode;
}

export default function StatCard({ label, value, note, accent, children }: StatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-white p-5 shadow-panel ring-1 ring-ink-900/5">
      <span className={`absolute inset-y-0 left-0 w-1 ${accent}`} aria-hidden="true" />
      <p className="text-sm font-medium text-ink-600">{label}</p>
      <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-ink-900">{value}</p>
      <p className="mt-1 text-sm text-ink-600/80">{note}</p>
      {children}
    </div>
  );
}
