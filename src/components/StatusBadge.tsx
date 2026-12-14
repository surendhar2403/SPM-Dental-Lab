import type { CaseStatus } from "@/types/case";

const STYLES: Record<CaseStatus, { badge: string; dot: string }> = {
  Pending: { badge: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  Completed: { badge: "bg-teal-50 text-teal-800 ring-teal-200", dot: "bg-teal-600" },
};

export default function StatusBadge({ status }: { status: CaseStatus }) {
  const style = STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
