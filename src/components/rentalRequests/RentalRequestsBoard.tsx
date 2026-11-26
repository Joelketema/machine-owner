import React, { useEffect, useMemo, useState } from "react";
import { ViewableImage } from "@/components/common/ImageViewer";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Fuel,
  Home,
  Loader2,
  MapPin,
  RefreshCw,
  Send,
  Truck,
  User,
  Utensils,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { LocationPicker } from "@/components/common/LocationPicker";
import { CatalogFilter, CatalogPick } from "@/components/rentalRequests/CatalogFilter";
import { QuoteItemModal } from "@/components/rentalRequests/QuoteItemModal";
import { rentalRequestService } from "@/services/rentalRequest/rentalRequestService";
import { QUOTATION_KEYS, useMyQuotations } from "@/services/api/queries/useQuotationQueries";
import { GeoLocation } from "@/types/location";
import { Quotation, RentalRequestItem } from "@/types/quotation";
import { RentalRequest, RentalRequestFilters } from "@/types/rentalRequest";
import { locationLabel } from "@/utils/location";
import { requestItemImageUrl } from "@/utils/machineImage";
import { billingLabel, enumLabel, formatMoney, itemDates, itemDuration, itemTitle } from "@/utils/quotation";

const PAGE_SIZE = 5;

const STATUS_STYLES: Record<string, string> = {
  QUOTATION_PENDING: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  QUOTED: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  CONFIRMED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  CANCELLED: "bg-muted text-muted-foreground border-border",
  REJECTED: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
};

const Thumb: React.FC<{ src: string | null; size: string; small?: boolean; title: string }> = ({ src, size, small, title }) => (
  <ViewableImage
    src={src}
    title={title}
    className={`${size} rounded-lg bg-muted/40 border border-border flex items-center justify-center overflow-hidden shrink-0 hover:border-primary/50 transition-colors`}
  >
    {src ? (
      <img src={src} alt="" loading="lazy" className="max-w-full max-h-full object-contain p-0.5" />
    ) : (
      <Truck className={`${small ? "w-4 h-4" : "w-5 h-5"} text-muted-foreground/60`} />
    )}
  </ViewableImage>
);

const projectPlace = (r: RentalRequest, lang: string) =>
  locationLabel(r.project?.location, lang) || [r.project?.city, r.project?.region].filter(Boolean).join(", ");

const ItemRow: React.FC<{ item: RentalRequestItem; quote?: Quotation; onQuote: () => void }> = ({ item, quote, onQuote }) => {
  const { t } = useLanguage();
  const tx = t.rentalBoard;
  const q = t.quotations;
  const facts = [
    itemDuration(item) !== "—" ? itemDuration(item) : "",
    itemDates(item) !== "—" ? itemDates(item) : "",
    item.billingUnit && item.billingUnit !== "NO_PREFERENCE" ? billingLabel(q.billingUnits, item.billingUnit) : "",
  ].filter(Boolean);

  return (
    <li className="flex items-center gap-2.5 p-2 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
      <Thumb src={requestItemImageUrl(item)} title={itemTitle(item)} size="w-11 h-11" small />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <p className="text-xs font-bold text-foreground truncate">{itemTitle(item)}</p>
          {item.quantity ? (
            <span className="shrink-0 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold">×{item.quantity}</span>
          ) : null}
        </div>
        {facts.length > 0 && <p className="text-[10px] text-muted-foreground truncate">{facts.join(" · ")}</p>}
      </div>
      {item.contracted ? (
        <span className="shrink-0 px-2 py-1 rounded-md text-[10px] font-bold bg-muted text-muted-foreground">{tx.contracted}</span>
      ) : quote ? (
        <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-3 h-3" />
          {tx.quoted} {quote.quotationPrice != null ? formatMoney(quote.quotationPrice) : ""}
        </span>
      ) : (
        <button
          onClick={onQuote}
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-primary text-white hover:bg-primary/90"
        >
          <Send className="w-3 h-3" />
          {tx.quote}
        </button>
      )}
    </li>
  );
};

