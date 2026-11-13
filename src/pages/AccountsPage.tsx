import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/common/PageHeader";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  Users2,
  Search,
  ShieldCheck,
  ShieldAlert,
  Building2,
  Building,
  UserCheck,
  UserX,
  Phone,
  Mail,
  RefreshCw,
  Plus,
  CheckCircle2,
  Info,
  MapPin,
  Briefcase,
  BadgeCheck,
  XCircle,
} from "lucide-react";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { OwnerAccount, RenterAccount } from "@/types/account";
import {
  useGetOwnerList,
  useGetRenterList,
  useGetStaffList,
} from "@/services/api/queries/useAccountQueries";
import {
  useApproveOwnerMutation,
  useApproveRenterMutation,
} from "@/services/api/mutations/useAccountMutations";
import { OwnerDetailModal } from "@/components/accounts/OwnerDetailModal";
import { RenterDetailModal } from "@/components/accounts/RenterDetailModal";
import { StaffDetailModal } from "@/components/accounts/StaffDetailModal";
import { CreateOwnerModal } from "@/components/accounts/CreateOwnerModal";
import { CreateRenterModal } from "@/components/accounts/CreateRenterModal";
import { CreateStaffModal } from "@/components/accounts/CreateStaffModal";
import { formatTypeName } from "@/utils/formatters";
import { toast } from "sonner";

interface AccountsPageProps {
  roleFilter?: "all" | "owner" | "renter" | "admin";
}

