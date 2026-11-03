import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { loginSchema, LoginFormData } from "@/schemas";
import { useLoginMutation } from "@/services/api/mutations/useAuthMutations";
import { User, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";

export const LoginPage: React.FC = () => {
  const { setPreAuth } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
    },
  });

  const loginMutation = useLoginMutation();

  const onSubmit = async (data: LoginFormData) => {
    try {
      const resData = await loginMutation.mutateAsync({
        username: data.username.trim(),
        password: "",
      });

      let jwtToken = "";
      if (typeof resData === "string") {
        jwtToken = resData.trim();
      } else if (resData && typeof resData === "object") {
        jwtToken =
          (resData as any).jwtToken ||
          (resData as any).token ||
          (resData as any).body?.jwtToken ||
          (resData as any).body?.token ||
          (resData as any).preAuthJwtToken ||
          (resData as any).jwt ||
          "";
      }

      if (jwtToken) {
        setPreAuth(jwtToken, data.username.trim());
        toast.success(t.auth.login.otpSentToast);
        navigate("/login/otp");
      } else {
        const errorMsg =
          typeof resData === "object" &&
          ((resData as any)?.message || (resData as any)?.error)
            ? (resData as any).message || (resData as any).error
            : t.auth.login.noTokenError;
        toast.error(errorMsg);
      }
    } catch (err: any) {
      console.error("Login mutation error:", err);
      const msg = extractErrorMessage(err, t.auth.login.invalidUsernameError);
      toast.error(msg);
    }
  };

  const isLoading = loginMutation.isPending;

  return (
    <AuthLayout title={t.auth.login.title} subtitle={t.auth.login.subtitle}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Username Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="owner-username"
            className="text-xs font-bold text-foreground uppercase tracking-wider"
          >
            {t.auth.login.usernameLabel}
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="owner-username"
              type="text"
              autoFocus
              {...register("username")}
              placeholder={t.auth.login.usernamePlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground/60"
            />
          </div>
          {errors.username && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          id="login-submit-btn"
          disabled={isLoading}
          className="w-full mt-2 py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t.auth.login.verifying}</span>
            </>
          ) : (
            <>
              <span>{t.auth.login.submitBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <div className="text-center pt-2 border-t border-border mt-4">
          <p className="text-xs text-muted-foreground">
            {t.auth.login.newOwnerPrompt}{" "}
            <Link
              to="/register"
              className="font-bold text-primary hover:underline transition-colors"
            >
              {t.auth.login.registerLink}
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
