import React, { useEffect, useState } from "react";
import { ViewableImage } from "@/components/common/ImageViewer";
import { useOnDemand } from "@/hooks/useOnDemand";
import { formatLocationValue } from "@/utils/location";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/common/PageHeader";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import {
  Truck,
  Search,
  Plus,
  RefreshCw,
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
import { useLanguage } from "@/context/LanguageContext";

interface MachinesPageProps {
  statusFilter?: "all" | "pending" | "approved" | "maintenance";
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
  const { t, lang, translateStatus } = useLanguage();
  const { data: machineImage } = useGetMachineImage(m.id);

  const uploadedImageSrc = machineImage?.content
    ? machineImage.content.startsWith("data:")
      ? machineImage.content
      : `data:image/jpeg;base64,${machineImage.content}`
    : null;

  const modelImageUrl = getModelImageUrl(m.machineModel?.slug);
  const displayImageSrc =
    uploadedImageSrc || m.image || (m as any).imageUrl || modelImageUrl;
  const isApproved = m.registrationStatus === "APPROVED";

  const statusUpper = (m.currentStatus || "").toUpperCase();
  const statusColorClass =
    statusUpper === "AVAILABLE"
      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
      : statusUpper === "RENTED"
      ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20"
      : statusUpper === "MAINTENANCE"
      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
      : statusUpper === "UNAVAILABLE"
      ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
      : "bg-muted text-muted-foreground border-border";

  return (
    <div
      key={m.id}
      className="rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between group"
    >
      <div>
        {/* Image Container */}
        <div className="relative w-full h-44 bg-muted/30 border-b border-border flex items-center justify-center p-3 overflow-hidden">
          {displayImageSrc ? (
            <ViewableImage src={displayImageSrc} title={m.machineModel?.name || m.license || ""} subtitle={m.license || undefined} className="w-full h-full flex items-center justify-center">
              <img
                src={displayImageSrc}
                alt={m.machineModel?.name || m.license}
                className="max-h-full max-w-full object-contain"
              />
            </ViewableImage>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60">
              <ImageOff className="w-8 h-8 stroke-[1.5]" />
              <span className="text-[11px] font-medium">
                {t.common.noImageAvailable}
              </span>
            </div>
          )}

          {/* Top Left Badges */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${statusColorClass}`}
            >
              {translateStatus(m.currentStatus)}
            </span>
            {uploadedImageSrc && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                <Camera className="w-2.5 h-2.5" />
                <span>{t.machines.photoBadge}</span>
              </span>
            )}
          </div>

          {/* Top Right Platform Badge */}
          <div className="absolute top-2.5 right-2.5">
            {isApproved ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-3 h-3" />
                <span>{t.status.APPROVED}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <ShieldAlert className="w-3 h-3" />
                <span>{t.status.PENDING}</span>
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-mono font-bold text-base text-foreground">
                {m.license}
              </h3>
              <p className="text-xs font-semibold text-foreground mt-0.5 truncate max-w-[220px]">
                {m.machineModel?.name?.split("|")[0]?.trim() ||
                  m.machineModel?.description ||
                  "—"}
              </p>
            </div>

            <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded-md border border-border">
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
              <span>
                {formatLocationValue(m.activeLocation, lang) || t.machineDetail.defaultYard}
              </span>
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
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-primary/10 hover:bg-primary text-primary hover:text-white transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{t.machines.viewDetail}</span>
        </Link>

        <button
          onClick={(e) => onDelete(m, e)}
          disabled={deletePending}
          className="p-2 rounded-lg text-rose-600 hover:bg-rose-500/10 border border-rose-500/20 transition-colors disabled:opacity-50"
          title={t.common.delete}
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
  const { t, lang, translateStatus } = useLanguage();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [operatingStatusFilter, setOperatingStatusFilter] =
    useState<string>("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  // /machines?register=1 (from the quote dialogs) opens the register form.
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    if (searchParams.get("register") !== "1") return;
    setIsCreateModalOpen(true);
    const next = new URLSearchParams(searchParams);
    next.delete("register");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const {
    data: machines = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetMachineList();

  const statusOptions = useOnDemand();
  const { data: machineStatuses = [] } = useGetMachineStatuses(statusOptions.wanted);
  const deleteMutation = useDeleteMachineMutation();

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
      title: t.machines.deleteTitle,
      description: t.machines.deleteDesc.replace("{license}", m.license || ""),
      confirmText: t.machines.deleteConfirm,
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

  const filteredMachines = machines.filter((m: Machine) => {
    if (!m) return false;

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

    if (
      operatingStatusFilter !== "ALL" &&
      m.currentStatus?.toUpperCase() !== operatingStatusFilter
    ) {
      return false;
    }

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={t.machines.title}
        description={t.machines.description}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border bg-primary/10 text-primary border-primary/20">
            {t.machines.unitsListed.replace(
              "{count}",
              String(filteredMachines.length)
            )}
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => refetch()}
              disabled={isRefetching}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`}
              />
              <span>{t.common.reload}</span>
            </button>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.machines.addMachine}</span>
            </button>
          </div>
        }
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-xl border border-border bg-card">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.machines.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
            <select
              {...statusOptions.handlers}
              value={operatingStatusFilter}
              onChange={(e) => setOperatingStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-muted/40 border border-border text-foreground text-xs font-medium focus:outline-none focus:border-primary"
            >
              <option value="ALL">{t.machines.allStatuses}</option>
              {machineStatuses.map((st) => (
                <option key={st} value={st}>
                  {translateStatus(st) || formatTypeName(st)}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs text-muted-foreground font-medium hidden md:inline-block">
            {t.machines.showingCount
              .replace("{shown}", String(filteredMachines.length))
              .replace("{total}", String(machines.length))}
          </span>
        </div>
      </div>

      {/* Main Content: Card Grid */}
      {isLoading ? (
        <LoadingSpinner message={t.machines.loading} />
      ) : filteredMachines.length === 0 ? (
        <EmptyState
          icon={Truck}
          title={t.machines.emptyTitle}
          description={
            searchQuery || operatingStatusFilter !== "ALL"
              ? t.machines.emptyFilteredDesc
              : t.machines.emptyInitialDesc
          }
          action={
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>{t.machines.registerFirst}</span>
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
