import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Info, Plus } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/** Shown instead of the quote form when the owner has no registered machines. */
export const NoMachinesNotice: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useLanguage();
  const q = t.quotations;
  const navigate = useNavigate();
  return (
    <div role="alert" className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-3">
      <div className="flex items-start gap-3">
        <span className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
          <Info className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">{q.noMachinesTitle}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{q.noMachinesBody}</p>
        </div>
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            onClose();
            navigate("/machines?register=1");
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{q.registerMachines}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
