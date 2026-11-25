import { QuotationRequest, RentalRequestItem } from "@/types/quotation";

export const enumLabel = (v?: string | null) =>
  v ? v.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "—";

export const formatMoney = (n?: number | null) =>
  n == null || !Number.isFinite(Number(n))
    ? "—"
    : `ETB ${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

/** "Excavator · CAT 320" */
export const itemTitle = (item?: RentalRequestItem | null) =>
  [item?.subClassification?.name, item?.machineModel?.name].filter(Boolean).join(" · ") || "Machine";

/** "3 months" / "Open Ended" */
export const itemDuration = (item?: RentalRequestItem | null) => {
  if (!item) return "—";
  if (item.durationValue && item.durationUnit) {
    const unit = item.durationUnit.toLowerCase();
    return `${item.durationValue} ${unit}${item.durationValue === 1 ? "" : "s"}`;
  }
  return enumLabel(item.durationType);
};

export const itemDates = (item?: RentalRequestItem | null) => {
  const start = item?.startDate || item?.expectedStartDate;
  const end = item?.endDate || item?.expectedEndDate;
  if (!start && !end) return "—";
  return `${formatDate(start)} → ${end ? formatDate(end) : "—"}`;
};

/** Newest first, by createdDate then id. */
export const byNewest = (a: QuotationRequest, b: QuotationRequest) => {
  const ta = a.createdDate ? Date.parse(a.createdDate) : 0;
  const tb = b.createdDate ? Date.parse(b.createdDate) : 0;
  return tb - ta || b.id - a.id;
};

export const serverMessage = (err: any, fallback: string) => {
  const data = err?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  return data?.message || fallback;
};

/** "PER_DAY" -> "per day" (in the current language). Empty when unknown. */
export const billingLabel = (units: Record<string, string>, code?: string | null) =>
  code ? units[code] || enumLabel(code).toLowerCase() : "";
