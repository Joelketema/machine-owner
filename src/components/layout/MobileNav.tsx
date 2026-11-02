import React, { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users2,
  Settings,
  ChevronDown,
  X,
  LogOut,
  ShieldCheck,
  Layers,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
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

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({
    "Classifications": true,
    "Account": true,
  });

  if (!isOpen) return null;

  const handleLogout = () => {
    logout();
    onClose();
    navigate("/login");
  };

  const toggleDropdown = (label: string) => {
    setOpenDropdowns((prev) => ({ ...prev, [label]: !prev[label] }));
  };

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

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed top-0 bottom-0 left-0 w-80 max-w-[85vw] bg-card border-r border-border p-5 flex flex-col shadow-2xl animate-in slide-in-from-left duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary p-2 flex items-center justify-center">
              <img
                src="/logo.png"
                alt="ZMachine"
                className="w-full h-full object-contain filter brightness-0 invert"
              />
            </div>
            <div>
              <h2 className="font-bold text-sm text-foreground leading-tight">
                ZMachine
              </h2>
              <span className="text-[10px] font-semibold text-primary uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-500" /> Machine Owner
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 space-y-1.5 overflow-y-auto">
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
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                      isActive
                        ? "bg-primary text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`
                  }
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            }

            return (
              <div key={item.label} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleDropdown(item.label)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    isAnyChildActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon
                      className={`w-4 h-4 ${
                        isAnyChildActive ? "text-primary" : ""
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && hasChildren && (
                  <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-border/60 ml-5">
                    {item.children?.map((sub) => {
                      const isSubActive = location.pathname === sub.path;
                      return (
                        <NavLink
                          key={sub.path}
                          to={sub.path}
                          onClick={onClose}
                          className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            isSubActive
                              ? "bg-primary text-white font-bold"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                          }`}
                        >
                          <span>{sub.label}</span>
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
        </nav>

        <div className="pt-3 border-t border-border">
          <div className="flex items-center justify-between p-2 rounded-xl bg-muted/40 mb-2.5">
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground truncate">
                {user?.name || "Machine Owner"}
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                {user?.email || "owner@zmachine.et"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-500/10 hover:bg-rose-500/20 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
