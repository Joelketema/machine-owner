import React from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { API_URL, BASE_URL } from "@/const";
import {
  Settings,
  Shield,
  Server,
  Palette,
  Sun,
  Moon,
  Laptop,
  Check,
  UserCheck,
  Radio,
} from "lucide-react";
import { toast } from "sonner";

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-8 max-w-4xl">
      <PageHeader
        title="Portal Configuration & Settings"
        description="Manage your administrator profile, theme parameters, and API integration environments."
      />

      {/* Admin Profile Details */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-border/60">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Administrator Profile
            </h2>
            <p className="text-xs text-muted-foreground">
              Authenticated credentials for this session
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
              Display Name
            </label>
            <p className="font-bold text-foreground text-sm">
              {user?.name || "ZMachine Administrator"}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
              Email Address
            </label>
            <p className="font-bold text-foreground text-sm">
              {user?.email || "admin@zmachine.et"}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
              Role / Access Level
            </label>
            <p className="font-bold text-indigo-600 dark:text-indigo-400 capitalize">
              {user?.role || "Master Admin"}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
              Security Status
            </label>
            <p className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Two-Factor Authenticated
            </p>
          </div>
        </div>
      </div>

      {/* Theme Selection */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-border/60">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Theme & Appearance
            </h2>
            <p className="text-xs text-muted-foreground">
              Customize portal appearance and color contrast
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { id: "light", label: "Light", icon: Sun },
            { id: "dark", label: "Dark", icon: Moon },
            { id: "system", label: "System", icon: Laptop },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => {
                setTheme(mode.id as any);
                toast.success(`Theme switched to ${mode.label}.`);
              }}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 text-xs font-bold transition-all ${
                theme === mode.id
                  ? "border-primary bg-primary/10 text-primary shadow-sm"
                  : "border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <mode.icon className="w-5 h-5" />
              <span>{mode.label}</span>
              {theme === mode.id && <Check className="w-3.5 h-3.5" />}
            </button>
          ))}
        </div>
      </div>

      {/* API & Backend Diagnostics */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-border/60">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              API Connection & Environment
            </h2>
            <p className="text-xs text-muted-foreground">
              Active microservices endpoints configuration
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between">
            <span className="text-muted-foreground font-mono">
              VITE_API_BASE_URL
            </span>
            <span className="font-mono font-bold text-foreground truncate max-w-sm">
              {API_URL}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between">
            <span className="text-muted-foreground font-mono">
              VITE_BASE_URL
            </span>
            <span className="font-mono font-bold text-foreground truncate max-w-sm">
              {BASE_URL || "(relative)"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
