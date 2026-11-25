import React, { useState, useEffect } from "react";
import { formatLocationValue } from "@/utils/location";
import { Link } from "react-router-dom";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { CreateMachineModal } from "@/components/machines/CreateMachineModal";
import { BenefitsModal } from "@/components/dashboard/BenefitsModal";
import { QuoteRequestsCard } from "@/components/dashboard/QuoteRequestsCard";
import { RentalRequestsBoard } from "@/components/rentalRequests/RentalRequestsBoard";
import { OwnerAlerts } from "@/components/dashboard/OwnerAlerts";
import { SupportBubble } from "@/components/support/SupportBubble";
import { PublicNotices } from "@/components/dashboard/PublicNotices";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useGetMyAccountDetail } from "@/services/api/queries/useAccountQueries";
import {
  useGetMachineList,
  useGetMachineImage,
} from "@/services/api/queries/useMachineQueries";
import { Machine } from "@/types/machine";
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
  Sparkles,
} from "lucide-react";

const DashboardMachineCard: React.FC<{ machine: Machine }> = ({ machine: m }) => {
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
              <span className="text-[11px] font-medium">{t.common.noImage}</span>
            </div>
          )}

          <div className="absolute top-2.5 left-2.5">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${statusColorClass}`}
            >
              {translateStatus(m.currentStatus)}
            </span>
          </div>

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

        <div className="p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-mono font-bold text-sm text-foreground">
                {m.license || `#${m.id}`}
              </h3>
              <p className="text-xs font-medium text-muted-foreground mt-0.5 truncate max-w-[220px]">
                {m.machineModel?.name?.split("|")[0]?.trim() ||
                  m.machineModel?.description ||
                  "—"}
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
              <span>
                {formatLocationValue(m.activeLocation, lang) || t.machineDetail.defaultYard}
              </span>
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
          <span>{t.dashboard.viewDetails}</span>
        </Link>
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isBenefitsModalOpen, setIsBenefitsModalOpen] = useState(false);
  const [isSplashOpen, setIsSplashOpen] = useState(false);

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

  // Automatic splash dialog for first-time owners
  useEffect(() => {
    if (isLoadingAccount || isLoadingMachines) return;
    try {
      const hasSeenSplash = localStorage.getItem("fetan_owner_seen_splash");
      if (!hasSeenSplash) {
        setIsSplashOpen(true);
      }
    } catch (e) {
      console.warn("Could not check splash status:", e);
    }
  }, [isLoadingAccount, isLoadingMachines]);

  const handleCloseSplash = () => {
    try {
      localStorage.setItem("fetan_owner_seen_splash", "true");
    } catch (e) {
      console.warn("Could not save splash status:", e);
    }
    setIsSplashOpen(false);
  };

  const handleRefresh = () => {
    refetchAccount();
    refetchMachines();
  };

  const isRefreshing = isRefetchingAccount || isRefetchingMachines;

  const ownerDisplayName =
    account?.businessName?.trim() ||
    account?.username?.trim() ||
    user?.name?.trim() ||
    t.brand.role;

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
    return <LoadingSpinner message={t.dashboard.loading} />;
  }

  return (
    <div className="space-y-6">
      {/* Announcements from the admin, first thing after login */}
      <PublicNotices audience="OWNER" />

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
                  {t.dashboard.welcome}, {ownerDisplayName}
                </h1>
                {account &&
                  (isAccountVerified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.status.verifiedOwner}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{t.status.pendingVerification}</span>
                    </span>
                  ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {account?.username ? `@${account.username}` : ""}
                {account?.username && (account?.region || account?.city)
                  ? " • "
                  : ""}
                {account?.region || account?.city
                  ? [account.city, account.region].filter(Boolean).join(", ")
                  : t.dashboard.subtitleFallback}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* What Makes Us Different / Benefits Button */}
            <button
              onClick={() => setIsBenefitsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors shadow-sm"
              title={t.dashboard.whatMakesUsDifferent}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#f3b53f]" />
              <span>{t.dashboard.whatMakesUsDifferent}</span>
            </button>

            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>{t.common.refresh}</span>
            </button>

            <Link
              to="/settings"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{t.dashboard.accountSettings}</span>
            </Link>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.dashboard.registerMachine}</span>
            </button>
          </div>
        </div>

        {/* Live Fleet Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-border/60">
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              {t.dashboard.registeredMachines}
            </span>
            <p className="text-xl font-bold text-foreground mt-0.5">
              {totalMachines}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              {t.dashboard.available}
            </span>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {availableMachines}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              {t.dashboard.currentlyRented}
            </span>
            <p className="text-xl font-bold text-sky-600 dark:text-sky-400 mt-0.5">
              {rentedMachines}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <span className="text-[11px] font-medium text-muted-foreground">
              {t.dashboard.pendingApproval}
            </span>
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              {pendingApprovalMachines}
            </p>
          </div>
        </div>
      </div>

      {/* First-Time Owner Benefits Callout Banner (when 0 machines registered) */}
      {totalMachines === 0 && (
        <div className="p-4 sm:p-5 rounded-xl border border-primary/20 bg-primary/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#f3b53f]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-foreground">
                {t.dashboard.whyFetanTitle}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl leading-relaxed">
                {t.dashboard.whyFetanDesc}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsBenefitsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-card border border-border hover:bg-muted text-foreground shrink-0 transition-colors shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#f3b53f]" />
            <span>{t.dashboard.viewBenefits}</span>
          </button>
        </div>
      )}

      <OwnerAlerts />

      <QuoteRequestsCard />

      <RentalRequestsBoard />

      {/* Owner's Machines Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-foreground">
              {t.dashboard.fleetTitle}
            </h2>
            <p className="text-xs text-muted-foreground">
              {totalMachines === 0
                ? t.dashboard.fleetEmptySub
                : t.dashboard.fleetShowing
                    .replace("{shown}", String(Math.min(machines.length, 6)))
                    .replace("{total}", String(totalMachines))
                    .replace(
                      "{unit}",
                      totalMachines === 1
                        ? t.dashboard.machineSingular
                        : t.dashboard.machinePlural
                    )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {totalMachines > 0 && (
              <Link
                to="/machines"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
              >
                <span>{t.dashboard.viewAllMachines}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {isLoadingMachines ? (
          <LoadingSpinner message={t.dashboard.loadingMachines} />
        ) : machines.length === 0 ? (
          <EmptyState
            icon={Truck}
            title={t.dashboard.emptyTitle}
            description={t.dashboard.emptyDesc}
            action={
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.dashboard.registerMachine}</span>
                </button>
                <button
                  onClick={() => setIsBenefitsModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition-colors shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-[#f3b53f]" />
                  <span>{t.dashboard.whatMakesUsDifferent}</span>
                </button>
              </div>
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

      {/* Benefits & What Makes Us Different Modal / Splash */}
      <BenefitsModal
        isOpen={isBenefitsModalOpen || isSplashOpen}
        isSplash={isSplashOpen}
        onClose={() => {
          if (isSplashOpen) {
            handleCloseSplash();
          } else {
            setIsBenefitsModalOpen(false);
          }
        }}
        onRegisterClick={() => {
          if (isSplashOpen) {
            handleCloseSplash();
          } else {
            setIsBenefitsModalOpen(false);
          }
          setIsCreateModalOpen(true);
        }}
      />

      {/* Floating support chat (mobile only) */}
      <SupportBubble />
    </div>
  );
};
