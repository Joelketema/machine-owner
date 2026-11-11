import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bell, BellOff, FileCheck, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { usePendingQuoteCount, useQuotationRequests } from "@/services/api/queries/useQuotationQueries";
import { requestState } from "@/types/quotation";
import { byNewest, formatDate, itemDuration, itemTitle } from "@/utils/quotation";

/** Top-bar bell: pending quote requests count, with the newest ones in a dropdown. */
export const NotificationBell: React.FC = () => {
  const { t } = useLanguage();
  const n = t.notifications;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data: count = 0 } = usePendingQuoteCount();
  const { data: requests = [], isLoading } = useQuotationRequests();
  const newest = requests.filter((r) => requestState(r) === "open").sort(byNewest).slice(0, 3);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="relative" ref={ref}>
      <button
        id="notifications-button"
        onClick={() => setOpen((v) => !v)}
        className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground relative transition-colors"
        title={n.title}
        aria-label={count ? `${n.title} (${count})` : n.title}
        aria-expanded={open}
      >
        <Bell className="w-4 h-4" />
        {count > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-card">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-full sm:mt-2 sm:w-80 z-50 rounded-xl border border-border bg-card shadow-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <p className="text-xs font-bold text-foreground">{n.title}</p>
            {count > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-bold">
                {count}
              </span>
            )}
          </div>

          {count === 0 ? (
            <div className="px-4 py-8 text-center">
              <BellOff className="w-6 h-6 mx-auto mb-2 text-muted-foreground/60" />
              <p className="text-xs text-muted-foreground">{n.empty}</p>
            </div>
          ) : (
            <>
              <Link
                to="/quotations"
                onClick={close}
                className="flex items-center gap-3 px-4 py-3 bg-amber-500/5 hover:bg-amber-500/10 transition-colors"
              >
                <span className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <FileCheck className="w-4 h-4" />
                </span>
                <p className="text-xs font-semibold text-foreground">
                  {t.dashboard.quoteRequestsWaiting.replace("{count}", String(count))}
                </p>
              </Link>
              {isLoading ? (
                <div className="py-4 flex justify-center">
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <ul className="divide-y divide-border border-t border-border">
                  {newest.map((r) => (
                    <li key={r.id}>
                      <Link
                        to={`/quotations?request=${r.id}`}
                        onClick={close}
                        className="block px-4 py-2.5 hover:bg-muted/40 transition-colors"
                      >
                        <p className="text-xs font-bold text-foreground truncate">{itemTitle(r.requestItem)}</p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {t.quotations.colQty} {r.requestItem?.quantity ?? "—"} • {itemDuration(r.requestItem)} •{" "}
                          {formatDate(r.createdDate)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/quotations"
                onClick={close}
                className="flex items-center justify-center gap-1 px-4 py-2.5 border-t border-border text-xs font-bold text-primary hover:bg-muted/40"
              >
                {t.dashboard.viewAllQuotes}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
};