const RequestCard: React.FC<{
  request: RentalRequest;
  quotes: Map<number, Quotation>;
  onQuote: (item: RentalRequestItem) => void;
}> = ({ request: r, quotes, onQuote }) => {
  const { t, lang } = useLanguage();
  const tx = t.rentalBoard;
  const items = r.items || [];
  const place = projectPlace(r, lang);
  const flags = [
    r.requiresOperator && { icon: User, label: tx.operator },
    r.transportationRequired && { icon: Truck, label: tx.transport },
    r.fuelProvided && { icon: Fuel, label: tx.fuel },
    r.operatorFoodProvided && { icon: Utensils, label: tx.food },
    r.operatorResidentProvided && { icon: Home, label: tx.housing },
  ].filter(Boolean) as { icon: typeof User; label: string }[];

  return (
    <article className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-start gap-3">
        <Thumb src={requestItemImageUrl(items[0])} title={items[0] ? itemTitle(items[0]) : ""} size="w-16 h-16" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono font-bold text-muted-foreground">{tx.request.replace("{id}", String(r.id))}</span>
            {r.lastStatus && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_STYLES[r.lastStatus] || "bg-muted text-muted-foreground border-border"}`}
              >
                {enumLabel(r.lastStatus)}
              </span>
            )}
          </div>
          <h3 className="text-sm font-bold text-foreground truncate">{r.project?.name || itemTitle(items[0])}</h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
            {place && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {place}
              </span>
            )}
            {r.paymentTerm && (
              <span>
                {tx.payment}: <span className="font-semibold text-foreground">{enumLabel(r.paymentTerm)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {(r.purpose || r.specialInstructions) && (
        <p className="text-[11px] text-muted-foreground line-clamp-2">
          {r.purpose && (
            <>
              <span className="font-semibold text-foreground">{tx.purpose}:</span> {r.purpose}{" "}
            </>
          )}
          {r.specialInstructions && (
            <>
              <span className="font-semibold text-foreground">{tx.notes}:</span> {r.specialInstructions}
            </>
          )}
        </p>
      )}

      {flags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {flags.map((f) => (
            <span key={f.label} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted/60 text-[10px] font-semibold text-foreground">
              <f.icon className="w-3 h-3 text-muted-foreground" />
              {f.label}
            </span>
          ))}
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {tx.itemsLabel} ({items.length})
          </p>
          <ul className="space-y-1.5 pl-3 border-l-2 border-primary/20">
            {items.map((it) => (
              <ItemRow key={it.id} item={it} quote={quotes.get(it.id)} onQuote={() => onQuote(it)} />
            ))}
          </ul>
        </div>
      )}
    </article>
  );
};

/** Dashboard board of renter requests (rent/request/search) with filters and a quote action per item. */
export const RentalRequestsBoard: React.FC = () => {
  const { t } = useLanguage();
  const tx = t.rentalBoard;
  const [catalog, setCatalog] = useState<CatalogPick>({});
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [page, setPage] = useState(0);
  const [quoting, setQuoting] = useState<{ request: RentalRequest; item: RentalRequestItem } | null>(null);

  const filters: RentalRequestFilters = {
    machineClassificationId: catalog.classificationId ?? null,
    machineSubClassificationId: catalog.subClassificationId ?? null,
    machineModelId: catalog.modelId ?? null,
    locationId: location?.id ?? null,
  };
  const filterKey = JSON.stringify(filters);
  useEffect(() => setPage(0), [filterKey]);

  // Under the quotation key, so sending a quote refreshes this list too.
  const query = useQuery({
    queryKey: [...QUOTATION_KEYS.all, "board", filterKey, page],
    queryFn: () => rentalRequestService.search(filters, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
  const { data: myQuotes = [] } = useMyQuotations();
  const quotes = useMemo(() => {
    const map = new Map<number, Quotation>();
    for (const qt of myQuotes) {
      const id = qt.requestItem?.id;
      if (id == null || qt.status === "CANCELLED") continue;
      const seen = map.get(id);
      if (!seen || qt.id > seen.id) map.set(id, qt);
    }
    return map;
  }, [myQuotes]);

  const items = query.data?.items || [];
  const total = query.data?.total;
  const hasMore = total != null ? (page + 1) * PAGE_SIZE < total : items.length >= PAGE_SIZE;
  const hasFilters = Object.values(filters).some((v) => v != null);
  const from = page * PAGE_SIZE + 1;
  const to = page * PAGE_SIZE + items.length;

  const pagerBtn =
    "px-3 py-1.5 rounded-lg text-xs font-bold border border-border bg-card hover:bg-muted text-foreground disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-primary" />
            {tx.title}
            {total != null && total > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">{total}</span>
            )}
          </h2>
          <p className="text-xs text-muted-foreground">{tx.description}</p>
        </div>
        <button
          onClick={() => query.refetch()}
          disabled={query.isFetching}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${query.isFetching ? "animate-spin" : ""}`} />
          {t.common.refresh}
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card p-3 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 items-start">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">{tx.filterMachine}</p>
          <CatalogFilter value={catalog} onChange={setCatalog} />
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">{tx.filterLocation}</p>
          <LocationPicker value={location} onChange={setLocation} />
        </div>
        {hasFilters && (
          <button
            onClick={() => {
              setCatalog({});
              setLocation(null);
            }}
            className="md:mt-5 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border border-border hover:bg-muted text-muted-foreground"
          >
            <X className="w-3.5 h-3.5" />
            {tx.clearFilters}
          </button>
        )}
      </div>

      {query.isLoading ? (
        <div className="rounded-xl border border-border bg-card p-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          {tx.loading}
        </div>
      ) : query.isError && !items.length ? (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-6 text-center space-y-2">
          <AlertCircle className="w-5 h-5 text-rose-500 mx-auto" />
          <p className="text-xs text-foreground">{tx.loadFailed}</p>
          <button onClick={() => query.refetch()} className={pagerBtn}>
            {tx.retry}
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
          <ClipboardList className="w-6 h-6 text-muted-foreground/60 mx-auto mb-2" />
          <p className="text-sm font-bold text-foreground">{tx.emptyTitle}</p>
          <p className="text-xs text-muted-foreground">{tx.emptyDesc}</p>
        </div>
      ) : (
        <>
          <div className={`grid grid-cols-1 xl:grid-cols-2 gap-3 transition-opacity ${query.isPlaceholderData ? "opacity-60" : ""}`}>
            {items.map((r) => (
              <RequestCard key={r.id} request={r} quotes={quotes} onQuote={(item) => setQuoting({ request: r, item })} />
            ))}
          </div>
          {(page > 0 || hasMore) && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                {tx.showing
                  .replace("{from}", String(from))
                  .replace("{to}", String(to))
                  .replace("{total}", String(total ?? `${to}+`))}
              </span>
              <div className="flex gap-2">
                <button className={pagerBtn} disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                  {t.quotations.prev}
                </button>
                <button className={pagerBtn} disabled={!hasMore} onClick={() => setPage((p) => p + 1)}>
                  {t.quotations.next}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {quoting && <QuoteItemModal request={quoting.request} item={quoting.item} onClose={() => setQuoting(null)} />}
    </section>
  );
};
