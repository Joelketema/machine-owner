import React, { useState } from "react";
import { Link } from "react-router-dom";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { CreateMachineModal } from "@/components/machines/CreateMachineModal";
import { useAuth } from "@/context/AuthContext";
import { useGetMyAccountDetail } from "@/services/api/queries/useAccountQueries";
import {
  useGetMachineList,
  useGetMachineImage,
} from "@/services/api/queries/useMachineQueries";
import { Machine } from "@/types/machine";
import { formatTypeName } from "@/utils/formatters";
import { getModelImageUrl } from "@/utils/modelImage";
import {
  Truck,
  Plus,
  RefreshCw,
  Building2,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  MapPin,
  Eye,
  ArrowRight,
  ImageOff,
  Settings,
} from "lucide-react";

function renderOperatingStatusBadge(status?: string | null) {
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

const DashboardMachineCard: React.FC<{ machine: Machine }> = ({ machine: m }) => {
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

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between">
      <div>
        <div className="relative w-full h-40 bg-muted/30 border-b border-border flex items-center justify-center p-3 overflow-hidden">
          {displayImageSrc ? (
            <img
              src={displayImageSrc}
              alt={m.machineModel?.name || m.license || "Machine"}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60">
              <ImageOff className="w-7 h-7 stroke-[1.5]" />
              <span className="text-[11px] font-medium">No Image</span>
            </div>
          )}

          <div className="absolute top-2.5 left-2.5">
            {renderOperatingStatusBadge(m.currentStatus)}
          </div>

          <div className="absolute top-2.5 right-2.5">
            {isApproved ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <ShieldAlert className="w-3 h-3" />
                <span>Pending</span>
              </span>
            )}
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-mono font-bold text-sm text-foreground">
                {m.license || `Unit #${m.id}`}
              </h3>
              <p className="text-xs font-medium text-muted-foreground mt-0.5 truncate max-w-[220px]">
                {m.machineModel?.name || "Heavy Equipment Unit"}
              </p>
            </div>
            <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded-md border border-border">
              #{m.id}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t border-border/60">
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
        </div>
      </div>

      <div className="p-4 pt-0">
        <Link
          to={`/machines/${m.id}`}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-muted/40 hover:bg-muted text-foreground transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Machine Details</span>
        </Link>
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const {
    data: account,
    isLoading: isLoadingAccount,
    refetch: refetchAccount,
    isRefetching: isRefetchingAccount,
  } = useGetMyAccountDetail();

  const {
    data: machines = [],
    isLoading: isLoadingMachines,
    refetch: refetchMachines,
    isRefetching: isRefetchingMachines,
  } = useGetMachineList();

  const handleRefresh = () => {
    refetchAccount();
    refetchMachines();
  };

  const isRefreshing = isRefetchingAccount || isRefetchingMachines;

  const ownerDisplayName =
    account?.businessName?.trim() ||
    account?.username?.trim() ||
    user?.name?.trim() ||
    "Machine Owner";

  const isAccountVerified =
    account?.registrationStatus === "APPROVED" ||
    (account as any)?.registrationStatus === "VERIFIED";

  const totalMachines = machines.length;
  const availableMachines = machines.filter(
    (m) => m?.currentStatus?.toUpperCase() === "AVAILABLE"
  ).length;
  const rentedMachines = machines.filter(
    (m) => m?.currentStatus?.toUpperCase() === "RENTED"
  ).length;
  const pendingApprovalMachines = machines.filter(
    (m) => m?.registrationStatus !== "APPROVED"
  ).length;

  if (isLoadingAccount && isLoadingMachines) {
    return <LoadingSpinner message="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-base shrink-0">
              {ownerDisplayName ? (
                ownerDisplayName.charAt(0).toUpperCase()
              ) : (
                <Building2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">
                  Welcome, {ownerDisplayName}
                </h1>
                {account && (
                  isAccountVerified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Verified Owner</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      <ShieldAlert className="w-3 h-3" />
                      <span>Pending Verification</span>
                    </span>
                  )
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {account?.username ? `@${account.username}` : ""}
                {account?.username && (account?.region || account?.city) ? " • " : ""}
                {account?.region || account?.city
                  ? [account.city, account.region].filter(Boolean).join(", ")
                  : "Manage your registered machinery fleet and equipment status."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            <Link
              to="/settings"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Account Settings</span>
            </Link>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Machine</span>
            </button>
          </div>
        </div>

        {/* Live Fleet Summary Strip (Derived strictly from /machine/list) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-border/60">
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              Registered Machines
            </span>
            <p className="text-xl font-bold text-foreground mt-0.5">
              {totalMachines}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              Available
            </span>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {availableMachines}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              Currently Rented
            </span>
            <p className="text-xl font-bold text-sky-600 dark:text-sky-400 mt-0.5">
              {rentedMachines}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              Pending Approval
            </span>
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              {pendingApprovalMachines}
            </p>
          </div>
        </div>
      </div>

      {/* Owner's Machines Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Your Machinery Fleet
            </h2>
            <p className="text-xs text-muted-foreground">
              {totalMachines === 0
                ? "No machinery units registered yet."
                : `Showing ${Math.min(machines.length, 6)} of ${totalMachines} registered ${
                    totalMachines === 1 ? "machine" : "machines"
                  }`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {totalMachines > 0 && (
              <Link
                to="/machines"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
              >
                <span>View All Machines</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {isLoadingMachines ? (
          <LoadingSpinner message="Loading your machines..." />
        ) : machines.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No machines registered yet"
            description="Register your first heavy equipment unit to list it on the marketplace and manage its availability."
            action={
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Register Machine</span>
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {machines.slice(0, 6).map((m) => (
              <DashboardMachineCard key={m.id} machine={m} />
            ))}
          </div>
        )}
      </div>

      {/* Register Machine Modal */}
      <CreateMachineModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          refetchMachines();
        }}
      />
    </div>
  );
};
