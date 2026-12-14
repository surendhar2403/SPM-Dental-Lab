import { sortTeeth } from "@/lib/teeth";
import type { CaseRowData } from "@/lib/search";
import type { LabCase } from "@/types/case";
import { CASE_TYPE_LABELS } from "@/types/case";
import { formatDateParts } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import { CheckIcon, PencilIcon } from "@/components/icons";

interface CaseTableProps {
  rows: CaseRowData[];
  query: string;
  busyId: string | null;
  onEdit: (c: LabCase) => void;
  onComplete: (c: LabCase) => void;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  const index = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (index < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-teal-200/70 px-0.5 text-inherit">
        {text.slice(index, index + q.length)}
      </mark>
      {text.slice(index + q.length)}
    </>
  );
}

function DateCell({ iso }: { iso: string | null }) {
  if (!iso) return <span className="text-ink-600/50">Not completed</span>;
  const { date, time } = formatDateParts(iso);
  return (
    <>
      <span className="block text-ink-900">{date}</span>
      <span className="block text-xs text-ink-600/80">{time}</span>
    </>
  );
}

function TypeChip({ caseType }: { caseType: LabCase["caseType"] }) {
  return (
    <span
      title={CASE_TYPE_LABELS[caseType]}
      className="inline-block rounded-md bg-ink-900/5 px-2 py-0.5 text-xs font-semibold text-ink-800"
    >
      {caseType}
    </span>
  );
}

function RowActions({
  item,
  busy,
  onEdit,
  onComplete,
}: {
  item: LabCase;
  busy: boolean;
  onEdit: (c: LabCase) => void;
  onComplete: (c: LabCase) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {item.status === "Pending" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onComplete(item)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-teal-800 ring-1 ring-inset ring-teal-200 transition hover:bg-teal-50 disabled:opacity-50"
        >
          <CheckIcon width={16} height={16} />
          Complete
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => onEdit(item)}
        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-800 ring-1 ring-inset ring-ink-900/10 transition hover:bg-ink-900/5 disabled:opacity-50"
      >
        <PencilIcon width={16} height={16} />
        Edit
      </button>
    </div>
  );
}

export default function CaseTable({ rows, query, busyId, onEdit, onComplete }: CaseTableProps) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[1120px] text-left text-sm">
          <thead>
            <tr className="border-y border-ink-900/10 bg-porcelain/70 text-xs font-semibold text-ink-600">
              <th className="px-5 py-3">Received</th>
              <th className="px-3 py-3">Completed</th>
              <th className="px-3 py-3">Clinic and doctor</th>
              <th className="px-3 py-3">Patient</th>
              <th className="px-3 py-3">Case type</th>
              <th className="px-3 py-3 text-right">Units</th>
              <th className="px-3 py-3">Selected Teeth</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-5 py-3 text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ item, isMatch }) => (
              <tr
                key={item.id}
                className={`border-b border-ink-900/5 align-top transition-colors hover:bg-porcelain/60 ${
                  isMatch ? "bg-teal-50/60" : ""
                }`}
              >
                <td
                  className={`px-5 py-4 ${isMatch ? "shadow-[inset_3px_0_0_0_#0d9488]" : ""}`}
                >
                  <DateCell iso={item.receivedAt} />
                </td>
                <td className="px-3 py-4">
                  <DateCell iso={item.completedAt} />
                </td>
                <td className="px-3 py-4">
                  <span className="block font-medium text-ink-900"><Highlight text={item.clinicName} query={query} /></span>
                  <span className="block text-ink-600">
                    {item.doctorName}
                  </span>
                </td>
                <td className="px-3 py-4">
                  <span className="block font-medium text-ink-900">{item.patientName}</span>
                  <span className="block text-xs text-ink-600/80">Case #{item.caseNo}</span>
                </td>
                <td className="px-3 py-4">
                  <TypeChip caseType={item.caseType} />
                </td>
                <td className="px-3 py-4 text-right font-medium tabular-nums">{item.units}</td>
                <td className="max-w-[14rem] px-3 py-4 tabular-nums">
                  {sortTeeth(item.selectedTeeth).join(" · ") || "—"}
                </td>
                <td className="px-3 py-4">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end">
                    <RowActions
                      item={item}
                      busy={busyId === item.id}
                      onEdit={onEdit}
                      onComplete={onComplete}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile and tablet cards */}
      <ul className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
        {rows.map(({ item, isMatch }) => (
          <li
            key={item.id}
            className={`rounded-xl p-4 ring-1 ring-inset ${
              isMatch ? "bg-teal-50/60 ring-teal-300" : "bg-white ring-ink-900/10"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink-900">{item.patientName}</p>
                <p className="text-xs text-ink-600/80">Case #{item.caseNo}</p>
              </div>
              <StatusBadge status={item.status} />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-ink-600/80">Clinic</dt>
                <dd className="font-medium text-ink-900"><Highlight text={item.clinicName} query={query} /></dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600/80">Doctor</dt>
                <dd className="font-medium text-ink-900">
                  {item.doctorName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600/80">Case type</dt>
                <dd>
                  <TypeChip caseType={item.caseType} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600/80">Units</dt>
                <dd className="font-medium tabular-nums">{item.units}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-ink-600/80">Selected Teeth</dt>
                <dd className="font-medium tabular-nums">
                  {sortTeeth(item.selectedTeeth).join(" · ") || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600/80">Received</dt>
                <dd className="text-sm">
                  <DateCell iso={item.receivedAt} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-600/80">Completed</dt>
                <dd className="text-sm">
                  <DateCell iso={item.completedAt} />
                </dd>
              </div>
            </dl>

            <div className="mt-4 border-t border-ink-900/5 pt-3">
              <RowActions
                item={item}
                busy={busyId === item.id}
                onEdit={onEdit}
                onComplete={onComplete}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
