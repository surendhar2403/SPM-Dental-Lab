"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CaseInput, CaseStatus, CaseType, LabCase } from "@/types/case";
import { CASE_STATUSES, CASE_TYPES, CASE_TYPE_LABELS } from "@/types/case";
import { formatDateParts } from "@/lib/format";
import { CloseIcon } from "@/components/icons";
import ToothChart from "@/components/ToothChart";

interface CaseFormModalProps {
  /** The case being edited, or null when adding a new one. */
  editing: LabCase | null;
  onClose: () => void;
  onSubmit: (input: CaseInput) => Promise<void>;
}

type FieldErrors = Partial<Record<"clinicName" | "doctorName" | "patientName" | "units", string>>;

const inputClass =
  "mt-1.5 block w-full rounded-lg border-0 bg-white px-3 py-2.5 text-sm text-ink-900 shadow-sm ring-1 ring-inset ring-ink-900/15 placeholder:text-ink-600/50 focus:ring-2 focus:ring-inset focus:ring-teal-600";

export default function CaseFormModal({ editing, onClose, onSubmit }: CaseFormModalProps) {
  const [clinicName, setClinicName] = useState(editing?.clinicName ?? "");
  const [doctorName, setDoctorName] = useState(editing?.doctorName ?? "");
  const [patientName, setPatientName] = useState(editing?.patientName ?? "");
  const [caseType, setCaseType] = useState<CaseType>(editing?.caseType ?? "PFM");
  const [units, setUnits] = useState(String(editing?.units ?? 1));
  const [selectedTeeth, setSelectedTeeth] = useState<string[]>(editing?.selectedTeeth ?? []);
  // Teeth drive the count. With none selected (dentures, older cases) it stays manual.
  const unitCount = selectedTeeth.length || Number(units);
  const [status, setStatus] = useState<CaseStatus>(editing?.status ?? "Pending");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!clinicName.trim()) next.clinicName = "Enter the clinic name.";
    if (!doctorName.trim()) next.doctorName = "Enter the doctor name.";
    if (!patientName.trim()) next.patientName = "Enter the patient name.";
    if (!Number.isInteger(unitCount) || unitCount < 1 || unitCount > 99) {
      next.units = "Enter a whole number from 1 to 99.";
    }
    return next;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setSubmitError(null);
    try {
      await onSubmit({
        clinicName: clinicName.trim(),
        doctorName: doctorName.trim(),
        patientName: patientName.trim(),
        caseType,
        units: unitCount,
        selectedTeeth,
        status,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "The case could not be saved.");
      setSaving(false);
    }
  }

  const received = editing ? formatDateParts(editing.receivedAt) : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-ink-950/50 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-form-title"
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-900/10 px-5 py-4 sm:px-6">
          <div>
            <h2 id="case-form-title" className="text-lg font-semibold text-ink-900">
              {editing ? `Edit case #${editing.caseNo}` : "Add new case"}
            </h2>
            <p className="mt-0.5 text-sm text-ink-600">
              {received
                ? `Received ${received.date}, ${received.time}`
                : "The received date and time are saved automatically."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-ink-600 transition hover:bg-ink-900/5"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-5 py-5 sm:px-6">
          <div>
            <label htmlFor="clinicName" className="text-sm font-medium text-ink-800">
              Clinic name
            </label>
            <input
              id="clinicName"
              ref={firstFieldRef}
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              className={inputClass}
              placeholder="Smile Craft Dental"
              aria-invalid={Boolean(errors.clinicName)}
            />
            {errors.clinicName && <p className="mt-1 text-sm text-red-600">{errors.clinicName}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="doctorName" className="text-sm font-medium text-ink-800">
                Doctor name
              </label>
              <input
                id="doctorName"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className={inputClass}
                placeholder="Dr. Ananya Rao"
                aria-invalid={Boolean(errors.doctorName)}
              />
              {errors.doctorName && (
                <p className="mt-1 text-sm text-red-600">{errors.doctorName}</p>
              )}
            </div>
            <div>
              <label htmlFor="patientName" className="text-sm font-medium text-ink-800">
                Patient name
              </label>
              <input
                id="patientName"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className={inputClass}
                placeholder="Karthik Subramanian"
                aria-invalid={Boolean(errors.patientName)}
              />
              {errors.patientName && (
                <p className="mt-1 text-sm text-red-600">{errors.patientName}</p>
              )}
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-ink-800">Case type</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CASE_TYPES.map((type) => (
                <label key={type} className="cursor-pointer" title={CASE_TYPE_LABELS[type]}>
                  <input
                    type="radio"
                    name="caseType"
                    value={type}
                    checked={caseType === type}
                    onChange={() => setCaseType(type)}
                    className="peer sr-only"
                  />
                  <span className="block rounded-lg px-3 py-2 text-center text-sm font-medium text-ink-800 ring-1 ring-inset ring-ink-900/15 transition hover:bg-ink-900/5 peer-checked:bg-ink-900 peer-checked:text-white peer-checked:ring-ink-900 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-600">
                    {type}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-ink-600/80">{CASE_TYPE_LABELS[caseType]}</p>
          </fieldset>

          <ToothChart selected={selectedTeeth} onChange={setSelectedTeeth} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="units" className="text-sm font-medium text-ink-800">
                Units count
              </label>
              <input
                id="units"
                type="number"
                inputMode="numeric"
                min={1}
                max={99}
                value={selectedTeeth.length || units}
                readOnly={selectedTeeth.length > 0}
                onChange={(e) => setUnits(e.target.value)}
                className={inputClass}
                aria-invalid={Boolean(errors.units)}
              />
              {selectedTeeth.length > 0 && (
                <p className="mt-1 text-xs text-ink-600">Counted from the selected teeth.</p>
              )}
              {errors.units && <p className="mt-1 text-sm text-red-600">{errors.units}</p>}
            </div>

            <fieldset>
              <legend className="text-sm font-medium text-ink-800">Status</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {CASE_STATUSES.map((s) => (
                  <label key={s} className="cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value={s}
                      checked={status === s}
                      onChange={() => setStatus(s)}
                      className="peer sr-only"
                    />
                    <span className="block rounded-lg px-3 py-2.5 text-center text-sm font-medium text-ink-800 ring-1 ring-inset ring-ink-900/15 transition hover:bg-ink-900/5 peer-checked:bg-teal-700 peer-checked:text-white peer-checked:ring-teal-700 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-600">
                      {s}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <p className="text-xs text-ink-600/80">
            The completed date and time are saved automatically when a case is marked Completed.
          </p>

          {submitError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {submitError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-ink-800 ring-1 ring-inset ring-ink-900/15 transition hover:bg-ink-900/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : editing ? "Save changes" : "Add case"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