export const AccountsPage: React.FC<AccountsPageProps> = ({
  roleFilter = "all",
}) => {
  const [activeTab, setActiveTab] = useState<"owner" | "renter" | "admin">(
    roleFilter === "owner"
      ? "owner"
      : roleFilter === "renter"
      ? "renter"
      : roleFilter === "admin"
      ? "admin"
      : "owner"
  );
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Modals state
  const [selectedOwnerId, setSelectedOwnerId] = useState<number | string | null>(null);
  const [selectedRenterId, setSelectedRenterId] = useState<number | string | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<number | string | null>(null);

  const [isCreateOwnerOpen, setIsCreateOwnerOpen] = useState(false);
  const [isCreateRenterOpen, setIsCreateRenterOpen] = useState(false);
  const [isCreateStaffOpen, setIsCreateStaffOpen] = useState(false);

  // Only the tab on screen loads its list.
  const shownTab = roleFilter === "all" ? activeTab : roleFilter;

  // Queries
  const {
    data: owners = [],
    isLoading: isLoadingOwners,
    refetch: refetchOwners,
    isRefetching: isRefetchingOwners,
    isFetched: fetchedOwners,
  } = useGetOwnerList({ pageSize: 50 }, shownTab === "owner");

  const {
    data: renters = [],
    isLoading: isLoadingRenters,
    refetch: refetchRenters,
    isRefetching: isRefetchingRenters,
    isFetched: fetchedRenters,
  } = useGetRenterList({ pageSize: 50 }, shownTab === "renter");

  const {
    data: staff = [],
    isLoading: isLoadingStaff,
    refetch: refetchStaff,
    isRefetching: isRefetchingStaff,
    isFetched: fetchedStaff,
  } = useGetStaffList({ pageSize: 50 }, shownTab === "admin");

  // Mutations
  const approveOwnerMutation = useApproveOwnerMutation();
  const approveRenterMutation = useApproveRenterMutation();

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    variant: "danger" | "warning" | "success" | "primary";
    onConfirm: () => Promise<void>;
  } | null>(null);

  const handleToggleOwnerApprove = (owner: OwnerAccount) => {
    const isApproved = owner.registrationStatus === "APPROVED";
    if (isApproved) {
      setConfirmModal({
        isOpen: true,
        title: "Disapprove Owner Account",
        description: `Are you sure you want to revoke verified status for "${owner.businessName}"? This account will revert to pending status.`,
        confirmText: "Disapprove Account",
        variant: "warning",
        onConfirm: async () => {
          try {
            await approveOwnerMutation.mutateAsync(owner.id);
            toast.success("Owner account approval revoked.");
            setConfirmModal(null);
            refetchOwners();
          } catch {
            toast.error("Failed to revoke owner approval.");
          }
        },
      });
    } else {
      setConfirmModal({
        isOpen: true,
        title: "Approve Owner Account",
        description: `Are you sure you want to approve "${owner.businessName}"? The owner will become verified on the platform.`,
        confirmText: "Approve Account",
        variant: "success",
        onConfirm: async () => {
          try {
            await approveOwnerMutation.mutateAsync(owner.id);
            toast.success("Owner account approved successfully.");
            setConfirmModal(null);
            refetchOwners();
          } catch {
            toast.error("Failed to approve owner.");
          }
        },
      });
    }
  };

  const handleToggleRenterApprove = (renter: RenterAccount) => {
    const isApproved = renter.registrationStatus === "APPROVED";
    if (isApproved) {
      setConfirmModal({
        isOpen: true,
        title: "Disapprove Renter Account",
        description: `Are you sure you want to revoke verified status for "${renter.businessName}"? This account will revert to pending status.`,
        confirmText: "Disapprove Account",
        variant: "warning",
        onConfirm: async () => {
          try {
            await approveRenterMutation.mutateAsync(renter.id);
            toast.success("Renter account approval revoked.");
            setConfirmModal(null);
            refetchRenters();
          } catch {
            toast.error("Failed to revoke renter approval.");
          }
        },
      });
    } else {
      setConfirmModal({
        isOpen: true,
        title: "Approve Renter Account",
        description: `Are you sure you want to approve "${renter.businessName}"? The renter will become verified on the platform.`,
        confirmText: "Approve Account",
        variant: "success",
        onConfirm: async () => {
          try {
            await approveRenterMutation.mutateAsync(renter.id);
            toast.success("Renter account approved successfully.");
            setConfirmModal(null);
            refetchRenters();
          } catch {
            toast.error("Failed to approve renter.");
          }
        },
      });
    }
  };

  const handleRefreshAll = () => {
    if (shownTab === "owner") refetchOwners();
    else if (shownTab === "renter") refetchRenters();
    else refetchStaff();
  };

  const isAnyRefetching = isRefetchingOwners || isRefetchingRenters || isRefetchingStaff;

  // Filtered lists
  const q = searchQuery.toLowerCase();

  const filteredOwners = owners.filter((o) => {
    return (
      (o.businessName || "").toLowerCase().includes(q) ||
      (o.username || "").toLowerCase().includes(q) ||
      (o.email || "").toLowerCase().includes(q) ||
      (o.mobile || "").toLowerCase().includes(q) ||
      (o.tin || "").toLowerCase().includes(q) ||
      (o.city || "").toLowerCase().includes(q)
    );
  });

  const filteredRenters = renters.filter((r) => {
    return (
      (r.businessName || "").toLowerCase().includes(q) ||
      (r.username || "").toLowerCase().includes(q) ||
      (r.email || "").toLowerCase().includes(q) ||
      (r.mobile || "").toLowerCase().includes(q) ||
      (r.tin || "").toLowerCase().includes(q) ||
      (r.businessSector || "").toLowerCase().includes(q) ||
      (r.city || "").toLowerCase().includes(q)
    );
  });

  const filteredStaff = staff.filter((s) => {
    const fullName = `${s.firstName || ""} ${s.middleName || ""}`.toLowerCase();
    return (
      fullName.includes(q) ||
      (s.employeeId || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q) ||
      (s.mobile || "").toLowerCase().includes(q)
    );
  });

  // Effective tab to render
  const currentTab = roleFilter === "all" ? activeTab : (roleFilter as "owner" | "renter" | "admin");

  const getPageMeta = () => {
    switch (roleFilter) {
      case "owner":
        return {
          title: "Owners Directory",
          description: "Registered equipment suppliers and verified machinery owners.",
          badge: `${filteredOwners.length} Owners`,
          badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        };
      case "renter":
        return {
          title: "Renters & Contractors",
          description: "Civil engineering firms, project managers, and contractors hiring machinery.",
          badge: `${filteredRenters.length} Renters`,
          badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        };
      case "admin":
        return {
          title: "Administrator Privileges & Staff",
          description: "Internal Fetann Machine platform managers, auditors, and operations directors.",
          badge: `${filteredStaff.length} Staff`,
          badgeColor: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
        };
      default:
        return {
          title: "User & Company Accounts",
          description: "Supervise verified business identities, owner credentials, and platform access.",
          badge:
            shownTab === "owner"
              ? `${owners.length} Owners`
              : shownTab === "renter"
              ? `${renters.length} Renters`
              : `${staff.length} Staff`,
          badgeColor: "bg-primary/10 text-primary border-primary/20",
        };
    }
  };

  const meta = getPageMeta();

  return (
    <div className="space-y-6">
      {/* Top Header */}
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
              onClick={handleRefreshAll}
              disabled={isAnyRefetching}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-border bg-card hover:bg-muted text-foreground shadow-sm transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAnyRefetching ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            {currentTab === "owner" && (
              <button
                onClick={() => setIsCreateOwnerOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Register Owner</span>
              </button>
            )}

            {currentTab === "renter" && (
              <button
                onClick={() => setIsCreateRenterOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Register Renter</span>
              </button>
            )}

            {currentTab === "admin" && (
              <button
                onClick={() => setIsCreateStaffOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Staff</span>
              </button>
            )}
          </div>
        }
      />

      {/* Role Tabs (Visible when on /accounts overview) */}
      {roleFilter === "all" && (
        <div className="flex items-center gap-2 p-1.5 rounded-2xl border border-border bg-card w-fit shadow-sm">
          <button
            onClick={() => setActiveTab("owner")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "owner"
                ? "bg-primary text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Owners{fetchedOwners ? ` (${filteredOwners.length})` : ""}</span>
          </button>

          <button
            onClick={() => setActiveTab("renter")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "renter"
                ? "bg-primary text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Renters & Contractors{fetchedRenters ? ` (${filteredRenters.length})` : ""}</span>
          </button>

          <button
            onClick={() => setActiveTab("admin")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "admin"
                ? "bg-primary text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <BadgeCheck className="w-4 h-4" />
            <span>Platform Staff{fetchedStaff ? ` (${filteredStaff.length})` : ""}</span>
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-card shadow-sm">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${
              currentTab === "owner"
                ? "owners by business name, TIN, email, phone, city..."
                : currentTab === "renter"
                ? "contractors by company, sector, email, mobile, city..."
                : "staff members by name, employee ID, phone, email..."
            }`}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-muted/50 border border-border text-foreground text-xs focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground"
          />
        </div>

        <span className="text-xs text-muted-foreground font-medium hidden sm:inline-block">
          Showing{" "}
          {currentTab === "owner"
            ? filteredOwners.length
            : currentTab === "renter"
            ? filteredRenters.length
            : filteredStaff.length}{" "}
          records
        </span>
      </div>

      {/* ==================== 1. OWNERS TABLE ==================== */}
      {currentTab === "owner" && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Owner ID</th>
                  <th className="py-3.5 px-4">Company / Business Name</th>
                  <th className="py-3.5 px-4">Contact Details</th>
                  <th className="py-3.5 px-4">Tax ID (TIN)</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoadingOwners ? (
                  [1, 2, 3, 4].map((i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-10" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-44" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-36" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-24" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-28" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                      <td className="py-4 px-4 text-right"><div className="h-4 bg-muted rounded w-20 ml-auto" /></td>
                    </tr>
                  ))
                ) : filteredOwners.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <Building2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="font-semibold text-foreground">No owners found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Try adjusting your search query or register a new owner.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredOwners.map((owner) => {
                    const isApproved = owner.registrationStatus === "APPROVED";

                    return (
                      <tr key={owner.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-[11px] text-muted-foreground">
                          #{owner.id}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black flex items-center justify-center text-xs flex-shrink-0 border border-amber-500/20">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-foreground">{owner.businessName}</p>
                              <p className="text-[11px] font-mono text-muted-foreground">
                                @{owner.username}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-muted-foreground space-y-0.5">
                          <p className="flex items-center gap-1.5 text-foreground">
                            <Phone className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                            <span>{owner.mobile}</span>
                          </p>
                          {owner.email && (
                            <p className="flex items-center gap-1.5 truncate max-w-[200px]">
                              <Mail className="w-3 h-3 text-primary flex-shrink-0" />
                              <span>{owner.email}</span>
                            </p>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-medium text-foreground">
                          {owner.tin || "—"}
                        </td>

                        <td className="py-3.5 px-4 text-muted-foreground">
                          <div className="flex items-center gap-1 truncate max-w-[180px]">
                            <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                            <span>{[owner.city, owner.region].filter(Boolean).join(", ") || "Ethiopia"}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          {isApproved ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Verified</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              <ShieldAlert className="w-3 h-3" />
                              <span>Pending</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {isApproved ? (
                              <button
                                onClick={() => handleToggleOwnerApprove(owner)}
                                disabled={approveOwnerMutation.isPending}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 transition-colors shadow-sm disabled:opacity-50"
                                title="Revoke owner approval"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Disapprove</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleOwnerApprove(owner)}
                                disabled={approveOwnerMutation.isPending}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                            )}

                            <Link
                              to={`/accounts/owners/${owner.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5" />
                              <span>Details</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== 2. RENTERS TABLE ==================== */}
      {currentTab === "renter" && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Renter ID</th>
                  <th className="py-3.5 px-4">Contractor / Firm</th>
                  <th className="py-3.5 px-4">Sector & Type</th>
                  <th className="py-3.5 px-4">Contact Details</th>
                  <th className="py-3.5 px-4">Tax ID (TIN)</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoadingRenters ? (
                  [1, 2, 3, 4].map((i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-10" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-44" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-28" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-36" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                      <td className="py-4 px-4 text-right"><div className="h-4 bg-muted rounded w-20 ml-auto" /></td>
                    </tr>
                  ))
                ) : filteredRenters.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <Building className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="font-semibold text-foreground">No renters found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Register a renter using the button above.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredRenters.map((renter) => {
                    const isApproved = renter.registrationStatus === "APPROVED";

                    return (
                      <tr key={renter.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-[11px] text-muted-foreground">
                          #{renter.id}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black flex items-center justify-center text-xs flex-shrink-0 border border-emerald-500/20">
                              <Building className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-foreground">{renter.businessName}</p>
                              <p className="text-[11px] font-mono text-muted-foreground">
                                @{renter.username}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="space-y-0.5">
                            <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                              {renter.businessSector ? formatTypeName(renter.businessSector) : "Construction"}
                            </span>
                            <p className="text-[10px] text-muted-foreground">
                              {renter.organizationType || "Private"}
                            </p>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-muted-foreground space-y-0.5">
                          <p className="flex items-center gap-1.5 text-foreground">
                            <Phone className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                            <span>{renter.mobile}</span>
                          </p>
                          {renter.email && (
                            <p className="flex items-center gap-1.5 truncate max-w-[200px]">
                              <Mail className="w-3 h-3 text-primary flex-shrink-0" />
                              <span>{renter.email}</span>
                            </p>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-medium text-foreground">
                          {renter.tin || "—"}
                        </td>

                        <td className="py-3.5 px-4">
                          {isApproved ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Verified</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              <ShieldAlert className="w-3 h-3" />
                              <span>Pending</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {isApproved ? (
                              <button
                                onClick={() => handleToggleRenterApprove(renter)}
                                disabled={approveRenterMutation.isPending}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 transition-colors shadow-sm disabled:opacity-50"
                                title="Revoke renter approval"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Disapprove</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleRenterApprove(renter)}
                                disabled={approveRenterMutation.isPending}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                            )}

                            <Link
                              to={`/accounts/renters/${renter.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5" />
                              <span>Details</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== 3. PLATFORM STAFF TABLE ==================== */}
      {currentTab === "admin" && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Staff ID</th>
                  <th className="py-3.5 px-4">Employee Details</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Date Enrolled</th>
                  <th className="py-3.5 px-4">Operational Status</th>
                  <th className="py-3.5 px-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoadingStaff ? (
                  [1, 2, 3].map((i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-10" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-40" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-28" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-32" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-24" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                      <td className="py-4 px-4 text-right"><div className="h-4 bg-muted rounded w-16 ml-auto" /></td>
                    </tr>
                  ))
                ) : filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <BadgeCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="font-semibold text-foreground">No staff members found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Enroll a new team member using the Add Staff button above.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((member) => (
                    <tr key={member.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-[11px] text-muted-foreground">
                        #{member.id}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-black flex items-center justify-center text-xs flex-shrink-0 border border-indigo-500/20">
                            {member.firstName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-foreground">
                              {member.firstName} {member.middleName || ""}
                            </p>
                            <p className="text-[11px] font-mono text-muted-foreground">
                              Emp ID: {member.employeeId}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-foreground font-mono">
                        {member.mobile}
                      </td>

                      <td className="py-3.5 px-4 text-muted-foreground">
                        {member.email || "—"}
                      </td>

                      <td className="py-3.5 px-4 text-muted-foreground">
                        {member.dateCreated ? new Date(member.dateCreated).toLocaleDateString() : "—"}
                      </td>

                      <td className="py-3.5 px-4">
                        {member.active ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <UserCheck className="w-3 h-3" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                            <UserX className="w-3 h-3" />
                            <span>Inactive</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedStaffId(member.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Info className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <OwnerDetailModal
        id={selectedOwnerId}
        onClose={() => setSelectedOwnerId(null)}
      />

      <RenterDetailModal
        id={selectedRenterId}
        onClose={() => setSelectedRenterId(null)}
      />

      <StaffDetailModal
        id={selectedStaffId}
        onClose={() => setSelectedStaffId(null)}
      />

      <CreateOwnerModal
        isOpen={isCreateOwnerOpen}
        onClose={() => setIsCreateOwnerOpen(false)}
      />

      <CreateRenterModal
        isOpen={isCreateRenterOpen}
        onClose={() => setIsCreateRenterOpen(false)}
      />

      <CreateStaffModal
        isOpen={isCreateStaffOpen}
        onClose={() => setIsCreateStaffOpen(false)}
      />

      {/* Confirmation Modal */}
      {confirmModal && (
        <ConfirmationModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          confirmText={confirmModal.confirmText}
          variant={confirmModal.variant}
          isLoading={approveOwnerMutation.isPending || approveRenterMutation.isPending}
          onClose={() => setConfirmModal(null)}
          onConfirm={confirmModal.onConfirm}
        />
      )}
    </div>
  );
};
