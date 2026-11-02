import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Truck,
  Calendar,
  MapPin,
  Clock,
  Layers,
  FileText,
  Trash2,
  ImageOff,
  Edit2,
  Check,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetMachineDetail,
  useGetMachineStatuses,
} from "@/services/api/queries/useMachineQueries";
import {
  useUpdateMachineStatusMutation,
  useUpdateMachinePropertyMutation,
  useDeleteMachineMutation,
} from "@/services/api/mutations/useMachineMutations";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { formatTypeName } from "@/utils/formatters";

export const MachineDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Dialog and inline editing states - MUST stay at top level before early returns
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    variant?: "danger" | "primary" | "warning" | "success";
    onConfirm: () => Promise<void>;
  } | null>(null);

  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  const [propertyNewValue, setPropertyNewValue] = useState("");

  const {
    data: machine,
    isLoading,
    isError,
    refetch,
  } = useGetMachineDetail(id || null);

  const { data: machineStatuses = [] } = useGetMachineStatuses();

  const updateStatusMutation = useUpdateMachineStatusMutation();
  const updatePropertyMutation = useUpdateMachinePropertyMutation();
  const deleteMutation = useDeleteMachineMutation();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto pb-12">
        <div className="h-8 w-40 bg-muted/60 animate-pulse rounded-lg" />
        <div className="h-64 bg-card rounded-2xl border border-border animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-72 bg-card rounded-2xl border border-border animate-pulse" />
          <div className="md:col-span-2 h-72 bg-card rounded-2xl border border-border animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !machine) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-4">
          <Truck className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Machine Not Found</h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          We could not load machine #{id}. It may have been removed or you do not have permission to view it.
        </p>
        <button
          onClick={() => navigate("/machines")}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fleet</span>
        </button>
      </div>
    );
  }

  const currentStatus = machine.currentStatus || "AVAILABLE";

  const handleStatusChange = (newStatus: string) => {
    if (!id || !machine || newStatus === currentStatus) return;
    const variant =
      newStatus === "UNAVAILABLE"
        ? "danger"
        : newStatus === "MAINTENANCE"
        ? "warning"
        : "primary";
    setConfirmModal({
      isOpen: true,
      title: "Update Operating Status",
      description: `Change operating status of machine "${machine.license}" from ${formatTypeName(currentStatus)} to ${formatTypeName(newStatus)}?`,
      confirmText: `Set to ${formatTypeName(newStatus)}`,
      variant,
      onConfirm: async () => {
        try {
          await updateStatusMutation.mutateAsync({ id, status: newStatus });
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
    setPropertyNewValue(
      currentValue != null && typeof currentValue !== "object"
        ? String(currentValue)
        : ""
    );
  };

  const handleSaveProperty = async () => {
    if (!id || !editingProperty) return;
    try {
      if (editingProperty === "currentStatus") {
        await updateStatusMutation.mutateAsync({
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
      toast.success(`Property "${editingProperty}" updated.`);
      setEditingProperty(null);
      refetch();
    } catch {
      toast.error(`Failed to update ${editingProperty}.`);
    }
  };

  const editableProperties = [
    { key: "license", label: "License Plate", value: machine.license },
    { key: "description", label: "Description", value: machine.description },
    {
      key: "yearManufactured",
      label: "Year Manufactured",
      value: machine.yearManufactured,
    },
    {
      key: "activeLocation",
      label: "Location Area ID",
      value: machine.activeLocation,
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate("/machines")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fleet</span>
        </button>
      </div>

      {/* Header banner */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center font-bold text-xl shadow-sm">
              <Truck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black tracking-tight text-foreground">
                  {machine.license}
                </h1>
                <StatusBadge status={currentStatus} />
                <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-muted text-muted-foreground">
                  Unit #{machine.id}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {(typeof machine.model === "object" ? machine.model?.name : machine.model) ||
                  machine.machineModel?.name ||
                  "Equipment Model"}{" "}
                •{" "}
                {(typeof (machine as any).manufacturer === "object"
                  ? (machine as any).manufacturer?.name
                  : (machine as any).manufacturer) ||
                  ((machine.machineModel as any)?.manufacturer?.name || machine.machineModel?.manufacturerName) ||
                  "Standard OEM"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Model details & specs */}
        <div className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Equipment Profile
            </h3>

            <div className="aspect-video w-full rounded-xl bg-muted/30 border border-border flex items-center justify-center overflow-hidden">
              {machine.image ||
              (machine.machineModel as any)?.imageUrl ||
              (typeof machine.model === "object" ? machine.model?.imageUrl : null) ? (
                <img
                  src={
                    machine.image ||
                    (machine.machineModel as any)?.imageUrl ||
                    (typeof machine.model === "object" ? machine.model?.imageUrl : "")
                  }
                  alt={machine.license || "Machine"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-muted-foreground/60 gap-1">
                  <ImageOff className="w-8 h-8" />
                  <span className="text-[11px] font-medium">No Model Image</span>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Model
                </span>
                <span className="font-semibold text-foreground">
                  {(typeof machine.model === "object" ? machine.model?.name : machine.model) ||
                    machine.machineModel?.name ||
                    "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" /> Manufacturer
                </span>
                <span className="font-semibold text-foreground">
                  {(typeof (machine as any).manufacturer === "object"
                    ? (machine as any).manufacturer?.name
                    : (machine as any).manufacturer) ||
                    ((machine.machineModel as any)?.manufacturer?.name || machine.machineModel?.manufacturerName) ||
                    "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Manufactured
                </span>
                <span className="font-semibold text-foreground">
                  {machine.yearManufactured || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Location
                </span>
                <span className="font-semibold text-foreground">
                  {machine.activeLocation ? `Zone #${machine.activeLocation}` : "Active Base"}
                </span>
              </div>
              {machine.createdAt && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Added Date
                  </span>
                  <span className="font-semibold text-foreground">
                    {new Date(machine.createdAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Editable Properties */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Machine Properties & Specifications
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Click the edit icon on any property to update live values on the owner network.
                </p>
              </div>
            </div>

            <div className="divide-y divide-border">
              {editableProperties.map((prop) => {
                const isEditing = editingProperty === prop.key;
                return (
                  <div
                    key={prop.key}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="w-48 font-medium text-muted-foreground">
                      {prop.label}
                    </div>

                    <div className="flex-1 flex items-center justify-between gap-3">
                      {isEditing ? (
                        <div className="flex items-center gap-2 w-full max-w-sm">
                          <input
                            type="text"
                            value={propertyNewValue}
                            onChange={(e) => setPropertyNewValue(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-primary bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                            autoFocus
                          />
                          <button
                            onClick={handleSaveProperty}
                            disabled={updatePropertyMutation.isPending || updateStatusMutation.isPending}
                            className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingProperty(null)}
                            className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="font-semibold text-foreground">
                            {prop.value != null && String(prop.value) !== ""
                              ? String(prop.value)
                              : "—"}
                          </span>
                          <button
                            onClick={() => handleStartEditProperty(prop.key, prop.value)}
                            className="p-1 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Description Card */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              Machine Description & Notes
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {machine.description || "No specific deployment notes recorded for this machine unit."}
            </p>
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
          onClose={() => setConfirmModal(null)}
          onConfirm={confirmModal.onConfirm}
          isLoading={
            updateStatusMutation.isPending ||
            updatePropertyMutation.isPending ||
            deleteMutation.isPending
          }
        />
      )}
    </div>
  );
};
