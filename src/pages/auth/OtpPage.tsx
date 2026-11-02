import React, { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { PRE_AUTH_TOKEN_KEY, TEMP_EMAIL_KEY } from "@/const";
import { otpSchema, OtpFormData } from "@/schemas";
import { useOtpMutation } from "@/services/api/mutations/useAuthMutations";
import { KeyRound, ArrowRight, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const OtpPage: React.FC = () => {
  const { preAuthJwtToken, tempEmail, login } = useAuth();
  const navigate = useNavigate();

  const activePreAuth =
    preAuthJwtToken || sessionStorage.getItem(PRE_AUTH_TOKEN_KEY) || "";
  const displayEmail =
    tempEmail || sessionStorage.getItem(TEMP_EMAIL_KEY) || "your email address";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const otpMutation = useOtpMutation();

  useEffect(() => {
    if (!activePreAuth) {
      toast.error("Please enter your email and password first.");
      navigate("/login");
    }
  }, [activePreAuth, navigate]);

  const onSubmit = async (data: OtpFormData) => {
    try {
      const resData = await otpMutation.mutateAsync({
        jwtToken: activePreAuth,
        otp: data.otp.trim(),
      });

      let finalToken = "";
      let user = undefined;

      if (typeof resData === "string") {
        finalToken = resData.trim();
      } else if (resData && typeof resData === "object") {
        finalToken =
          (resData as any).token ||
          (resData as any).jwt ||
          (resData as any).jwtToken ||
          (resData as any).body?.token ||
          (resData as any).body?.jwt ||
          (resData as any).body?.jwtToken ||
          (resData as any).authorizedJwtToken ||
          (resData as any).access_token ||
          "";
        user = (resData as any).user || (resData as any).body?.user;
      }

      if (finalToken) {
        if (!user) {
          user = {
            name: "Machine Owner",
            email: displayEmail,
            role: "admin",
            avatar: "/logo.png",
          };
        }

        login(finalToken, user);
        toast.success("Authentication successful! Welcome to ZMachine.");
        navigate("/");
      } else {
        const errorMsg =
          typeof resData === "object" && ((resData as any)?.message || (resData as any)?.error)
            ? (resData as any).message || (resData as any).error
            : "Invalid or expired OTP code.";
        toast.error(errorMsg);
      }
    } catch (err: any) {
      console.error("OTP verification error:", err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.body?.message ||
        "Invalid verification code. Please check your email and try again.";
      toast.error(msg);
    }
  };

  const isLoading = otpMutation.isPending;

  return (
    <AuthLayout
      title="Security Verification Code"
      subtitle={`Enter the verification code generated for account "${displayEmail}".`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <span>Two-factor machine owner authentication required.</span>
        </div>

        {/* OTP Input */}
        <div className="space-y-2">
          <label
            htmlFor="otp-code-input"
            className="text-xs font-bold text-foreground uppercase tracking-wider"
          >
            Verification Code (OTP)
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="otp-code-input"
              type="text"
              maxLength={8}
              {...register("otp")}
              placeholder="Enter 6-digit code"
              autoFocus
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground text-center font-mono text-xl tracking-[0.25em] font-bold focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground/40 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm"
            />
          </div>
          {errors.otp && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.otp.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          id="confirm-otp-submit-btn"
          disabled={isLoading}
          className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying code...</span>
            </>
          ) : (
            <>
              <span>Authorize & Enter Portal</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {/* Return to Sign in */}
        <div className="pt-2 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Sign In</span>
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};
