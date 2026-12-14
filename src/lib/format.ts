export interface DateParts {
  date: string;
  time: string;
}

/** Splits an ISO timestamp into a short date and time, e.g. "13 Dec 2026" and "9:40 am". */
export function formatDateParts(iso: string): DateParts {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    time: d
      .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
      .replace("AM", "am")
      .replace("PM", "pm"),
  };
}
