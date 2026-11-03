import React from "react";
import { Menu, Search, Bell, ExternalLink } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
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
  const { data: account } = useGetMyAccountDetail();

  const displayName =
    account?.businessName?.trim() ||
    account?.username?.trim() ||
    user?.name?.trim() ||
    "Machine Owner";

  return (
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
            placeholder="Search machines, contracts, owners..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-muted/60 border border-border focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* View Client Marketplace */}
        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted border border-border transition-colors"
          title="Open customer marketplace"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Client App</span>
        </a>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications Icon */}
        <div className="relative">
          <button
            id="notifications-button"
            className="p-2.5 rounded-xl border border-border bg-card/60 hover:bg-muted text-muted-foreground hover:text-foreground shadow-sm relative transition-colors"
            title="Recent administrative alerts"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          </button>
        </div>

        {/* User Pill */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-border/80">
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center border border-primary/30">
              {displayName ? displayName.charAt(0).toUpperCase() : "O"}
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-card"
              title="Active & Connected"
            />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-foreground leading-tight truncate max-w-[140px]">
              {displayName}
            </p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold leading-tight">
              Active
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
