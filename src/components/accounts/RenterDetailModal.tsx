import React from "react";
import {
  X,
  ShieldCheck,
  ShieldAlert,
  Building,
  Mail,
  Phone,
  MapPin,
  FileText,
  Briefcase,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { useGetRenterDetail } from "@/services/api/queries/useAccountQueries";
import { useApproveRenterMutation } from "@/services/api/mutations/useAccountMutations";
import { formatTypeName } from "@/utils/formatters";
import { toast } from "sonner";

interface RenterDetailModalProps {
  id: number | string | null;
  onClose: () => void;
}

export const RenterDetailModal: React.FC<RenterDetailModalProps> = ({ id, onClose }) => {
  const { data: renter, isLoading } = useGetRenterDetail(id);
  const approveMutation = useApproveRenterMutation();

  if (!id) return null;

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync(id);
      toast.success("Renter approved successfully.");
    } catch {
      toast.error("Failed to approve renter.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
            <p className="text-xs">Loading renter organization profile...</p>
          </div>
        ) : renter ? (
          <>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Building className="w-4 h-4" />
                  </span>
                  <h2 className="text-lg font-black text-foreground">
                    {renter.businessName}
                  </h2>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-muted-foreground">
                  <span>Account ID: #{renter.id}</span>
                  <span>•</span>
                  <span>Username: {renter.username}</span>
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
                renter.registrationStatus === "APPROVED"
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
              }`}
            >
              <div className="flex items-center gap-2">
                {renter.registrationStatus === "APPROVED" ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                <div>
                  <span className="font-bold block">
                    Status: {renter.registrationStatus === "APPROVED" ? "Verified" : "Pending"}
                  </span>
                  <span className="text-[10px] opacity-80">
                    {renter.registrationStatus === "APPROVED"
                      ? "Verified contractor authorized to hire machinery"
                      : "Pending compliance approval and corporate validation"}
                  </span>
                </div>
              </div>

              {renter.registrationStatus !== "APPROVED" && (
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

            {/* Company & Sector Specifications */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3 text-xs">
              <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-primary" />
                Corporate & Business Information
              </h4>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Business Sector</span>
                  <span className="font-semibold text-foreground">
                    {renter.businessSector ? formatTypeName(renter.businessSector) : "Construction"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Organization Type</span>
                  <span className="font-semibold text-foreground">
                    {renter.organizationType || "Private"} ({renter.businessType || "Sole"})
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Tax ID (TIN)</span>
                  <span className="font-mono font-semibold text-foreground">
                    {renter.tin || "Not Provided"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Mobile Phone</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-muted-foreground" />
                    {renter.mobile}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Corporate Email</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-muted-foreground" />
                    {renter.email || "No Email"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Preferred Language</span>
                  <span className="font-semibold text-foreground uppercase">
                    {renter.language || "EN"}
                  </span>
                </div>

                <div className="col-span-2">
                  <span className="text-muted-foreground block text-[10px]">Office & Project Address</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    {[renter.address, renter.woreda, renter.city, renter.region]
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
            <p className="text-xs">Renter record not found.</p>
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
