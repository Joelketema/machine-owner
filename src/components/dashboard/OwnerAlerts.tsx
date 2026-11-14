import React from "react";
import { Inbox } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { usePendingQuoteCount } from "@/services/api/queries/useQuotationQueries";
import { AlertCard, AlertsSection } from "./AlertCard";

/** Owner dashboard: rent quotation requests waiting for this owner's price. */
export const OwnerAlerts: React.FC = () => {
  const { t } = useLanguage();
  const d = t.dashboard;
  const pending = usePendingQuoteCount();
  const n = pending.data ?? 0;
  return (
    <AlertsSection title={d.alertsTitle} allClearText={d.alertsAllClear} urgent={n > 0} allClear={!pending.isLoading && n === 0}>
      <AlertCard
        to="/quotations"
        icon={<Inbox className="w-6 h-6" />}
        title={d.pendingQuotesTitle}
        desc={d.pendingQuotesDesc}
        empty={d.pendingQuotesNone}
        action={d.quoteNow}
        n={pending.data}
        loading={pending.isLoading}
        tone="alert"
      />
    </AlertsSection>
  );
};
