import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/common/PageHeader";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import {
  Truck,
  Search,
  Plus,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { formatTypeName } from "@/utils/formatters";
import {
  useGetMachineList,
  useGetMachineStatuses,
} from "@/services/api/queries/useMachineQueries";
import { useApproveMachineMutation } from "@/services/api/mutations/useMachineMutations";
import { CreateMachineModal } from "@/components/machines/CreateMachineModal";
import { Machine } from "@/types/machine";
import { getModelImageUrl } from "@/utils/modelImage";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";

interface MachinesPageProps {
  statusFilter?: "all" | "pending" | "approved" | "maintenance";
}

export const MachinesPage: React.FC<MachinesPageProps> = ({
  statusFilter = "all",
}) => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [operatingStatusFilter, setOperatingStatusFilter] = useState<string>("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  // TanStack Query for machine list
  const {
    data: machines = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetMachineList({ pageNumber: 0, pageSize: 50 });

  const { data: machineStatuses = [] } = useGetMachineStatuses();

  const approveMutation = useApproveMachineMutation();

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    variant: "danger" | "warning" | "success" | "primary";
    onConfirm: () => Promise<void>;
  } | null>(null);

  const handleQuickApprove = (m: Machine) => {
    setConfirmModal({
      isOpen: true,
      title: "Approve Machine",
      description: `Are you sure you want to approve machine "${m.license}"? It will become verified and visible on the marketplace.`,
      confirmText: "Approve Machine",
      variant: "success",
      onConfirm: async () => {
        try {
          await approveMutation.mutateAsync(m.id);
          toast.success("Machine approved successfully.");
          setConfirmModal(null);
          refetch();
        } catch {
          toast.error("Failed to approve machine.");
        }
      },
    });
  };

  // Filter machines based on statusFilter prop, search query, and dropdown filter
  const filteredMachines = machines.filter((m: Machine) => {
    if (!m) return false;

    // Route-level status filter
    if (statusFilter === "pending" && m.registrationStatus === "APPROVED") {
      return false;
    }
    if (statusFilter === "approved" && m.registrationStatus !== "APPROVED") {
      return false;
    }
    if (
      statusFilter === "maintenance" &&
      m.currentStatus?.toUpperCase() !== "MAINTENANCE"
    ) {
      return false;
    }

    // Operating status dropdown filter
    if (
      operatingStatusFilter !== "ALL" &&
      m.currentStatus?.toUpperCase() !== operatingStatusFilter
    ) {
      return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchLicense = m.license?.toLowerCase().includes(q);
      const matchModel = m.machineModel?.name?.toLowerCase().includes(q);
      const matchOwner = m.owner?.businessName?.toLowerCase().includes(q);
      const matchYear = String(m.yearManufactured || "").includes(q);
      const matchId = String(m.id).includes(q);
      const matchDesc = m.description?.toLowerCase().includes(q);

      if (!matchLicense && !matchModel && !matchOwner && !matchYear && !matchId && !matchDesc) {
        return false;
      }
    }

    return true;
  });

  const getPageMeta = () => {
    switch (statusFilter) {
      case "pending":
        return {
          title: "Pending Machines",
          description: "Machines submitted and waiting for administrator verification.",
          badge: `${filteredMachines.length} Pending`,
          badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        };
      case "approved":
        return {
          title: "Approved Machines",
          description: "Active machines verified for listing and client hire.",
          badge: `${filteredMachines.length} Verified`,
          badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        };
      case "maintenance":
        return {
          title: "Machines in Maintenance",
          description: "Equipment undergoing maintenance, servicing, or repairs.",
          badge: `${filteredMachines.length} In Service`,
          badgeColor: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
        };
      default:
        return {
          title: "Machines",
          description: "Equipment registry, technical specifications, and owner records.",
          badge: `${filteredMachines.length} Total Units`,
          badgeColor: "bg-primary/10 text-primary border-primary/20",
        };
    }
  };

  const meta = getPageMeta();

  const getStatusBadge = (status?: string | null) => {
    const s = (status || "").toUpperCase();
    switch (s) {
      case "AVAILABLE":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            Available
          </span>
        );
      case "RENTED":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            Rented
          </span>
        );
      case "MAINTENANCE":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            Maintenance
          </span>
        );
      case "UNAVAILABLE":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            Unavailable
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-muted text-muted-foreground border border-border">
            {formatTypeName(s || "Unknown")}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={meta.title}
        description={meta.description}
        badge={
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeColor}`}>
            {meta.badge}
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => refetch()}
              disabled={isRefetching}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-border bg-card hover:bg-muted text-foreground shadow-sm transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`} />
              <span>Reload</span>
            </button>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Machine</span>
            </button>
          </div>
        }
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl border border-border bg-card shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search license plate, model, owner, year..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
            <select
              value={operatingStatusFilter}
              onChange={(e) => setOperatingStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs font-medium focus:outline-none focus:border-primary"
            >
              <option value="ALL">All Operating Statuses</option>
              {machineStatuses.map((st) => (
                <option key={st} value={st}>
                  {formatTypeName(st)}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs text-muted-foreground font-medium hidden md:inline-block">
            Showing {filteredMachines.length} of {machines.length}
          </span>
        </div>
      </div>

      {/* Main Content */}
      {isLoading ? (
        <LoadingSpinner message="Loading machines catalog..." />
      ) : filteredMachines.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No machines found"
          description={
            searchQuery || operatingStatusFilter !== "ALL"
              ? "No machines matched your current filter criteria."
              : "No machines have been registered yet."
          }
          action={
            searchQuery || operatingStatusFilter !== "ALL" ? (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setOperatingStatusFilter("ALL");
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary/90 transition-colors"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary/90 transition-colors inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register First Machine</span>
              </button>
            )
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 w-16">ID</th>
                  <th className="py-3 px-4">License Plate</th>
                  <th className="py-3 px-4">Model & Classification</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Registration</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredMachines.map((m: Machine) => {
                  const isApproved = m.registrationStatus === "APPROVED";
                  return (
                    <tr
                      key={m.id}
                      className="hover:bg-muted/30 transition-colors group"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-muted-foreground">
                        #{m.id}
                      </td>

                      <td className="py-3.5 px-4">
                        {(() => {
                          const modelImageUrl = getModelImageUrl(m.machineModel?.slug);
                          return (
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-muted/40 border border-border/70 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden">
                                {modelImageUrl ? (
                                  <img
                                    src={modelImageUrl}
                                    alt={m.license || "Machine"}
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <Truck className="w-4 h-4 text-muted-foreground/50" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <Link
                                  to={`/machines/${m.id}`}
                                  className="font-bold text-foreground font-mono hover:text-primary transition-colors flex items-center gap-1.5"
                                >
                                  <span>{m.license}</span>
                                  <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                </Link>
                                {m.description && (
                                  <p className="text-[11px] text-muted-foreground truncate max-w-xs mt-0.5">
                                    {m.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-foreground">
                          {m.machineModel?.name || "Standard Model"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {m.machineModel?.subClassificationDto?.name || "Equipment"}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        {m.owner ? (
                          <Link
                            to={`/accounts/owners/${m.owner.id}`}
                            className="font-semibold text-foreground hover:text-primary transition-colors block"
                          >
                            {m.owner.businessName}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground italic">None</span>
                        )}
                        {m.owner?.mobile && (
                          <p className="text-[11px] font-mono text-muted-foreground">
                            {m.owner.mobile}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-foreground font-medium">
                        {m.yearManufactured || "—"}
                      </td>

                      <td className="py-3.5 px-4">
                        {getStatusBadge(m.currentStatus)}
                      </td>

                      <td className="py-3.5 px-4">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            <ShieldAlert className="w-3 h-3" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {!isApproved && (
                            <button
                              onClick={() => handleQuickApprove(m)}
                              disabled={approveMutation.isPending}
                              title="Approve machine"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-sm transition-colors disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}

                          <Link
                            to={`/machines/${m.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground font-semibold text-[11px] transition-colors"
                          >
                            <span>Details</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Machine Modal */}
      <CreateMachineModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {/* Confirmation Modal */}
      {confirmModal && (
        <ConfirmationModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          confirmText={confirmModal.confirmText}
          variant={confirmModal.variant}
          isLoading={approveMutation.isPending}
          onClose={() => setConfirmModal(null)}
          onConfirm={confirmModal.onConfirm}
        />
      )}
    </div>
  );
};
