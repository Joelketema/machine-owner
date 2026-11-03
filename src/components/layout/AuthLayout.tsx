import React from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage } from "@/context/LanguageContext";
import { Shield, Globe } from "lucide-react";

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
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 sm:p-6 font-sans relative">
      {/* Language switcher & Theme toggle top-right */}
      <div className="absolute top-5 right-5 flex items-center gap-2">
        <div
          className="inline-flex items-center rounded-xl border border-border bg-card p-0.5 text-xs font-bold"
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

        <ThemeToggle />
      </div>

      <div className="w-full max-w-md mx-auto space-y-6 pt-8 sm:pt-0">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center p-2.5">
            <img
              src="/logo.png"
              alt={t.brand.name}
              className="w-full h-full object-contain"
            />
          </div>
          <p className="text-sm font-bold text-foreground tracking-tight">
            {t.brand.name}
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {children}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="w-3.5 h-3.5 text-muted-foreground" />
          <span>{t.auth.footerNote}</span>
        </div>
      </div>
    </div>
  );
};
