import React from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { FileCheck, RefreshCw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export const QuotationsPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.quotations.title}
        description={t.quotations.description}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border bg-primary/10 text-primary border-primary/20">
            {t.quotations.badge.replace("{count}", "0")}
          </span>
        }
        actions={
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border border-border bg-card hover:bg-muted text-foreground transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t.common.reload}</span>
          </button>
        }
      />

      <EmptyState
        icon={FileCheck}
        title={t.quotations.emptyTitle}
        description={t.quotations.emptyDesc}
      />
    </div>
  );
};
