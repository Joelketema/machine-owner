import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createMachineSchema, CreateMachineFormData } from "@/schemas";
import { useCreateMachineMutation } from "@/services/api/mutations/useMachineMutations";
import { useGetMachineModels } from "@/services/api/queries/useCatalogQueries";
import { useGetMachineStatuses } from "@/services/api/queries/useMachineQueries";
import { formatTypeName } from "@/utils/formatters";
import { X, Truck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";

interface CreateMachineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateMachineModal: React.FC<CreateMachineModalProps> = ({
  isOpen,
  onClose,
}) => {
  const createMutation = useCreateMachineMutation();
  const { data: models = [] } = useGetMachineModels();
  const { data: machineStatuses = [] } = useGetMachineStatuses();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateMachineFormData>({
    resolver: zodResolver(createMachineSchema),
    defaultValues: {
      license: "",
      modelId: 0,
      currentStatus: "AVAILABLE",
      yearManufactured: new Date().getFullYear(),
      description: "",
      activeLocation: 0,
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data: CreateMachineFormData) => {
    try {
      await createMutation.mutateAsync({
        license: data.license.trim(),
        modelId: Number(data.modelId),
        currentStatus: data.currentStatus,
        yearManufactured: Number(data.yearManufactured),
        description: (data.description || "").trim(),
        activeLocation: Number(data.activeLocation || 0),
      });
      toast.success("Machine added to your fleet successfully!");
      reset();
      onClose();
    } catch (err: any) {
      console.error("Create machine error:", err);
      const msg = extractErrorMessage(err, "Failed to register machine unit.");
      toast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                Add Machine to Fleet
              </h2>
              <p className="text-xs text-muted-foreground">
                Register a new equipment unit under your ownership
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* License Plate */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">
                License Plate / Serial Number <span className="text-destructive">*</span>
              </label>
              <input
                {...register("license")}
                type="text"
                autoFocus
                placeholder="e.g. 3-AA-99881 or Serial No."
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground font-mono uppercase focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.license && (
                <p className="text-[11px] text-destructive">{errors.license.message}</p>
              )}
            </div>

            {/* Model Select */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">
                Machinery Model <span className="text-destructive">*</span>
              </label>
              <select
                {...register("modelId", { valueAsNumber: true })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value={0}>Select certified model...</option>
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name} {model.description ? `- ${model.description}` : ""}
                  </option>
                ))}
              </select>
              {errors.modelId && (
                <p className="text-[11px] text-destructive">{errors.modelId.message}</p>
              )}
            </div>

            {/* Initial Operating Status */}
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Operating Status</label>
              <select
                {...register("currentStatus")}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {(machineStatuses.length > 0
                  ? machineStatuses
                  : ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"]
                ).map((st) => (
                  <option key={st} value={st}>
                    {formatTypeName(st)}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Manufactured */}
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Year Manufactured</label>
              <input
                {...register("yearManufactured", { valueAsNumber: true })}
                type="number"
                placeholder={String(new Date().getFullYear())}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.yearManufactured && (
                <p className="text-[11px] text-destructive">{errors.yearManufactured.message}</p>
              )}
            </div>

            {/* Active Location */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Depot / Yard Location ID</label>
              <input
                {...register("activeLocation", { valueAsNumber: true })}
                type="number"
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Description */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Notes & Condition</label>
              <textarea
                {...register("description")}
                rows={3}
                placeholder="Machine condition, attachments included, yard address..."
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border hover:bg-muted text-foreground font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
            >
              {isSubmitting || createMutation.isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <span>Register Machine</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
