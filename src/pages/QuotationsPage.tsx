import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  FileCheck,
  RefreshCw,
  Search,
  X,
  Loader2,
  Send,
  Pencil,
  Trash2,
  Lock,
  Truck,
  Inbox,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { useLanguage } from "@/context/LanguageContext";
import {
  useCreateQuotation,
  useDeleteQuotation,
  useMyQuotations,
  usePendingQuoteCount,
  useQuotationRequest,
  useQuotationRequests,
  useUpdateQuotationPrice,
} from "@/services/api/queries/useQuotationQueries";
import { Quotation, QuotationRequest, RequestState, requestState } from "@/types/quotation";
import {
  byNewest,
  enumLabel,
  formatDate,
  formatMoney,
  itemDates,
  itemDuration,
  itemTitle,
  serverMessage,
} from "@/utils/quotation";

const PAGE_SIZE = 20;

const inputClass =
  "w-full px-3 py-2 rounded-lg border border-border bg-muted/30 text-foreground text-xs focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary";

const STATE_STYLES: Record<RequestState, string> = {
  open: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  responded: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  expired: "bg-muted text-muted-foreground border-border",
};

const QUOTE_STYLES: Record<string, string> = {
  PENDING_SELECTION: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  SELECTED: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  CONTRACTED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  CANCELLED: "bg-muted text-muted-foreground border-border",
  REJECTED: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
};

