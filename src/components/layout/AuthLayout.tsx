import React from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Shield } from "lucide-react";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
}) => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 sm:p-6 font-sans relative">
      {/* Theme toggle top-right */}
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md mx-auto space-y-6">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center p-2.5 shadow-sm">
            <img
              src="/logo.png"
              alt="ZMachine"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              ZMachine Admin Portal
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Machinery Platform Administration
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground tracking-tight">
              {title}
            </h2>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>

          {children}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="w-3.5 h-3.5 text-muted-foreground" />
          <span>Restricted administrative access only</span>
        </div>
      </div>
    </div>
  );
};
