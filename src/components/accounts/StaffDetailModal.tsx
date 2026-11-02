import React from "react";
import {
  X,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  Mail,
  Phone,
  BadgeCheck,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { useGetStaffDetail } from "@/services/api/queries/useAccountQueries";

interface StaffDetailModalProps {
  id: number | string | null;
  onClose: () => void;
}

export const StaffDetailModal: React.FC<StaffDetailModalProps> = ({ id, onClose }) => {
  const { data: staff, isLoading } = useGetStaffDetail(id);

  if (!id) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
            <p className="text-xs">Loading staff member profile...</p>
          </div>
        ) : staff ? (
          <>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <BadgeCheck className="w-4 h-4" />
                  </span>
                  <h2 className="text-lg font-black text-foreground">
                    {staff.firstName} {staff.middleName || ""}
                  </h2>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-muted-foreground">
                  <span>System ID: #{staff.id}</span>
                  <span>•</span>
                  <span>Employee ID: {staff.employeeId}</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Status Banner */}
            <div
              className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                staff.active
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
              }`}
            >
              <div className="flex items-center gap-2">
                {staff.active ? (
                  <UserCheck className="w-4 h-4" />
                ) : (
                  <UserX className="w-4 h-4" />
                )}
                <div>
                  <span className="font-bold block">
                    Account Status: {staff.active ? "Active" : "Inactive / Deactivated"}
                  </span>
                  <span className="text-[10px] opacity-80">
                    {staff.active
                      ? "Authorized staff with platform operational permissions"
                      : "Access suspended or deactivated by system administration"}
                  </span>
                </div>
              </div>
            </div>

            {/* Information Grid */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3 text-xs">
              <h4 className="text-xs font-bold text-foreground">
                Staff Credentials & Contact
              </h4>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Employee ID</span>
                  <span className="font-mono font-semibold text-foreground">
                    {staff.employeeId}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Mobile Phone</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-muted-foreground" />
                    {staff.mobile}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Email Address</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-muted-foreground" />
                    {staff.email || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Date Enrolled</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-muted-foreground" />
                    {staff.dateCreated ? new Date(staff.dateCreated).toLocaleDateString() : "—"}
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
            <p className="text-xs">Staff record not found.</p>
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
