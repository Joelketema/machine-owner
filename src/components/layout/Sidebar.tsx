import React, { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users2,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  ShieldCheck,
  Layers,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void;
}

interface SubMenuItem {
  label: string;
  path: string;
  badge?: string;
}

interface MenuItem {
  label: string;
  path?: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  children?: SubMenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuItem[] = [
    {
      label: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "Machines",
      path: "/machines",
      icon: Truck,
    },
    {
      label: "Classifications",
      icon: Layers,
      children: [
        { label: "Classifications", path: "/classifications" },
        { label: "Sub-Classifications", path: "/classifications/sub" },
        { label: "Manufacturers", path: "/classifications/manufacturers" },
        { label: "Machine Models", path: "/classifications/models" },
      ],
    },
    {
      label: "Account",
      icon: Users2,
      children: [
        { label: "Owners", path: "/accounts/owners" },
        { label: "Staff", path: "/accounts/staff" },
        { label: "Renters", path: "/accounts/renters" },
      ],
    },
    {
      label: "Portal Settings",
      path: "/settings",
      icon: Settings,
    },
  ];

  // Track which dropdowns are open
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    menuItems.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some((child) =>
          location.pathname === child.path || (child.path !== "/" && location.pathname.startsWith(child.path))
        );
        initial[item.label] = hasActiveChild;
      }
    });
    return initial;
  });

  // Auto-expand parent dropdown when location changes
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.children) {
        const isChildActive = item.children.some((child) => location.pathname === child.path);
        if (isChildActive) {
          setOpenDropdowns((prev) => ({ ...prev, [item.label]: true }));
        }
      }
    });
  }, [location.pathname]);

  const toggleDropdown = (label: string) => {
    if (isCollapsed) {
      setIsCollapsed(false);
      setOpenDropdowns((prev) => ({ ...prev, [label]: true }));
      return;
    }
    setOpenDropdowns((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-30 hidden lg:flex flex-col border-r border-border bg-card transition-all duration-300 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border/80">
        <NavLink to="/" className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-primary p-2 flex items-center justify-center flex-shrink-0">
            <img
              src="/logo.png"
              alt="ZMachine"
              className="w-full h-full object-contain filter brightness-0 invert"
            />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-black text-base text-foreground tracking-tight leading-tight truncate">
                ZMachine
              </span>
              <span className="text-[10px] font-semibold text-primary uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-500" /> Machine Owner
              </span>
            </div>
          )}
        </NavLink>

        <button
          onClick={() => setIsCollapsed((prev) => !prev)}
          id="collapse-sidebar-toggle"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:flex p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const hasChildren = Boolean(item.children && item.children.length > 0);
          const isOpen = Boolean(openDropdowns[item.label]);
          const isAnyChildActive = hasChildren && item.children?.some((child) => location.pathname === child.path);

          if (!hasChildren && item.path) {
            return (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                  } ${isCollapsed ? "justify-center px-0" : ""}`
                }
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {!isCollapsed && <span className="truncate flex-1">{item.label}</span>}
              </NavLink>
            );
          }

          return (
            <div key={item.label} className="space-y-1">
              {/* Parent Dropdown Button */}
              <button
                type="button"
                onClick={() => toggleDropdown(item.label)}
                className={`w-full group flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                  isAnyChildActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                } ${isCollapsed ? "justify-center px-0" : ""}`}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon
                  className={`w-4 h-4 flex-shrink-0 ${
                    isAnyChildActive ? "text-primary font-bold" : ""
                  }`}
                />
                {!isCollapsed && (
                  <>
                    <span className="truncate flex-1">{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </>
                )}
              </button>

              {/* Submenu Items Dropdown */}
              {!isCollapsed && isOpen && hasChildren && (
                <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-border/60 ml-5 animate-in fade-in-50 duration-150">
                  {item.children?.map((sub) => {
                    const isSubActive = location.pathname === sub.path;
                    return (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isSubActive
                            ? "bg-primary text-white font-bold"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                        {sub.badge && (
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              isSubActive
                                ? "bg-white/20 text-white"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            }`}
                          >
                            {sub.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Profile and Sign Out */}
      <div className="p-3 border-t border-border/80">
        <div
          className={`flex items-center gap-3 p-2 rounded-xl bg-muted/40 ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-xs flex-shrink-0 border border-primary/30">
            {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
          </div>

          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground truncate">
                {user?.name || "Machine Owner"}
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {user?.email || "owner@zmachine.et"}
              </p>
            </div>
          )}

          <button
            onClick={handleLogout}
            id="sidebar-logout-btn"
            title="Sign out of machine owner portal"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
