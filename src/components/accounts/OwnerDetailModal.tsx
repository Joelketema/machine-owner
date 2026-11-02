import React from "react";
import {
  X,
  ShieldCheck,
  ShieldAlert,
  Building2,
  Mail,
  Phone,
  MapPin,
  FileText,
  Calendar,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { useGetOwnerDetail } from "@/services/api/queries/useAccountQueries";
import { useApproveOwnerMutation } from "@/services/api/mutations/useAccountMutations";
import { toast } from "sonner";

interface OwnerDetailModalProps {
  id: number | string | null;
  onClose: () => void;
}

export const OwnerDetailModal: React.FC<OwnerDetailModalProps> = ({ id, onClose }) => {
  const { data: owner, isLoading } = useGetOwnerDetail(id);
  const approveMutation = useApproveOwnerMutation();

  if (!id) return null;

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync(id);
      toast.success("Owner approved successfully.");
    } catch {
      toast.error("Failed to approve owner.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
            <p className="text-xs">Loading owner profile...</p>
          </div>
        ) : owner ? (
          <>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <h2 className="text-lg font-black text-foreground">
                    {owner.businessName}
                  </h2>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-muted-foreground">
                  <span>Account ID: #{owner.id}</span>
                  <span>•</span>
                  <span>Username: {owner.username}</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Verification Status Banner */}
            <div
              className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                owner.registrationStatus === "APPROVED"
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
              }`}
            >
              <div className="flex items-center gap-2">
                {owner.registrationStatus === "APPROVED" ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                <div>
                  <span className="font-bold block">
                    Status: {owner.registrationStatus === "APPROVED" ? "Verified" : "Pending"}
                  </span>
                  <span className="text-[10px] opacity-80">
                    {owner.registrationStatus === "APPROVED"
                      ? "Verified equipment supplier authorized to list machinery"
                      : "Pending compliance approval and credential validation"}
                  </span>
                </div>
              </div>

              {owner.registrationStatus !== "APPROVED" && (
                <button
                  onClick={handleApprove}
                  disabled={approveMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{approveMutation.isPending ? "Approving..." : "Approve Now"}</span>
                </button>
              )}
            </div>

            {/* Profile & Business Details */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3 text-xs">
              <h4 className="text-xs font-bold text-foreground">
                Company & Contact Information
              </h4>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Tax ID (TIN)</span>
                  <span className="font-mono font-semibold text-foreground">
                    {owner.tin || "Not Provided"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Mobile Phone</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-muted-foreground" />
                    {owner.mobile}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Email Address</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-muted-foreground" />
                    {owner.email || "No Email"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Preferred Language</span>
                  <span className="font-semibold text-foreground uppercase">
                    {owner.language || "EN"}
                  </span>
                </div>

                <div className="col-span-2">
                  <span className="text-muted-foreground block text-[10px]">Operational Location</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    {[owner.address, owner.woreda, owner.city, owner.region, owner.country]
                      .filter(Boolean)
                      .join(", ") || "Addis Ababa, Ethiopia"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                Close
              </button>
            </div>
          </>
        ) : (
          <div className="py-8 text-center text-muted-foreground">
            <p className="text-xs">Owner record not found.</p>
            <button
              onClick={onClose}
              className="mt-3 px-4 py-1.5 rounded-xl text-xs font-bold bg-muted text-foreground"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
