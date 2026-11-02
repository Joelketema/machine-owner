import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { loginSchema, LoginFormData } from "@/schemas";
import { useLoginMutation } from "@/services/api/mutations/useAuthMutations";
import { User, Lock, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { setPreAuth } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const loginMutation = useLoginMutation();

  const onSubmit = async (data: LoginFormData) => {
    try {
      const resData = await loginMutation.mutateAsync({
        username: data.username.trim(),
        password: data.password.trim(),
      });

      // Extract preliminary JWT token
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
        toast.success("Credentials accepted. Please enter the security OTP.");
        navigate("/login/otp");
      } else {
        const errorMsg =
          typeof resData === "object" && ((resData as any)?.message || (resData as any)?.error)
            ? (resData as any).message || (resData as any).error
            : "No authorization token received from the server.";
        toast.error(errorMsg);
      }
    } catch (err: any) {
      console.error("Login mutation error:", err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.body?.message ||
        (err.code === "ERR_NETWORK"
          ? "Unable to reach the authentication server. Please check connection."
          : "Invalid username or password. Please try again.");
      toast.error(msg);
    }
  };

  const isLoading = loginMutation.isPending;

  return (
    <AuthLayout
      title="Machine Owner Portal Sign In"
      subtitle="Enter your machine owner credentials to sign in."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Username Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="admin-username"
            className="text-xs font-bold text-foreground uppercase tracking-wider"
          >
            Username
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="admin-username"
              type="text"
              autoFocus
              {...register("username")}
              placeholder="Enter username"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground/60"
            />
          </div>
          {errors.username && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="text-xs font-bold text-foreground uppercase tracking-wider"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              {...register("password")}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground/60"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-[11px] text-destructive font-semibold">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          id="login-submit-btn"
          disabled={isLoading}
          className="w-full mt-2 py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying credentials...</span>
            </>
          ) : (
            <>
              <span>Proceed to Security OTP</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
        <div className="text-center pt-2 border-t border-border mt-4">
          <p className="text-xs text-muted-foreground">
            New equipment owner?{" "}
            <Link
              to="/register"
              className="font-bold text-primary hover:underline transition-colors"
            >
              Register your company
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
