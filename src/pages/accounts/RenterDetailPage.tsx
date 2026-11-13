import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Building,
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Key,
  Edit2,
  RefreshCw,
  Check,
  X,
  Lock,
  XCircle,
} from "lucide-react";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import {
  useGetRenterDetail,
  useGetRenterProperties,
  useGetOrganizationTypes,
  useGetBusinessSectors,
} from "@/services/api/queries/useAccountQueries";
import { formatTypeName } from "@/utils/formatters";
import {
  useApproveRenterMutation,
  useUpdateRenterPropertyMutation,
  useUpdateRenterPasswordMutation,
} from "@/services/api/mutations/useAccountMutations";
import {
  getFieldLabel,
  getFieldHint,
  getFieldOptions,
  formatFieldValue,
} from "@/utils/propertyFormatters";
import { getRegionLabel } from "@/utils/regions";
import { toast } from "sonner";

export const RenterDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: renter,
    isLoading,
    refetch,
    isRefetching,
  } = useGetRenterDetail(id || null);

  const { data: properties = [] } = useGetRenterProperties();

  const approveMutation = useApproveRenterMutation();
  const updatePropertyMutation = useUpdateRenterPropertyMutation();
  const updatePasswordMutation = useUpdateRenterPasswordMutation();

  // State for updating a property
  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  // Choice lists load only while that field is being edited.
  const { data: organizationTypes = [] } = useGetOrganizationTypes(editingProperty === "organizationType");
  const { data: businessSectors = [] } = useGetBusinessSectors(editingProperty === "businessSector");
  const [propertyNewValue, setPropertyNewValue] = useState<string>("");

  // State for password reset modal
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

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
        <p className="text-sm font-semibold text-foreground">Loading renter profile...</p>
        <p className="text-xs text-muted-foreground mt-1">Retrieving account credentials</p>
      </div>
    );
  }

  if (!renter) {
    return (
      <div className="py-24 text-center space-y-3">
        <Building className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
        <h2 className="text-lg font-bold text-foreground">Renter Account Not Found</h2>
        <p className="text-xs text-muted-foreground">The requested renter account does not exist or has been removed.</p>
        <button
          onClick={() => navigate("/accounts/renters")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Renters</span>
        </button>
      </div>
    );
  }

  const isApproved = renter.registrationStatus === "APPROVED";

  const handleToggleApproveClick = () => {
    if (!id || !renter) return;
    if (isApproved) {
      setConfirmModal({
        isOpen: true,
        title: "Disapprove Renter Account",
        description: `Are you sure you want to revoke verified status for "${renter.businessName}"? This account will revert to pending status.`,
        confirmText: "Disapprove Account",
        variant: "warning",
        onConfirm: async () => {
          try {
            await approveMutation.mutateAsync(id);
            toast.success("Renter account approval revoked.");
            setConfirmModal(null);
            refetch();
          } catch {
            toast.error("Failed to revoke renter approval.");
          }
        },
      });
    } else {
      setConfirmModal({
        isOpen: true,
        title: "Approve Renter Account",
        description: `Are you sure you want to approve "${renter.businessName}"? The renter will become verified on the platform.`,
        confirmText: "Approve Account",
        variant: "success",
        onConfirm: async () => {
          try {
            await approveMutation.mutateAsync(id);
            toast.success("Renter account approved successfully.");
            setConfirmModal(null);
            refetch();
          } catch {
            toast.error("Failed to approve renter.");
          }
        },
      });
    }
  };

  const handleStartEditProperty = (prop: string, currentValue: any) => {
    setEditingProperty(prop);
    setPropertyNewValue(currentValue != null ? String(currentValue) : "");
  };

  const handleSaveProperty = async () => {
    if (!id || !editingProperty) return;
    try {
      await updatePropertyMutation.mutateAsync({
        id,
        property: editingProperty,
        newValue: propertyNewValue,
      });
      toast.success(`${getFieldLabel(editingProperty)} updated successfully.`);
      setEditingProperty(null);
      refetch();
    } catch {
      toast.error(`Failed to update ${getFieldLabel(editingProperty)}.`);
    }
  };

  const handleSavePassword = async () => {
    if (!id || !newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    try {
      await updatePasswordMutation.mutateAsync({
        id,
        newPassword,
      });
      toast.success("Password updated successfully.");
      setIsPasswordModalOpen(false);
      setNewPassword("");
    } catch {
      toast.error("Failed to update password.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/accounts/renters"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Renters</span>
        </Link>

        <button
          onClick={() => refetch()}
          disabled={isRefetching}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main Header Banner */}
      <div className="p-6 rounded-2xl border border-border bg-card shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-xl border border-emerald-500/20 flex-shrink-0">
              <Building className="w-7 h-7" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black text-foreground">
                  {renter.businessName}
                </h1>
                {isApproved ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Pending</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground font-mono">
                <span>Account ID: #{renter.id}</span>
                <span>•</span>
                <span>Username: @{renter.username}</span>
                {renter.tin && (
                  <>
                    <span>•</span>
                    <span>TIN: {renter.tin}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isApproved ? (
              <button
                onClick={handleToggleApproveClick}
                disabled={approveMutation.isPending}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 transition-colors shadow-sm disabled:opacity-50"
                title="Revoke renter approval"
              >
                <XCircle className="w-4 h-4" />
                <span>{approveMutation.isPending ? "Updating..." : "Disapprove Account"}</span>
              </button>
            ) : (
              <button
                onClick={handleToggleApproveClick}
                disabled={approveMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{approveMutation.isPending ? "Approving..." : "Approve Account"}</span>
              </button>
            )}

            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              <Key className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Change Password</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Quick Profile Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Building className="w-4 h-4 text-primary" />
              <span>Company Information</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Industry Sector</span>
                <span className="font-semibold text-foreground">
                  {formatFieldValue("businessSector", renter.businessSector)}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Organization Type</span>
                <span className="font-semibold text-foreground">
                  {formatFieldValue("organizationType", renter.organizationType)}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Business Type</span>
                <span className="font-semibold text-foreground">
                  {formatFieldValue("businessType", renter.businessType)}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Tax ID (TIN)</span>
                <span className="font-mono font-semibold text-foreground">
                  {renter.tin || "—"}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Status</span>
                <span className="font-bold text-foreground">
                  {renter.registrationStatus === "APPROVED" ? "Verified" : "Pending"}
                </span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary" />
              <span>Contact & Location</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                <span className="font-mono font-medium text-foreground">{renter.mobile}</span>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                <span className="text-foreground">{renter.email || "No email registered"}</span>
              </div>

              <div className="flex items-start gap-2 pt-1 border-t border-border/50">
                <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-muted-foreground leading-relaxed">
                  {[renter.address, renter.woreda, renter.city, getRegionLabel(renter.region)]
                    .filter(Boolean)
                    .join(", ") || "Addis Ababa, Ethiopia"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Account Details (Formatted Table) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-card shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Account Details
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  View and update contact details, business credentials, and registration fields.
                </p>
              </div>

              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-lg">
                {properties.length} Fields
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
                    const val = (renter as any)[prop];
                    const isEditing = editingProperty === prop;
                    let options = getFieldOptions(prop);
                    if (prop === "businessSector" && businessSectors.length > 0) {
                      options = businessSectors.map((s) => ({ value: s, label: formatTypeName(s) }));
                    } else if (prop === "organizationType" && organizationTypes.length > 0) {
                      options = organizationTypes.map((o) => ({ value: o, label: formatTypeName(o) }));
                    }
                    const label = getFieldLabel(prop);
                    const hint = getFieldHint(prop);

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
                          {isEditing ? (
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
                              onClick={() => handleStartEditProperty(prop, val)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Lock className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold text-foreground">Update Password</h3>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Set a new login password for @{renter.username}.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground text-xs focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-border bg-card text-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePassword}
                disabled={updatePasswordMutation.isPending}
                className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-primary text-white hover:bg-primary/90 disabled:opacity-50"
              >
                {updatePasswordMutation.isPending ? "Updating..." : "Update Password"}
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
          isLoading={approveMutation.isPending}
          onClose={() => setConfirmModal(null)}
          onConfirm={confirmModal.onConfirm}
        />
      )}
    </div>
  );
};
