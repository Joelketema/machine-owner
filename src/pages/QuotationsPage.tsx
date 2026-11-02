import React from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { FileCheck, Plus, RefreshCw } from "lucide-react";

export const QuotationsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotations & Inquiries"
        description="Review rental rate quotes, client pricing inquiries, and bid proposals for your machinery fleet."
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border bg-primary/10 text-primary border-primary/20">
            0 Active Quotes
          </span>
        }
        actions={
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-border bg-card hover:bg-muted text-foreground shadow-sm transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload</span>
          </button>
        }
      />

      <EmptyState
        icon={FileCheck}
        title="No active quotations"
        description="You have no outstanding quotation requests. When clients request machinery pricing, quotes will appear here."
      />
    </div>
  );
};
