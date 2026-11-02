import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createStaffSchema, CreateStaffFormData } from "@/schemas";
import { useCreateStaffMutation } from "@/services/api/mutations/useAccountMutations";
import { X, BadgeCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CreateStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateStaffModal: React.FC<CreateStaffModalProps> = ({ isOpen, onClose }) => {
  const createMutation = useCreateStaffMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateStaffFormData>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: {
      firstName: "",
      middleName: "",
      employeeId: "",
      mobile: "",
      email: "",
      password: "",
      active: true,
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data: CreateStaffFormData) => {
    try {
      await createMutation.mutateAsync(data);
      toast.success("Staff member created successfully!");
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data || "Failed to create staff member.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <BadgeCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-black text-foreground">Add Platform Staff</h2>
              <p className="text-xs text-muted-foreground">Register internal operator, auditor, or staff manager</p>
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
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">First Name *</label>
                <input
                  {...register("firstName")}
                  placeholder="e.g. Almaz"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {errors.firstName && (
                  <p className="text-[11px] text-rose-500">{errors.firstName.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Middle / Last Name</label>
                <input
                  {...register("middleName")}
                  placeholder="e.g. Bekele"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Employee ID / Staff Code *</label>
              <input
                {...register("employeeId")}
                placeholder="e.g. EMP-084"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary font-mono"
              />
              {errors.employeeId && (
                <p className="text-[11px] text-rose-500">{errors.employeeId.message}</p>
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

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Email Address</label>
              <input
                {...register("email")}
                type="email"
                placeholder="almaz@zmachine.et"
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.email && (
                <p className="text-[11px] text-rose-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-foreground">Temporary Password *</label>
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

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="active"
                {...register("active")}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <label htmlFor="active" className="font-semibold text-foreground cursor-pointer">
                Activate immediately with system operational permissions
              </label>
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
                  <span>Enrolling...</span>
                </>
              ) : (
                <span>Enroll Staff Member</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
