import React, { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import {
  FileCheck2,
  Search,
  CheckCircle2,
  XCircle,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useGetRentals } from "@/services/api/queries/useAdminQueries";
import { useUpdateRentalStatusMutation } from "@/services/api/mutations/useAdminMutations";
import { useLanguage } from "@/context/LanguageContext";

interface RentalsPageProps {
  statusFilter?: "all" | "pending" | "active" | "completed" | "cancelled";
}

export const RentalsPage: React.FC<RentalsPageProps> = ({
  statusFilter = "all",
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState<string>("");

  const {
    data: rentalsData = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetRentals();

  const updateStatusMutation = useUpdateRentalStatusMutation();

  const handleUpdateStatus = async (
    id: string,
    status: "active" | "completed" | "cancelled"
  ) => {
    try {
      await updateStatusMutation.mutateAsync({ id, status });
      toast.success(`Contract ${id} status set to ${status}.`);
    } catch {
      toast.error("Failed to update contract status.");
    }
  };

  // Use only real backend contracts — no fake mock fallbacks
  const safeRentals = Array.isArray(rentalsData) ? rentalsData : [];

  const filteredRentals = safeRentals.filter((r) => {
    if (!r) return false;
    const matchesStatus =
      statusFilter === "all"
        ? true
        : (r.status || "").toLowerCase() === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      String(r.id || "").toLowerCase().includes(q) ||
      (r.machineTitle || "").toLowerCase().includes(q) ||
      (r.renterName || "").toLowerCase().includes(q) ||
      (r.ownerName || "").toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const getPageMeta = () => {
    const badgeText = t.contracts.totalBadge.replace(
      "{count}",
      String(filteredRentals.length)
    );
    switch (statusFilter) {
      case "pending":
        return {
          title: t.contracts.titlePending,
          description: t.contracts.descPending,
          badge: badgeText,
          badgeColor:
            "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        };
      case "active":
        return {
          title: t.contracts.titleActive,
          description: t.contracts.descActive,
          badge: badgeText,
          badgeColor:
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        };
      case "completed":
        return {
          title: t.contracts.titleCompleted,
          description: t.contracts.descCompleted,
          badge: badgeText,
          badgeColor:
            "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
        };
      case "cancelled":
        return {
          title: t.contracts.titleCancelled,
          description: t.contracts.descCancelled,
          badge: badgeText,
          badgeColor:
            "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
        };
      default:
        return {
          title: t.contracts.titleAll,
          description: t.contracts.descAll,
          badge: badgeText,
          badgeColor: "bg-primary/10 text-primary border-primary/20",
        };
    }
  };

  const meta = getPageMeta();

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        description={meta.description}
        badge={
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeColor}`}
          >
            {meta.badge}
          </span>
        }
        actions={
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`}
            />
            <span>{t.contracts.syncBtn}</span>
          </button>
        }
      />

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.contracts.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted/50 border border-border text-foreground text-xs focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground"
          />
        </div>

        <span className="text-xs text-muted-foreground font-medium hidden sm:inline-block">
          {t.contracts.showingCount
            .replace("{shown}", String(filteredRentals.length))
            .replace("{total}", String(safeRentals.length))}
        </span>
      </div>

      {isLoading ? (
        <LoadingSpinner message={t.contracts.loading} />
      ) : filteredRentals.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title={t.contracts.emptyTitle}
          description={t.contracts.emptyDesc}
          action={
            searchQuery ? (
              <button
                onClick={() => setSearchQuery("")}
                className="px-4 py-2 rounded-lg bg-primary text-white font-bold text-xs"
              >
                {t.common.clearSearch}
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">{t.contracts.colId}</th>
                  <th className="py-3.5 px-4">{t.contracts.colMachine}</th>
                  <th className="py-3.5 px-4">{t.contracts.colRenter}</th>
                  <th className="py-3.5 px-4">{t.contracts.colWindow}</th>
                  <th className="py-3.5 px-4">{t.contracts.colValue}</th>
                  <th className="py-3.5 px-4">{t.contracts.colState}</th>
                  <th className="py-3.5 px-4 text-right">
                    {t.contracts.colActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredRentals.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-primary">
                      {r.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-foreground truncate max-w-xs">
                        {r.machineTitle}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {r.ownerName}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-foreground truncate max-w-xs">
                        {r.renterName}
                      </p>
                      <p className="text-muted-foreground truncate max-w-xs">
                        {r.renterEmail}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-muted-foreground">
                      <p className="flex items-center gap-1 font-medium text-foreground">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        {r.startDate} → {r.endDate}
                      </p>
                      <p className="text-[11px]">
                        {t.contracts.rentalDays.replace(
                          "{days}",
                          String(r.totalDays || 0)
                        )}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-mono font-bold text-foreground">
                        {Number(r.totalAmount || 0).toLocaleString()} ETB
                      </p>
                      <span className="text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                        {r.paymentStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={r.status} />
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {r.status === "pending" && (
                          <button
                            onClick={() => handleUpdateStatus(r.id, "active")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-[11px] transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{t.contracts.authorize}</span>
                          </button>
                        )}

                        {r.status === "active" && (
                          <button
                            onClick={() =>
                              handleUpdateStatus(r.id, "completed")
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{t.contracts.markCompleted}</span>
                          </button>
                        )}

                        {r.status !== "cancelled" &&
                          r.status !== "completed" && (
                            <button
                              onClick={() =>
                                handleUpdateStatus(r.id, "cancelled")
                              }
                              title={t.common.cancel}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
