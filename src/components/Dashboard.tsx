"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { CaseInput, CaseStatus, LabCase } from "@/types/case";
import { createCase, listCases, updateCase } from "@/lib/cases-service";
import { isSupabaseEnabled } from "@/lib/supabase";
import { orderByClinicMatch } from "@/lib/search";
import CaseFormModal from "@/components/CaseFormModal";
import CaseTable from "@/components/CaseTable";
import StatCard from "@/components/StatCard";
import { CloseIcon, PlusIcon, SearchIcon, ToothIcon } from "@/components/icons";

type StatusFilter = "All" | CaseStatus;
const FILTERS: StatusFilter[] = ["All", "Pending", "Completed"];

export default function Dashboard() {
  const [cases, setCases] = useState<LabCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LabCase | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setCases(await listCases());
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Cases could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const completed = cases.filter((c) => c.status === "Completed").length;
    return { total: cases.length, completed, pending: cases.length - completed };
  }, [cases]);

  const rows = useMemo(() => {
    const filtered = filter === "All" ? cases : cases.filter((c) => c.status === filter);
    return orderByClinicMatch(filtered, query);
  }, [cases, filter, query]);

  const matchCount = rows.filter((r) => r.isMatch).length;
  const hasQuery = query.trim() !== "";

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(c: LabCase) {
    setEditing(c);
    setFormOpen(true);
  }

  const closeForm = useCallback(() => setFormOpen(false), []);

  async function handleSubmit(input: CaseInput) {
    if (editing) {
      const updated = await updateCase(editing, input);
      setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } else {
      const created = await createCase(input);
      setCases((prev) => [created, ...prev]);
    }
    setFormOpen(false);
  }

  async function handleComplete(c: LabCase) {
    setBusyId(c.id);
    setActionError(null);
    try {
      const updated = await updateCase(c, {
        clinicName: c.clinicName,
        doctorName: c.doctorName,
        patientName: c.patientName,
        caseType: c.caseType,
        units: c.units,
        selectedTeeth: c.selectedTeeth,
        status: "Completed",
      });
      setCases((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "The case could not be updated.");
    } finally {
      setBusyId(null);
    }
  }

  const completedShare = stats.total ? (stats.completed / stats.total) * 100 : 0;

  return (
    <div className="min-h-screen">
      <header className="bg-ink-900 text-white">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 sm:pb-28 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 ring-1 ring-inset ring-teal-300/30">
                <ToothIcon width={22} height={22} />
              </span>
              <span className="text-base font-semibold tracking-tight">Dental Lab</span>
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 shadow-sm transition hover:bg-teal-50"
            >
              <PlusIcon width={18} height={18} />
              Add New Case
            </button>
          </div>

          <div className="mt-8 max-w-2xl sm:mt-10">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Lab cases</h1>
            <p className="mt-2 text-base text-teal-100/80">
              Every case received, in production and delivered.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto -mt-16 max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <section aria-label="Case summary" className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total cases"
            value={stats.total}
            note="Received so far"
            accent="bg-ink-700"
          >
            <div
              className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-amber-400"
              role="img"
              aria-label={`${stats.completed} of ${stats.total} cases completed`}
            >
              <div className="bg-teal-600" style={{ width: `${completedShare}%` }} />
            </div>
          </StatCard>
          <StatCard
            label="Pending cases"
            value={stats.pending}
            note="In production"
            accent="bg-amber-400"
          />
          <StatCard
            label="Completed cases"
            value={stats.completed}
            note="Ready for delivery"
            accent="bg-teal-600"
          />
        </section>

        <section className="mt-6 overflow-hidden rounded-xl bg-white shadow-panel ring-1 ring-ink-900/5">
          <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <label htmlFor="clinic-search" className="sr-only">
                Search by clinic name
              </label>
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-600/60" />
              <input
                id="clinic-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by clinic name"
                className="block w-full rounded-lg border-0 bg-porcelain py-2.5 pl-10 pr-10 text-sm text-ink-900 ring-1 ring-inset ring-ink-900/10 placeholder:text-ink-600/60 focus:bg-white focus:ring-2 focus:ring-inset focus:ring-teal-600 [&::-webkit-search-cancel-button]:hidden"
              />
              {hasQuery && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-600 hover:bg-ink-900/5"
                >
                  <CloseIcon width={16} height={16} />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Filter by status"
              className="inline-flex w-full rounded-lg bg-porcelain p-1 ring-1 ring-inset ring-ink-900/10 sm:w-auto"
            >
              {FILTERS.map((f) => {
                const count =
                  f === "All" ? stats.total : f === "Pending" ? stats.pending : stats.completed;
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    aria-pressed={active}
                    className={`flex-1 rounded-md px-3.5 py-1.5 text-sm font-medium transition sm:flex-none ${
                      active
                        ? "bg-white text-ink-900 shadow-sm ring-1 ring-ink-900/10"
                        : "text-ink-600 hover:text-ink-900"
                    }`}
                  >
                    {f} <span className="tabular-nums text-ink-600/70">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {hasQuery && !loading && (
            <p className="border-t border-ink-900/5 bg-teal-50/50 px-4 py-2.5 text-sm text-teal-900 sm:px-5">
              {matchCount > 0
                ? `${matchCount} ${matchCount === 1 ? "case" : "cases"} for clinics matching "${query.trim()}" shown first.`
                : `No clinic matches "${query.trim()}". All cases are shown below.`}
            </p>
          )}

          {actionError && (
            <p role="alert" className="bg-red-50 px-4 py-2.5 text-sm text-red-700 sm:px-5">
              {actionError}
            </p>
          )}

          {loading ? (
            <p className="px-5 py-16 text-center text-sm text-ink-600">Loading cases...</p>
          ) : loadError ? (
            <div className="px-5 py-16 text-center">
              <p className="text-sm text-red-700">{loadError}</p>
              <button
                type="button"
                onClick={() => void load()}
                className="mt-3 rounded-lg px-4 py-2 text-sm font-medium ring-1 ring-inset ring-ink-900/15 hover:bg-ink-900/5"
              >
                Try again
              </button>
            </div>
          ) : rows.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <p className="font-medium text-ink-900">No cases to show</p>
              <p className="mt-1 text-sm text-ink-600">
                {cases.length === 0
                  ? "Add your first case to start tracking work."
                  : "Try a different status filter."}
              </p>
            </div>
          ) : (
            <CaseTable
              rows={rows}
              query={query}
              busyId={busyId}
              onEdit={openEdit}
              onComplete={handleComplete}
            />
          )}
        </section>

        <p className="mt-4 text-center text-xs text-ink-600/80">
          {isSupabaseEnabled
            ? "Connected to Supabase."
            : "Showing sample data. Changes reset when you reload the page."}
        </p>
      </main>

      {formOpen && (
        <CaseFormModal
          key={editing?.id ?? "new"}
          editing={editing}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
