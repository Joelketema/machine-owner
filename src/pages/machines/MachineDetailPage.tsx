import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Truck,
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  Building2,
  Calendar,
  Layers,
  Fuel,
  MapPin,
  Check,
  X,
  Edit2,
  Trash2,
  ImageOff,
} from "lucide-react";
import {
  useGetMachineDetail,
  useGetMachineProperties,
  useGetMachineStatuses,
} from "@/services/api/queries/useMachineQueries";
import {
  useApproveMachineMutation,
  useUpdateMachinePropertyMutation,
  useUpdateMachineRegistrationMutation,
  useDeleteMachineMutation,
} from "@/services/api/mutations/useMachineMutations";
import {
  getFieldLabel,
  getFieldHint,
  getFieldOptions,
  formatFieldValue,
} from "@/utils/propertyFormatters";
import { formatTypeName } from "@/utils/formatters";
import { getModelImageUrl } from "@/utils/modelImage";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { toast } from "sonner";

export const MachineDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: machine,
    isLoading,
    refetch,
    isRefetching,
  } = useGetMachineDetail(id || null);

  const { data: properties = [] } = useGetMachineProperties();
  const { data: machineStatuses = [] } = useGetMachineStatuses();

  const approveMutation = useApproveMachineMutation();
  const updatePropertyMutation = useUpdateMachinePropertyMutation();
  const updateRegistrationMutation = useUpdateMachineRegistrationMutation();
  const deleteMutation = useDeleteMachineMutation();

  // Inline edit state
  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  const [propertyNewValue, setPropertyNewValue] = useState<string>("");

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
        <p className="text-sm font-semibold text-foreground">Loading machine profile...</p>
        <p className="text-xs text-muted-foreground mt-1">Retrieving machine specifications and ownership</p>
      </div>
    );
  }

  if (!machine) {
    return (
      <div className="py-24 text-center space-y-3">
        <Truck className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
        <h2 className="text-lg font-bold text-foreground">Machine Not Found</h2>
        <p className="text-xs text-muted-foreground">The requested machine does not exist or has been removed.</p>
        <button
          onClick={() => navigate("/machines")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Machines</span>
        </button>
      </div>
    );
  }

  const isApproved = machine.registrationStatus === "APPROVED";

  const handleApprove = () => {
    if (!id || !machine) return;
    setConfirmModal({
      isOpen: true,
      title: "Approve Machine",
      description: `Are you sure you want to approve machine "${machine.license}"? It will become verified and available for customer bookings.`,
      confirmText: "Approve Machine",
      variant: "success",
      onConfirm: async () => {
        try {
          await approveMutation.mutateAsync(id);
          toast.success("Machine approved successfully.");
          setConfirmModal(null);
          refetch();
        } catch {
          toast.error("Failed to approve machine.");
        }
      },
    });
  };

  const handleStatusChange = (newStatus: string) => {
    if (!id || !machine || newStatus === currentStatus) return;
    const variant = newStatus === "UNAVAILABLE" ? "danger" : newStatus === "MAINTENANCE" ? "warning" : "primary";
    setConfirmModal({
      isOpen: true,
      title: "Update Operating Status",
      description: `Change operating status of machine "${machine.license}" from ${formatTypeName(currentStatus)} to ${formatTypeName(newStatus)}?`,
      confirmText: `Set to ${formatTypeName(newStatus)}`,
      variant,
      onConfirm: async () => {
        try {
          await updatePropertyMutation.mutateAsync({
            id,
            property: "currentStatus",
            value: newStatus,
          });
          toast.success(`Machine status updated to ${formatTypeName(newStatus)}.`);
          setConfirmModal(null);
          refetch();
        } catch {
          toast.error("Failed to update status.");
        }
      },
    });
  };

  const handleDelete = () => {
    if (!id || !machine) return;
    setConfirmModal({
      isOpen: true,
      title: "Delete Machine",
      description: `Are you sure you want to permanently delete machine "${machine.license}" (Unit #${machine.id})? This action cannot be undone.`,
      confirmText: "Delete Machine",
      variant: "danger",
      onConfirm: async () => {
        try {
          await deleteMutation.mutateAsync(id);
          toast.success("Machine deleted successfully.");
          setConfirmModal(null);
          navigate("/machines");
        } catch {
          toast.error("Failed to delete machine.");
        }
      },
    });
  };

  const handleStartEditProperty = (prop: string, currentValue: any) => {
    setEditingProperty(prop);
    setPropertyNewValue(currentValue != null && typeof currentValue !== "object" ? String(currentValue) : "");
  };

  const handleSaveProperty = async () => {
    if (!id || !editingProperty) return;
    try {
      if (editingProperty === "registrationStatus") {
        await updateRegistrationMutation.mutateAsync({
          id,
          status: propertyNewValue,
        });
      } else {
        await updatePropertyMutation.mutateAsync({
          id,
          property: editingProperty,
          value: propertyNewValue,
        });
      }
      toast.success(`${getFieldLabel(editingProperty)} updated successfully.`);
      setEditingProperty(null);
      refetch();
    } catch {
      toast.error(`Failed to update ${getFieldLabel(editingProperty)}.`);
    }
  };

  const statusColors: Record<string, string> = {
    AVAILABLE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    RENTED: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    MAINTENANCE: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    UNAVAILABLE: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  };

  const currentStatus = machine.currentStatus || "AVAILABLE";
  const currentStatusBadgeClass =
    statusColors[currentStatus] ||
    "bg-muted text-muted-foreground border-border";

  const modelImageUrl = getModelImageUrl(machine.machineModel?.slug);

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/machines"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Machines</span>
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
            <div className="w-16 h-16 rounded-2xl bg-muted/60 border border-border flex items-center justify-center p-1.5 flex-shrink-0 overflow-hidden">
              {modelImageUrl ? (
                <img
                  src={modelImageUrl}
                  alt={machine.machineModel?.name || machine.license || "Machine"}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <Truck className="w-8 h-8 text-primary" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black text-foreground font-mono">
                  {machine.license}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${currentStatusBadgeClass}`}
                >
                  <span>{formatTypeName(currentStatus)}</span>
                </span>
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

              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                <span>Unit ID: #{machine.id}</span>
                {machine.machineModel?.name && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-foreground">
                      {machine.machineModel.name}
                    </span>
                  </>
                )}
                {machine.owner?.businessName && (
                  <>
                    <span>•</span>
                    <span>Owner: {machine.owner.businessName}</span>
                  </>
                )}
                {machine.yearManufactured ? (
                  <>
                    <span>•</span>
                    <span>Year: {machine.yearManufactured}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isApproved && (
              <button
                onClick={handleApprove}
                disabled={approveMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{approveMutation.isPending ? "Approving..." : "Approve Machine"}</span>
              </button>
            )}

            <select
              value={currentStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              {(machineStatuses.length > 0
                ? machineStatuses
                : ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"]
              ).map((st) => (
                <option key={st} value={st}>
                  Status: {formatTypeName(st)}
                </option>
              ))}
            </select>

            <button
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-500/10 border border-rose-500/20 transition-colors disabled:opacity-50"
              title="Delete machine unit"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Model & Owner Summaries */}
        <div className="lg:col-span-1 space-y-6">
          {/* Machine Model Summary Card */}
          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <span>Model & Classification</span>
            </h3>

            {modelImageUrl ? (
              <div className="w-full h-36 rounded-xl bg-muted/30 border border-border/80 flex items-center justify-center p-2.5 overflow-hidden group">
                <img
                  src={modelImageUrl}
                  alt={machine.machineModel?.name || "Model image"}
                  className="max-h-full max-w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-200"
                />
              </div>
            ) : (
              <div className="w-full h-24 rounded-xl bg-muted/20 border border-dashed border-border flex flex-col items-center justify-center gap-1.5 p-3 text-muted-foreground">
                <ImageOff className="w-5 h-5 stroke-[1.5] text-muted-foreground/60" />
                <span className="text-[11px] font-medium">No Model Image Available</span>
              </div>
            )}

            {machine.machineModel?.description && (
              <p className="text-xs text-muted-foreground leading-relaxed bg-muted/30 p-2.5 rounded-xl border border-border/60">
                {machine.machineModel.description}
              </p>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Model Name</span>
                <span className="font-semibold text-foreground">
                  {machine.machineModel?.name || "Standard Model"}
                </span>
              </div>

              {machine.machineModel?.slug && (
                <div className="flex justify-between py-1.5 border-b border-border/50">
                  <span className="text-muted-foreground">Model Slug</span>
                  <span className="font-mono text-muted-foreground text-[11px]">
                    {machine.machineModel.slug}
                  </span>
                </div>
              )}

              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Sub-Classification</span>
                <span className="font-semibold text-foreground">
                  {machine.machineModel?.subClassificationDto?.name || "Excavator & Plant"}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Fuel Type</span>
                <span className="font-semibold text-foreground flex items-center gap-1">
                  <Fuel className="w-3 h-3 text-amber-500" />
                  <span>{machine.machineModel?.fuelType || "Diesel"}</span>
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-muted-foreground">Manufacture Year</span>
                <span className="font-semibold text-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-muted-foreground" />
                  <span>{machine.yearManufactured || "N/A"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Owner Summary Card */}
          <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              <span>Equipment Owner</span>
            </h3>

            {machine.owner ? (
              <div className="space-y-3 text-xs">
                <div>
                  <Link
                    to={`/accounts/owners/${machine.owner.id}`}
                    className="font-bold text-foreground hover:text-primary transition-colors block"
                  >
                    {machine.owner.businessName}
                  </Link>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    @{machine.owner.username}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                  <span className="text-muted-foreground">Phone:</span>
                  <span className="font-mono text-foreground">{machine.owner.mobile}</span>
                </div>

                <div className="flex items-start gap-2 pt-1 border-t border-border/50">
                  <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground leading-relaxed">
                    {[machine.owner.city, machine.owner.region]
                      .filter(Boolean)
                      .join(", ") || "Ethiopia"}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No owner linked.</p>
            )}
          </div>
        </div>

        {/* Right Column: Machine Details Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-card shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Machine Details
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  View and update operational fields, license registration, and equipment attributes.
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
                    const val = (machine as any)[prop];
                    const isEditing = editingProperty === prop;
                    let options = getFieldOptions(prop);
                    if (prop === "currentStatus" && machineStatuses.length > 0) {
                      options = machineStatuses.map((st) => ({
                        value: st,
                        label: formatTypeName(st),
                      }));
                    }
                    const label = getFieldLabel(prop);
                    const hint = getFieldHint(prop);

                    // Skip complex nested objects from raw inline editing if non-editable
                    const isComplexObject = typeof val === "object" && val !== null;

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
                          {!isComplexObject ? (
                            isEditing ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={handleSaveProperty}
                                  disabled={updatePropertyMutation.isPending || updateRegistrationMutation.isPending}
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
                            )
                          ) : (
                            <span className="text-[11px] text-muted-foreground">Linked</span>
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

      {/* Confirmation Modal */}
      {confirmModal && (
        <ConfirmationModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          confirmText={confirmModal.confirmText}
          variant={confirmModal.variant}
          isLoading={approveMutation.isPending || updatePropertyMutation.isPending || deleteMutation.isPending}
          onClose={() => setConfirmModal(null)}
          onConfirm={confirmModal.onConfirm}
        />
      )}
    </div>
  );
};
