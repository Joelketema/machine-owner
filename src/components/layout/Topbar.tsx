import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, Search, Globe, HelpCircle, ShieldCheck, ShieldAlert, MapPin } from "lucide-react";
import { BenefitsModal } from "@/components/dashboard/BenefitsModal";
import { CreateMachineModal } from "@/components/machines/CreateMachineModal";
import { MACHINE_QUERY_KEYS } from "@/services/api/queries/useMachineQueries";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useGetMyAccountDetail } from "@/services/api/queries/useAccountQueries";

interface TopbarProps {
  onOpenMobileNav: () => void;
  isSidebarCollapsed: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenMobileNav,
  isSidebarCollapsed,
}) => {
  const { user } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { data: account } = useGetMyAccountDetail();

  const displayName =
    account?.businessName?.trim() ||
    account?.username?.trim() ||
    user?.name?.trim() ||
    t.brand.role;

  const queryClient = useQueryClient();
  const [isBenefitsOpen, setIsBenefitsOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const isVerified =
    account?.registrationStatus === "APPROVED" ||
    (account as any)?.registrationStatus === "VERIFIED";
  const place = [account?.city, account?.region].filter(Boolean).join(", ");
  const handle = account?.username ? `@${account.username}` : "";

  return (
    <>
    <header
      className={`fixed top-0 right-0 z-20 h-16 border-b border-border bg-card transition-all duration-300 ${
        isSidebarCollapsed ? "lg:left-20" : "lg:left-64"
      } left-0 flex items-center justify-between px-4 sm:px-6`}
    >
      {/* Mobile Menu & Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          onClick={onOpenMobileNav}
          id="mobile-nav-toggle-btn"
          className="lg:hidden p-2 rounded-xl border border-border text-foreground hover:bg-muted"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full max-w-xs sm:max-w-sm hidden sm:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            id="global-admin-search"
            placeholder={t.nav.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-muted/60 border border-border focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* What makes us different */}
        <button
          type="button"
          onClick={() => setIsBenefitsOpen(true)}
          className="p-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title={t.dashboard.whatMakesUsDifferent}
          aria-label={t.dashboard.whatMakesUsDifferent}
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Language Switcher EN | አማ */}
        <div
          className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-0.5 text-xs font-bold"
          role="group"
          aria-label="Language switcher"
        >
          <Globe className="w-3.5 h-3.5 text-muted-foreground ml-2 mr-1 hidden sm:inline-block" />
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              lang === "en"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("am")}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              lang === "am"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            አማ
          </button>
        </div>

        {/* View Client Marketplace */}
      

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications Icon */}
        <NotificationBell />

        {/* Profile: name, verification and location */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-border/80 min-w-0">
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center border border-primary/30">
              {displayName ? displayName.charAt(0).toUpperCase() : "O"}
            </div>
            {account && (
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card ${
                  isVerified ? "bg-emerald-500" : "bg-amber-500"
                }`}
                title={isVerified ? t.status.verifiedOwner : t.status.pendingVerification}
              />
            )}
          </div>
          <div className="hidden sm:block text-left min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="text-xs font-bold text-foreground leading-tight truncate max-w-[180px]">
                {displayName}
              </p>
              {account &&
                (isVerified ? (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0"
                    title={t.status.verifiedOwner}
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span className="hidden xl:inline">{t.status.verifiedOwner}</span>
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0"
                    title={t.status.pendingVerification}
                  >
                    <ShieldAlert className="w-3 h-3" />
                    <span className="hidden xl:inline">{t.status.pendingVerification}</span>
                  </span>
                ))}
            </div>
            {(handle || place) && (
              <p className="flex items-center gap-1 text-[10px] text-muted-foreground leading-tight mt-0.5 truncate max-w-[240px]">
                {place && <MapPin className="w-3 h-3 shrink-0" />}
                <span className="truncate">{[handle, place].filter(Boolean).join(" • ")}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </header>

    <BenefitsModal
      isOpen={isBenefitsOpen}
      onClose={() => setIsBenefitsOpen(false)}
      onRegisterClick={() => {
        setIsBenefitsOpen(false);
        setIsRegisterOpen(true);
      }}
    />
    <CreateMachineModal
      isOpen={isRegisterOpen}
      onClose={() => {
        setIsRegisterOpen(false);
        queryClient.invalidateQueries({ queryKey: MACHINE_QUERY_KEYS.lists() });
      }}
    />
    </>
  );
};
