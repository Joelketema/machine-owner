import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileCheck, Loader2, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { usePendingQuoteCount, useQuotationRequests } from "@/services/api/queries/useQuotationQueries";
import { requestState } from "@/types/quotation";
import { byNewest, formatDate, itemDuration, itemTitle } from "@/utils/quotation";

/** Dashboard summary: how many quote requests wait for this owner, and the newest two. */
export const QuoteRequestsCard: React.FC = () => {
  const { t } = useLanguage();
  const d = t.dashboard;
  const { data: requests = [], isLoading } = useQuotationRequests();
  const { data: pendingCount } = usePendingQuoteCount();
  const waiting = requests.filter((r) => requestState(r) === "open").sort(byNewest);
  const newest = waiting.slice(0, 2);
  // The server count is authoritative; fall back to counting the list if it fails.
  const count = pendingCount ?? waiting.length;

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <Link
        to="/quotations"
        className="flex items-center justify-between gap-3 p-4 sm:p-5 hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="relative w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
            <FileCheck className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-amber-500 text-white text-[11px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-foreground">{d.quoteRequestsTitle}</h2>
            <p className="text-xs text-muted-foreground">
              {isLoading
                ? t.common.loading
                : count
                ? d.quoteRequestsWaiting.replace("{count}", String(count))
                : d.quoteRequestsNone}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-primary shrink-0">
          {d.viewAllQuotes}
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </Link>

      {isLoading ? (
        <div className="px-5 pb-4 flex justify-center">
          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        </div>
      ) : newest.length > 0 ? (
        <div className="border-t border-border">
          <p className="px-4 sm:px-5 pt-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            {d.quoteRequestsNewest}
          </p>
          <ul className="divide-y divide-border">
            {newest.map((r) => (
              <li key={r.id}>
                <Link
                  to={`/quotations?request=${r.id}`}
                  className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 hover:bg-muted/30 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">{itemTitle(r.requestItem)}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {r.machine?.name ? `${r.machine.name} • ` : ""}
                      {t.quotations.colQty} {r.requestItem?.quantity ?? "—"} • {itemDuration(r.requestItem)} •{" "}
                      {formatDate(r.createdDate)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg bg-primary text-white text-[11px] font-bold shrink-0">
                    {t.quotations.respond}
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
};
