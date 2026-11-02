import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createMachineSchema, CreateMachineFormData } from "@/schemas";
import { useCreateMachineMutation } from "@/services/api/mutations/useMachineMutations";
import { useGetOwnerList } from "@/services/api/queries/useAccountQueries";
import { useGetMachineModels } from "@/services/api/queries/useCatalogQueries";
import { useGetMachineStatuses } from "@/services/api/queries/useMachineQueries";
import { formatTypeName } from "@/utils/formatters";
import { MachineModel } from "@/types/classification";
import { X, Truck, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CreateMachineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateMachineModal: React.FC<CreateMachineModalProps> = ({
  isOpen,
  onClose,
}) => {
  const createMutation = useCreateMachineMutation();
  const { data: owners = [] } = useGetOwnerList();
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
      ownerId: 0,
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
        license: data.license,
        ownerId: Number(data.ownerId),
        modelId: Number(data.modelId),
        currentStatus: data.currentStatus,
        yearManufactured: Number(data.yearManufactured),
        description: data.description || "",
        activeLocation: Number(data.activeLocation || 0),
      });
      toast.success("Machine registered successfully!");
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data || "Failed to register machine.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/10 text-primary">
              <Truck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-black text-foreground">Register Machine</h2>
              <p className="text-xs text-muted-foreground">
                Add heavy equipment unit, assign owner, and link technical model
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-foreground">License Plate *</label>
              <input
                {...register("license")}
                placeholder="e.g. AA 3-12345"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary font-mono uppercase"
              />
              {errors.license && (
                <p className="text-[11px] text-rose-500">{errors.license.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Year Manufactured *</label>
              <input
                {...register("yearManufactured", { valueAsNumber: true })}
                type="number"
                placeholder="e.g. 2022"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.yearManufactured && (
                <p className="text-[11px] text-rose-500">{errors.yearManufactured.message}</p>
              )}
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Equipment Owner *</label>
              <select
                {...register("ownerId", { valueAsNumber: true })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value={0}>Select Equipment Owner...</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.businessName} (@{owner.username}) - {owner.city || "Ethiopia"}
                  </option>
                ))}
              </select>
              {errors.ownerId && (
                <p className="text-[11px] text-rose-500">{errors.ownerId.message}</p>
              )}
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Machine Model *</label>
              <select
                {...register("modelId", { valueAsNumber: true })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value={0}>Select Machine Model...</option>
                {models.map((model: MachineModel) => (
                  <option key={model.id} value={model.id}>
                    {model.name} - {model.description || model.slug}
                  </option>
                ))}
              </select>
              {errors.modelId && (
                <p className="text-[11px] text-rose-500">{errors.modelId.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Initial Status</label>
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

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Location ID</label>
              <input
                {...register("activeLocation", { valueAsNumber: true })}
                type="number"
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Description / Notes</label>
              <textarea
                {...register("description")}
                rows={3}
                placeholder="Operating condition, attachments included, yard location..."
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border bg-card text-foreground font-semibold hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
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
