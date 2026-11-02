import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createOwnerSchema, CreateOwnerFormData } from "@/schemas";
import { useCreateOwnerMutation } from "@/services/api/mutations/useAccountMutations";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { X, Building2, User, Phone, Mail, FileText, Lock, MapPin, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CreateOwnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateOwnerModal: React.FC<CreateOwnerModalProps> = ({ isOpen, onClose }) => {
  const createMutation = useCreateOwnerMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateOwnerFormData>({
    resolver: zodResolver(createOwnerSchema),
    defaultValues: {
      businessName: "",
      username: "",
      email: "",
      mobile: "",
      tin: "",
      city: "Addis Ababa",
      region: "Addis Ababa",
      woreda: "",
      address: "",
      password: "",
      language: "en",
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data: CreateOwnerFormData) => {
    try {
      await createMutation.mutateAsync(data);
      toast.success("Owner registered successfully!");
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data || "Failed to register owner.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Building2 className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-black text-foreground">Register Owner</h2>
              <p className="text-xs text-muted-foreground">Add machinery owner or equipment supplier</p>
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
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Business / Company Name *</label>
              <input
                {...register("businessName")}
                placeholder="e.g. Abyssinia Earthworks PLC"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.businessName && (
                <p className="text-[11px] text-rose-500">{errors.businessName.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Username *</label>
              <input
                {...register("username")}
                placeholder="e.g. abyssinia_owner"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.username && (
                <p className="text-[11px] text-rose-500">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Tax ID (TIN) *</label>
              <input
                {...register("tin")}
                placeholder="e.g. 1029384756"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary font-mono"
              />
              {errors.tin && (
                <p className="text-[11px] text-rose-500">{errors.tin.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Email Address *</label>
              <input
                {...register("email")}
                type="email"
                placeholder="fleet@company.et"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.email && (
                <p className="text-[11px] text-rose-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Mobile Phone (Digits Only) *</label>
              <input
                {...register("mobile")}
                placeholder="e.g. 0911223344"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary font-mono"
              />
              {errors.mobile && (
                <p className="text-[11px] text-rose-500">{errors.mobile.message}</p>
              )}
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Password *</label>
              <input
                {...register("password")}
                type="password"
                placeholder="At least 6 characters"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.password && (
                <p className="text-[11px] text-rose-500">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">City</label>
              <input
                {...register("city")}
                placeholder="Addis Ababa"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Region</label>
              <select
                {...register("region")}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {ETHIOPIAN_REGIONS.map((region) => (
                  <option key={region.value} value={region.value}>
                    {region.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">Physical Office Address</label>
              <input
                {...register("address")}
                placeholder="Sub-city, Street, Yard location..."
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
                <span>Register Owner</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
