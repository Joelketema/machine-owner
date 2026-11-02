import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { confirmMobileSchema, ConfirmMobileFormData } from "@/schemas";
import {
  useConfirmMobileMutation,
  useGenerateMobileOtpMutation,
} from "@/services/api/mutations/useAuthMutations";
import {
  Smartphone,
  ShieldCheck,
  ArrowRight,
  Loader2,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";

export const ConfirmMobilePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialMobile =
    searchParams.get("mobile") ||
    localStorage.getItem("zmachineOwner_tempMobile") ||
    "";

  const [resendCooldown, setResendCooldown] = useState(0);

  const confirmMutation = useConfirmMobileMutation();
  const generateOtpMutation = useGenerateMobileOtpMutation();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ConfirmMobileFormData>({
    resolver: zodResolver(confirmMobileSchema),
    defaultValues: {
      mobile: initialMobile,
      otp: "",
    },
  });

  const currentMobile = watch("mobile") || initialMobile;

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleResendOtp = async () => {
    const mob = currentMobile.trim();
    if (!mob || mob.length < 9) {
      toast.error("Please enter a valid mobile number first.");
      return;
    }

    try {
      await generateOtpMutation.mutateAsync(mob);
      toast.success("New verification OTP code sent to your phone.");
      setResendCooldown(60);
    } catch (err: any) {
      console.error("Generate OTP error:", err);
      const msg = extractErrorMessage(err, "Failed to regenerate OTP. Please try again.");
      toast.error(msg);
    }
  };

  const onSubmit = async (data: ConfirmMobileFormData) => {
    try {
      await confirmMutation.mutateAsync({
        mobile: data.mobile.trim(),
        otp: data.otp.trim(),
      });
      localStorage.removeItem("zmachineOwner_tempMobile");
      toast.success("Mobile number verified successfully! You can now sign in.");
      navigate("/login");
    } catch (err: any) {
      console.error("Mobile confirm error:", err);
      const msg = extractErrorMessage(err, "Failed to verify mobile OTP. Please check the code and try again.");
      toast.error(msg);
    }
  };

  const isLoading = confirmMutation.isPending;

  return (
    <AuthLayout
      title="Verify Mobile Number"
      subtitle="Enter the verification OTP sent to your registered phone number."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-2.5">
          <Smartphone className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            A verification code has been dispatched to your mobile. Enter it below to activate your owner profile.
          </span>
        </div>

        {/* Mobile Number */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground uppercase tracking-wider">
            Mobile Number
          </label>
          <input
            type="text"
            {...register("mobile")}
            placeholder="0911223344"
            className="w-full px-3.5 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {errors.mobile && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.mobile.message}
            </p>
          )}
        </div>

        {/* OTP Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground uppercase tracking-wider">
            Verification OTP Code
          </label>
          <div className="relative">
            <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              autoFocus
              maxLength={8}
              {...register("otp")}
              placeholder="e.g. 123456"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm font-mono tracking-widest focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          {errors.otp && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.otp.message}
            </p>
          )}
        </div>

        {/* Resend / Regenerate OTP Row */}
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-muted-foreground">Didn't receive the SMS code?</span>
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={resendCooldown > 0 || generateOtpMutation.isPending}
            className="font-bold text-primary hover:underline disabled:opacity-50 disabled:no-underline flex items-center gap-1.5"
          >
            {generateOtpMutation.isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending code...</span>
              </>
            ) : resendCooldown > 0 ? (
              <span>Resend in {resendCooldown}s</span>
            ) : (
              <span>Resend Code</span>
            )}
          </button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying OTP code...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Activate Mobile</span>
            </>
          )}
        </button>

        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground">
            Already verified?{" "}
            <Link to="/login" className="font-bold text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