const Pill: React.FC<{ className: string; children: React.ReactNode }> = ({ className, children }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${className}`}>
    {children}
  </span>
);

export const RequestStatePill: React.FC<{ request: QuotationRequest }> = ({ request }) => {
  const { t } = useLanguage();
  const state = requestState(request);
  const label =
    state === "open" ? t.quotations.stateOpen : state === "responded" ? t.quotations.stateResponded : t.quotations.stateExpired;
  return <Pill className={STATE_STYLES[state]}>{label}</Pill>;
};

const QuoteStatusPill: React.FC<{ status?: string | null }> = ({ status }) => {
  const { t } = useLanguage();
  const key = (status || "PENDING_SELECTION") as keyof typeof t.quotations.quoteStatus;
  return (
    <Pill className={QUOTE_STYLES[key] || QUOTE_STYLES.CANCELLED}>{t.quotations.quoteStatus[key] || enumLabel(status)}</Pill>
  );
};

const Pager: React.FC<{ page: number; pages: number; onPage: (p: number) => void }> = ({ page, pages, onPage }) => {
  const { t } = useLanguage();
  if (pages <= 1) return null;
  const btn =
    "px-3 py-1.5 rounded-lg text-xs font-bold border border-border bg-card hover:bg-muted text-foreground disabled:opacity-40 disabled:cursor-not-allowed";
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-border text-xs">
      <span className="text-muted-foreground">
        {t.quotations.pageOf.replace("{page}", String(page)).replace("{pages}", String(pages))}
      </span>
      <div className="flex gap-2">
        <button className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {t.quotations.prev}
        </button>
        <button className={btn} disabled={page >= pages} onClick={() => onPage(page + 1)}>
          {t.quotations.next}
        </button>
      </div>
    </div>
  );
};

const usePaged = <T,>(rows: T[], resetKey: string) => {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  useEffect(() => setPage(1), [resetKey]);
  const current = Math.min(page, pages);
  return { page: current, pages, setPage, items: rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE) };
};

/* ------------------------------------------------------------------ */
/* Request detail + respond                                            */
/* ------------------------------------------------------------------ */

const Field: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) =>
  value == null || value === "" || value === "—" ? null : (
    <div>
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="text-xs font-semibold text-foreground">{value}</p>
    </div>
  );

/** "PER_DAY" -> "per day" (in the current language). Empty when unknown. */
const billingLabel = (units: Record<string, string>, code?: string | null) =>
  code ? units[code] || enumLabel(code).toLowerCase() : "";

const RequestModal: React.FC<{ requestId: number; fallback?: QuotationRequest; onClose: () => void }> = ({
  requestId,
  fallback,
  onClose,
}) => {
  const { t } = useLanguage();
  const q = t.quotations;
  const { data: fetched, isLoading } = useQuotationRequest(requestId);
  const request = fetched || fallback || null;
  const create = useCreateQuotation();
  const [price, setPrice] = useState("");
  const [remarks, setRemarks] = useState("");

  const item = request?.requestItem;
  const qty = item?.quantity || 1;
  const state = request ? requestState(request) : "open";
  const unitPrice = Number(price);
  const billingText = item?.billingUnit && item.billingUnit !== "NO_PREFERENCE" ? billingLabel(q.billingUnits, item.billingUnit) : "";
  const priceValid = price !== "" && Number.isFinite(unitPrice) && unitPrice > 0;

  const submit = async () => {
    if (!request?.id || !request.machine?.id) return;
    if (!priceValid) return toast.error(q.priceInvalid);
    try {
      await create.mutateAsync({
        quotationPrice: unitPrice,
        quotationRequestItemId: request.id,
        machineId: Number(request.machine.id),
        ...(remarks.trim() ? { remarks: remarks.trim() } : {}),
      });
      toast.success(q.sent);
      onClose();
    } catch (err) {
      toast.error(serverMessage(err, q.sendFailed));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-card border border-border shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 p-5 border-b border-border">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {q.detailTitle.replace("{id}", String(requestId))}
            </p>
            <h3 className="text-base font-bold text-foreground truncate">{itemTitle(item)}</h3>
            {request && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                <RequestStatePill request={request} />
                {request.createdDate && <span>{formatDate(request.createdDate)}</span>}
              </div>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground" aria-label={t.common.close}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {!request && isLoading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : !request ? (
          <p className="p-8 text-center text-xs text-muted-foreground">{q.notFound}</p>
        ) : (
          <div className="p-5 space-y-5">
            {request.machine && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border">
                <span className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground">{q.machine}</p>
                  <p className="text-xs font-bold text-foreground truncate">
                    {request.machine.name || request.machine.machineModel?.name || `#${request.machine.id}`}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              <Field label={q.quantity} value={item?.quantity} />
              <Field label={q.duration} value={itemDuration(item)} />
              <Field label={q.dates} value={itemDates(item)} />
              <Field label={q.billing} value={item?.billingUnit ? billingLabel(q.billingUnits, item.billingUnit) : null} />
              <Field label={q.shift} value={item?.shiftType ? enumLabel(item.shiftType) : null} />
              <Field label={q.hoursPerDay} value={item?.workingHoursPerDay} />
              <Field label={q.usageHours} value={item?.estimatedUsageHours} />
              <Field label={q.tripsPerDay} value={item?.expectedTripsPerDay} />
            </div>
            {item?.remarks && (
              <div className="p-3 rounded-xl bg-muted/30 border border-border">
                <p className="text-[11px] font-medium text-muted-foreground">{q.remarks}</p>
                <p className="text-xs text-foreground whitespace-pre-line">{item.remarks}</p>
              </div>
            )}

            {state === "responded" && (
              <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-foreground">{q.yourQuote}</p>
                  {request.quotation?.status && <QuoteStatusPill status={request.quotation.status} />}
                </div>
                {request.quotation && (
                  <p className="text-lg font-black text-foreground">
                    {formatMoney(request.quotation.quotationPrice)}
                    {request.quotation.totalQuotationPrice != null && (
                      <span className="ml-2 text-xs font-semibold text-muted-foreground">
                        {q.colTotal}: {formatMoney(request.quotation.totalQuotationPrice)}
                      </span>
                    )}
                  </p>
                )}
                {request.quotation?.remarks && <p className="text-xs text-muted-foreground">{request.quotation.remarks}</p>}
              </div>
            )}

            {state === "expired" && <p className="text-xs text-muted-foreground">{q.expiredNote}</p>}

            {state === "open" && (
              <div className="space-y-3 pt-1 border-t border-border">
                <div className="space-y-1 pt-4">
                  <label className="text-xs font-semibold text-foreground">
                    {q.priceLabel}
                    {billingText ? ` (${billingText})` : ""} *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      inputMode="decimal"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className={`${inputClass} ${billingText ? "pr-28" : ""}`}
                      autoFocus
                    />
                    {billingText && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold pointer-events-none">
                        ETB / {billingText}
                      </span>
                    )}
                  </div>
                  {item?.billingUnit && (
                    <p className="text-[11px] font-medium text-primary">
                      {billingText ? q.billingHint.replace(/\{unit\}/g, billingText) : q.billingNoPref}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground">{q.priceTaxNote}</p>
                  {priceValid && qty > 1 && (
                    <p className="text-[11px] text-muted-foreground">
                      {q.totalHint.replace("{qty}", String(qty)).replace("{total}", formatMoney(unitPrice * qty))}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">{q.remarksLabel}</label>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder={q.remarksPlaceholder}
                    className={inputClass}
                  />
                </div>
                <button
                  onClick={submit}
                  disabled={create.isPending || !request.machine?.id}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50"
                >
                  {create.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  {create.isPending ? q.sending : q.respond}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

type RequestFilter = "open" | "responded" | "expired" | "all";

const RequestsTab: React.FC<{ onOpen: (r: QuotationRequest) => void }> = ({ onOpen }) => {
  const { t } = useLanguage();
  const q = t.quotations;
  const { data: requests = [], isLoading, isError } = useQuotationRequests();
  const [filter, setFilter] = useState<RequestFilter>("open");
  const [search, setSearch] = useState("");

  const counts = useMemo(() => {
    const c = { open: 0, responded: 0, expired: 0, all: requests.length };
    requests.forEach((r) => c[requestState(r)]++);
    return c;
  }, [requests]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return requests
      .filter((r) => filter === "all" || requestState(r) === filter)
      .filter(
        (r) =>
          !term ||
          [itemTitle(r.requestItem), r.machine?.name, r.machine?.machineModel?.name, String(r.id)]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(term))
      )
      .sort(byNewest);
  }, [requests, filter, search]);

  const paged = usePaged(rows, `${filter}|${search}`);

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <EmptyState icon={Inbox} title={q.loadFailed} description="" />;

  const filters: { key: RequestFilter; label: string }[] = [
    { key: "open", label: q.filterOpen },
    { key: "responded", label: q.filterResponded },
    { key: "expired", label: q.filterExpired },
    { key: "all", label: q.filterAll },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                filter === f.key ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border hover:bg-muted"
              }`}
            >
              {f.label} <span className="opacity-70">({counts[f.key]})</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={q.searchPlaceholder}
            className={`${inputClass} pl-8`}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={FileCheck} title={q.emptyTitle} description={q.emptyDesc} />
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4">{q.colRequest}</th>
                  <th className="py-3 px-4">{q.colMachine}</th>
                  <th className="py-3 px-4">{q.colQty}</th>
                  <th className="py-3 px-4">{q.colDuration}</th>
                  <th className="py-3 px-4">{q.colReceived}</th>
                  <th className="py-3 px-4">{q.colStatus}</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paged.items.map((r) => {
                  const open = requestState(r) === "open";
                  return (
                    <tr key={r.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => onOpen(r)}>
                      <td className="py-3 px-4">
                        <p className="font-bold text-foreground">{itemTitle(r.requestItem)}</p>
                        <p className="text-muted-foreground">#{r.id}</p>
                      </td>
                      <td className="py-3 px-4 text-foreground">{r.machine?.name || r.machine?.machineModel?.name || "—"}</td>
                      <td className="py-3 px-4 text-foreground">{r.requestItem?.quantity ?? "—"}</td>
                      <td className="py-3 px-4 text-foreground">{itemDuration(r.requestItem)}</td>
                      <td className="py-3 px-4 text-muted-foreground">{formatDate(r.createdDate)}</td>
                      <td className="py-3 px-4">
                        <RequestStatePill request={r} />
                        {r.quotation?.quotationPrice != null && (
                          <p className="mt-1 font-bold text-foreground">{formatMoney(r.quotation.quotationPrice)}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold ${
                            open ? "bg-primary text-white" : "border border-border text-foreground"
                          }`}
                        >
                          {open ? q.respond : q.view}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="md:hidden divide-y divide-border">
            {paged.items.map((r) => (
              <li key={r.id}>
                <button onClick={() => onOpen(r)} className="w-full text-left p-4 space-y-1.5 hover:bg-muted/30">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-foreground">{itemTitle(r.requestItem)}</p>
                    <RequestStatePill request={r} />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {r.machine?.name ? `${r.machine.name} • ` : ""}
                    {q.colQty} {r.requestItem?.quantity ?? "—"} • {itemDuration(r.requestItem)} • {formatDate(r.createdDate)}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-bold text-foreground">
                      {r.quotation?.quotationPrice != null ? (
                        <>
                          {q.yourQuote}: {formatMoney(r.quotation.quotationPrice)}
                        </>
                      ) : null}
                    </span>
                    <span
                      className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold ${
                        requestState(r) === "open" ? "bg-primary text-white" : "border border-border text-foreground"
                      }`}
                    >
                      {requestState(r) === "open" ? q.respond : q.view}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          <Pager page={paged.page} pages={paged.pages} onPage={paged.setPage} />
        </div>
      )}
    </div>
  );
};

const MyQuotesTab: React.FC = () => {
  const { t } = useLanguage();
  const q = t.quotations;
  const { data: quotes = [], isLoading, isError } = useMyQuotations();
  const updatePrice = useUpdateQuotationPrice();
  const remove = useDeleteQuotation();
  const [editing, setEditing] = useState<Quotation | null>(null);
  const [newPrice, setNewPrice] = useState("");
  const [deleting, setDeleting] = useState<Quotation | null>(null);

  const rows = useMemo(() => [...quotes].sort((a, b) => b.id - a.id), [quotes]);
  const paged = usePaged(rows, String(rows.length));

  const editable = (x: Quotation) => !x.locked && (x.status || "PENDING_SELECTION") === "PENDING_SELECTION";

  const savePrice = async () => {
    if (!editing) return;
    const value = Number(newPrice);
    if (!newPrice || !Number.isFinite(value) || value <= 0) return toast.error(q.priceInvalid);
    try {
      await updatePrice.mutateAsync({ id: editing.id, price: value });
      toast.success(q.priceUpdated);
      setEditing(null);
    } catch (err) {
      toast.error(serverMessage(err, q.updateFailed));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success(q.deleted);
      setDeleting(null);
    } catch (err) {
      toast.error(serverMessage(err, q.deleteFailed));
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <EmptyState icon={Inbox} title={q.loadFailed} description="" />;
  if (rows.length === 0) return <EmptyState icon={FileCheck} title={q.mineEmptyTitle} description={q.mineEmptyDesc} />;

  return (
    <>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <ul className="divide-y divide-border">
          {paged.items.map((x) => (
            <li key={x.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold text-foreground">{itemTitle(x.requestItem)}</p>
                  <QuoteStatusPill status={x.status} />
                  {x.locked && (
                    <span title={q.lockedNote} className="text-muted-foreground">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  #{x.id} • {q.colQty} {x.requestItem?.quantity ?? "—"} • {itemDuration(x.requestItem)}
                  {x.remarks ? ` • ${x.remarks}` : ""}
                </p>
              </div>

              {editing?.id === x.id ? (
                <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className={`${inputClass} w-32`}
                    autoFocus
                  />
                  {x.requestItem?.billingUnit && x.requestItem.billingUnit !== "NO_PREFERENCE" && (
                    <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold whitespace-nowrap">
                      {billingLabel(q.billingUnits, x.requestItem.billingUnit)}
                    </span>
                  )}
                  <button
                    onClick={savePrice}
                    disabled={updatePrice.isPending}
                    className="px-3 py-2 rounded-lg bg-primary text-white text-xs font-bold disabled:opacity-50"
                  >
                    {updatePrice.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : t.common.save}
                  </button>
                  <button onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground max-w-xs">{q.priceTaxNote}</p>
                </div>
              ) : (
                <div className="flex items-center gap-3 sm:justify-end">
                  <div className="text-right">
                    <p className="text-sm font-black text-foreground">{formatMoney(x.quotationPrice)}</p>
                    {x.totalQuotationPrice != null && (
                      <p className="text-[11px] text-muted-foreground">
                        {q.colTotal} {formatMoney(x.totalQuotationPrice)}
                      </p>
                    )}
                  </div>
                  {editable(x) && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditing(x);
                          setNewPrice(x.quotationPrice != null ? String(x.quotationPrice) : "");
                        }}
                        className="p-2 rounded-lg border border-border hover:bg-muted text-foreground"
                        title={q.editPrice}
                        aria-label={q.editPrice}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleting(x)}
                        className="p-2 rounded-lg border border-border hover:bg-rose-500/10 text-rose-600"
                        title={q.withdraw}
                        aria-label={q.withdraw}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
        <Pager page={paged.page} pages={paged.pages} onPage={paged.setPage} />
      </div>

      <ConfirmationModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={q.deleteTitle}
        description={q.deleteDesc}
        confirmText={q.withdraw}
        cancelText={t.common.cancel}
        variant="danger"
        isLoading={remove.isPending}
      />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export const QuotationsPage: React.FC = () => {
  const { t } = useLanguage();
  const q = t.quotations;
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "mine" ? "mine" : "requests";
  const openId = Number(params.get("request")) || null;
  const { data: requests = [], refetch: refetchRequests, isFetching: fetchingRequests } = useQuotationRequests();
  const { refetch: refetchMine, isFetching: fetchingMine } = useMyQuotations();
  const { data: pendingCount } = usePendingQuoteCount();
  const waiting = pendingCount ?? requests.filter((r) => requestState(r) === "open").length;

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const tabs = [
    { key: "requests", label: q.tabRequests, count: waiting },
    { key: "mine", label: q.tabMine },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={q.title}
        description={q.description}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border bg-primary/10 text-primary border-primary/20">
            {q.badge.replace("{count}", String(waiting))}
          </span>
        }
        actions={
          <button
            onClick={() => {
              refetchRequests();
              refetchMine();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border border-border bg-card hover:bg-muted text-foreground transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${fetchingRequests || fetchingMine ? "animate-spin" : ""}`} />
            <span>{t.common.reload}</span>
          </button>
        }
      />

      <div className="flex gap-1 border-b border-border">
        {tabs.map((x) => (
          <button
            key={x.key}
            onClick={() => setParam("tab", x.key === "mine" ? "mine" : null)}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 -mb-px transition-colors ${
              tab === x.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {x.label}
            {x.count ? (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px]">{x.count}</span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === "requests" ? <RequestsTab onOpen={(r) => setParam("request", String(r.id))} /> : <MyQuotesTab />}

      {openId && (
        <RequestModal
          requestId={openId}
          fallback={requests.find((r) => r.id === openId)}
          onClose={() => setParam("request", null)}
        />
      )}
    </div>
  );
};
