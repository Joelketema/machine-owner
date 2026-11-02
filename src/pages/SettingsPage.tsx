import React, { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { API_URL, BASE_URL } from "@/const";
import {
  useGetMyAccountDetail,
  useGetMyAccountProperties,
  useGetAccountHealth,
} from "@/services/api/queries/useAccountQueries";
import {
  useUpdateMyAccountPropertyMutation,
  useUpdateMyAccountPasswordMutation,
} from "@/services/api/mutations/useAccountMutations";
import {
  getFieldLabel,
  getFieldHint,
  getFieldOptions,
  formatFieldValue,
} from "@/utils/propertyFormatters";
import { formatTypeName } from "@/utils/formatters";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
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
  Building2,
  Lock,
  Edit2,
  X,
  RefreshCw,
  Activity,
  KeyRound,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  // Queries for logged-in account
  const {
    data: account,
    isLoading: isLoadingAccount,
    refetch: refetchAccount,
    isRefetching: isRefetchingAccount,
  } = useGetMyAccountDetail();

  const { data: properties = [] } = useGetMyAccountProperties();
  const { data: health } = useGetAccountHealth();

  // Mutations
  const updatePropertyMutation = useUpdateMyAccountPropertyMutation();
  const updatePasswordMutation = useUpdateMyAccountPasswordMutation();

  // Inline edit state
  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  const [propertyNewValue, setPropertyNewValue] = useState<string>("");

  // Password reset modal state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    variant: "danger" | "warning" | "success" | "primary";
    onConfirm: () => Promise<void>;
  } | null>(null);

  const handleEditClick = (prop: string, currentVal: any) => {
    setEditingProperty(prop);
    setPropertyNewValue(currentVal != null ? String(currentVal) : "");
  };

  const handleSaveProperty = () => {
    if (!editingProperty) return;
    const propToUpdate = editingProperty;
    const valToUpdate = propertyNewValue.trim();

    setConfirmModal({
      isOpen: true,
      title: "Update Account Detail",
      description: `Save changes to "${getFieldLabel(propToUpdate)}"?`,
      confirmText: "Save Changes",
      variant: "primary",
      onConfirm: async () => {
        try {
          await updatePropertyMutation.mutateAsync({
            property: propToUpdate,
            newValue: valToUpdate,
          });
          toast.success(`${getFieldLabel(propToUpdate)} updated successfully.`);
          setEditingProperty(null);
          setConfirmModal(null);
          refetchAccount();
        } catch (err: any) {
          const msg = extractErrorMessage(err, "Failed to update account property.");
          toast.error(msg);
        }
      },
    });
  };

  const handleUpdatePassword = () => {
    if (!newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: "Change Account Password",
      description: "Are you sure you want to update your owner account password? You will need to use the new password on future sign-ins.",
      confirmText: "Update Password",
      variant: "warning",
      onConfirm: async () => {
        try {
          await updatePasswordMutation.mutateAsync(newPassword.trim());
          toast.success("Account password changed successfully.");
          setIsPasswordModalOpen(false);
          setNewPassword("");
          setConfirmModal(null);
        } catch (err: any) {
          const msg = extractErrorMessage(err, "Failed to update password.");
          toast.error(msg);
        }
      },
    });
  };

  const isVerified =
    account?.registrationStatus === "APPROVED" ||
    (account as any)?.registrationStatus === "VERIFIED";

  return (
    <div className="space-y-8 max-w-4xl">
      <PageHeader
        title="Owner Account & Settings"
        description="Manage your enterprise profile, operational properties, security credentials, and portal preferences."
        actions={
          <button
            onClick={() => refetchAccount()}
            disabled={isRefetchingAccount}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefetchingAccount ? "animate-spin" : ""}`} />
            <span>Reload Profile</span>
          </button>
        }
      />

      {/* Account Profile Summary Banner */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-foreground">
                  {account?.businessName || user?.name || "Equipment Owner Profile"}
                </h2>
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verified</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <ShieldAlert className="w-3 h-3" />
                    <span>Pending Verification</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Username: @{account?.username || user?.email?.split("@")[0] || "owner"} • Mobile: {account?.mobile || "Not registered"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-border bg-muted/60 hover:bg-muted text-foreground transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Change Password</span>
            </button>
          </div>
        </div>

        {/* Quick Credentials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
          <div className="p-3 rounded-xl bg-muted/30 border border-border">
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
              TIN Identification
            </span>
            <p className="font-mono font-bold text-foreground mt-0.5">
              {account?.tin || "Not Provided"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-muted/30 border border-border">
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
              Commercial Entity
            </span>
            <p className="font-semibold text-foreground mt-0.5">
              {formatTypeName(account?.businessType || "Sole")} • {formatTypeName(account?.organizationType || "Private")}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-muted/30 border border-border">
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
              Operational Region
            </span>
            <p className="font-semibold text-foreground mt-0.5">
              {account?.region || "Addis Ababa"} {account?.city ? `(${account.city})` : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Account Properties & Editable Fields */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Account Attributes & Operational Fields
            </h2>
            <p className="text-xs text-muted-foreground">
              Live properties registered with the ZMachine network
            </p>
          </div>
          <span className="text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-lg">
            {properties.length} Properties
          </span>
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase text-[10px] font-bold">
              <tr>
                <th className="py-2.5 px-4 w-1/3">Field</th>
                <th className="py-2.5 px-4">Value</th>
                <th className="py-2.5 px-4 text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {properties.map((prop) => {
                const val = (account as any)?.[prop];
                const isEditing = editingProperty === prop;
                const options = getFieldOptions(prop);
                const label = getFieldLabel(prop);
                const hint = getFieldHint(prop);

                // Registration status should not be self-edited directly
                const isReadOnly = prop === "registrationStatus" || prop === "id";

                return (
                  <tr key={prop} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-foreground">{label}</p>
                      {hint && (
                        <p className="text-[11px] text-muted-foreground">{hint}</p>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {isEditing ? (
                        options ? (
                          <select
                            value={propertyNewValue}
                            onChange={(e) => setPropertyNewValue(e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-primary bg-card text-foreground text-xs w-full max-w-xs focus:outline-none"
                            autoFocus
                          >
                            {options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={propertyNewValue}
                            onChange={(e) => setPropertyNewValue(e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-primary bg-card text-foreground text-xs w-full max-w-xs focus:outline-none"
                            autoFocus
                          />
                        )
                      ) : (
                        <span className="text-foreground font-medium">
                          {formatFieldValue(prop, val)}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      {!isReadOnly ? (
                        isEditing ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={handleSaveProperty}
                              disabled={updatePropertyMutation.isPending}
                              className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                              title="Save"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingProperty(null)}
                              className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEditClick(prop, val)}
                            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            title="Edit field"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )
                      ) : (
                        <span className="text-[10px] text-muted-foreground italic">
                          Locked
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Health Status */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-border/60">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Account Health & Connection Status
            </h2>
            <p className="text-xs text-muted-foreground">
              Telemetry and server connection monitoring
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
              Connection Health
            </label>
            <p className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Connected to Owner Service (Port 401)
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">
              Active Gateway
            </label>
            <p className="font-mono text-muted-foreground text-xs">
              {API_URL}
            </p>
          </div>
        </div>
      </div>

      {/* Theme & Display Settings */}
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: "light", label: "Light Theme", icon: Sun, desc: "Clean daytime contrast" },
            { id: "dark", label: "Dark Theme", icon: Moon, desc: "Deep dark mode" },
            { id: "system", label: "System Default", icon: Laptop, desc: "Match device OS" },
          ].map((mode) => {
            const Icon = mode.icon;
            const isSelected = theme === mode.id;

            return (
              <button
                key={mode.id}
                onClick={() => setTheme(mode.id as any)}
                className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                    : "border-border bg-card hover:bg-muted text-muted-foreground"
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    isSelected
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-foreground">
                      {mode.label}
                    </p>
                    {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {mode.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Password Reset Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Update Password</h3>
              </div>
              <button
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setNewPassword("");
                }}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Enter your new security password below. Password must contain at least 6 characters.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setNewPassword("");
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-border hover:bg-muted text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdatePassword}
                disabled={!newPassword || newPassword.length < 6 || updatePasswordMutation.isPending}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {updatePasswordMutation.isPending ? "Updating..." : "Save Password"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <ConfirmationModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          confirmText={confirmModal.confirmText}
          variant={confirmModal.variant}
          onConfirm={confirmModal.onConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}
    </div>
  );
};
