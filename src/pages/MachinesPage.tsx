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
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  Calendar,
  MapPin,
  ImageOff,
  Eye,
  Camera,
} from "lucide-react";
import { toast } from "sonner";
import { formatTypeName } from "@/utils/formatters";
import {
  useGetMachineList,
  useGetMachineStatuses,
  useGetMachineImage,
} from "@/services/api/queries/useMachineQueries";
import { useDeleteMachineMutation } from "@/services/api/mutations/useMachineMutations";
import { CreateMachineModal } from "@/components/machines/CreateMachineModal";
import { Machine } from "@/types/machine";
import { getModelImageUrl } from "@/utils/modelImage";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { extractErrorMessage } from "@/utils/errors";

interface MachinesPageProps {
  statusFilter?: "all" | "pending" | "approved" | "maintenance";
}


function renderStatusBadge(status?: string | null) {
  const s = (status || "").toUpperCase();
  switch (s) {
    case "AVAILABLE":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          Available
        </span>
      );
    case "RENTED":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
          Rented
        </span>
      );
    case "MAINTENANCE":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
          Maintenance
        </span>
      );
    case "UNAVAILABLE":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
          Unavailable
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-muted text-muted-foreground border border-border">
          {formatTypeName(s || "Unknown")}
        </span>
      );
  }
}

interface MachineCardProps {
  machine: Machine;
  onDelete: (machine: Machine, e: React.MouseEvent) => void;
  deletePending: boolean;
}

const MachineCard: React.FC<MachineCardProps> = ({
  machine: m,
  onDelete,
  deletePending,
}) => {
  const { data: machineImage } = useGetMachineImage(m.id);

  const uploadedImageSrc = machineImage?.content
    ? (machineImage.content.startsWith("data:")
        ? machineImage.content
        : `data:image/jpeg;base64,${machineImage.content}`)
    : null;

  const modelImageUrl = getModelImageUrl(m.machineModel?.slug);
  const displayImageSrc = uploadedImageSrc || m.image || (m as any).imageUrl || modelImageUrl;
  const isApproved = m.registrationStatus === "APPROVED";

  return (
    <div
      key={m.id}
      className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
    >
      <div>
        {/* Image Container */}
        <div className="relative w-full h-44 bg-muted/30 border-b border-border flex items-center justify-center p-3 overflow-hidden">
          {displayImageSrc ? (
            <img
              src={displayImageSrc}
              alt={m.machineModel?.name || m.license}
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-sm"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60">
              <ImageOff className="w-8 h-8 stroke-[1.5]" />
              <span className="text-[11px] font-medium">No Image Available</span>
            </div>
          )}

          {/* Top Left Badges */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
            {renderStatusBadge(m.currentStatus)}
            {uploadedImageSrc && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 backdrop-blur-sm">
                <Camera className="w-2.5 h-2.5" />
                <span>Photo</span>
              </span>
            )}
          </div>

          {/* Top Right Platform Badge */}
          <div className="absolute top-2.5 right-2.5">
            {isApproved ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 backdrop-blur-sm">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 backdrop-blur-sm">
                <ShieldAlert className="w-3 h-3" />
                <span>Pending</span>
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-mono font-black text-base text-foreground group-hover:text-primary transition-colors">
                {m.license}
              </h3>
              <p className="text-xs font-semibold text-foreground mt-0.5 truncate max-w-[220px]">
                {m.machineModel?.name || "Heavy Equipment Unit"}
              </p>
            </div>

            <span className="text-[10px] font-mono text-muted-foreground bg-muted/80 px-2 py-0.5 rounded-md border border-border">
              #{m.id}
            </span>
          </div>

          {/* Specs Row */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1 border-t border-border/60">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{m.yearManufactured || "N/A"}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Location #{m.activeLocation || 0}</span>
            </div>
          </div>

          {/* Description Excerpt */}
          {m.description && (
            <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
              {m.description}
            </p>
          )}
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="p-4 pt-0 border-t border-border/60 mt-2 flex items-center gap-2">
        <Link
          to={`/machines/${m.id}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-primary/10 hover:bg-primary text-primary hover:text-white transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Detail</span>
        </Link>

        <button
          onClick={(e) => onDelete(m, e)}
          disabled={deletePending}
          className="p-2 rounded-xl text-rose-600 hover:bg-rose-500/10 border border-rose-500/20 transition-colors disabled:opacity-50"
          title="Delete machine unit"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const MachinesPage: React.FC<MachinesPageProps> = ({
  statusFilter = "all",
}) => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [operatingStatusFilter, setOperatingStatusFilter] = useState<string>("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  // TanStack Query for owner machines
  const {
    data: machines = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetMachineList();

  const { data: machineStatuses = [] } = useGetMachineStatuses();
  const deleteMutation = useDeleteMachineMutation();

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    variant: "danger" | "warning" | "success" | "primary";
    onConfirm: () => Promise<void>;
  } | null>(null);

  const handleDeleteMachine = (m: Machine, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setConfirmModal({
      isOpen: true,
      title: "Delete Machine",
      description: `Are you sure you want to permanently delete machine "${m.license}" from your fleet? This action cannot be undone.`,
      confirmText: "Delete Machine",
      variant: "danger",
      onConfirm: async () => {
        try {
          await deleteMutation.mutateAsync(m.id);
          toast.success("Machine removed from your fleet.");
          setConfirmModal(null);
          refetch();
        } catch (err: any) {
          const msg = extractErrorMessage(err, "Failed to delete machine.");
          toast.error(msg);
        }
      },
    });
  };

  // Filter machines based on route filter, search query, and dropdown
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
      const matchYear = String(m.yearManufactured || "").includes(q);
      const matchDesc = m.description?.toLowerCase().includes(q);

      if (!matchLicense && !matchModel && !matchYear && !matchDesc) {
        return false;
      }
    }

    return true;
  });

  // getStatusBadge moved to renderStatusBadge

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="My Machines"
        description="Manage equipment units registered to your fleet, view specifications, and track live operating status."
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border bg-primary/10 text-primary border-primary/20">
            {filteredMachines.length} Units Listed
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
              <span>Add Machine</span>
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
            placeholder="Search license plate, model, year, condition..."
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

      {/* Main Content: Card Grid */}
      {isLoading ? (
        <LoadingSpinner message="Loading your machinery fleet..." />
      ) : filteredMachines.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No machines found"
          description={
            searchQuery || operatingStatusFilter !== "ALL"
              ? "No machines match your active filters. Try clearing your search parameters."
              : "You have not registered any machinery units yet. Click 'Add Machine' above to get started."
          }
          action={
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Register First Machine</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMachines.map((m: Machine) => (
            <MachineCard
              key={m.id}
              machine={m}
              onDelete={handleDeleteMachine}
              deletePending={deleteMutation.isPending}
            />
          ))}
        </div>
      )}

      {/* Create Machine Modal */}
      <CreateMachineModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          refetch();
        }}
      />

      {/* Confirmation Modal */}
      {confirmModal && (
        <ConfirmationModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          confirmText={confirmModal.confirmText}
          variant={confirmModal.variant}
          onConfirm={confirmModal.onConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}
    </div>
  );
};
