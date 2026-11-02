import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { ownerRegisterSchema, OwnerRegisterFormData } from "@/schemas";
import { useOwnerRegisterMutation } from "@/services/api/mutations/useAuthMutations";
import {
  useGetBusinessSectors,
  useGetOrganizationTypes,
} from "@/services/api/queries/useAuthQueries";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { formatTypeName } from "@/utils/formatters";
import {
  Building2,
  User,
  Lock,
  Phone,
  Mail,
  FileText,
  Briefcase,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

export const RegisterPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const { data: serverSectors = [] } = useGetBusinessSectors();
  const { data: serverOrgTypes = [] } = useGetOrganizationTypes();

  const registerMutation = useOwnerRegisterMutation();

  const businessSectors =
    serverSectors.length > 0
      ? serverSectors
      : [
          "Construction",
          "Mining_and_Quarry",
          "Manufacturing",
          "Agriculture",
          "Logistics_and_Transport",
          "Real_Estate",
          "Technology",
          "Energy",
          "Hotel_and_Hospitality",
          "Import_and_Export",
          "Wholesale",
          "Retail",
          "Other",
        ];

  const organizationTypes =
    serverOrgTypes.length > 0
      ? serverOrgTypes
      : ["Government", "Private", "NGO", "Cooperative", "Other"];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OwnerRegisterFormData>({
    resolver: zodResolver(ownerRegisterSchema),
    defaultValues: {
      username: "",
      password: "",
      businessName: "",
      mobile: "",
      email: "",
      tin: "",
      businessType: "Sole",
      organizationType: "Private",
      businessSector: "Construction",
      region: "Addis Ababa",
      city: "Addis Ababa",
      woreda: "",
      address: "",
    },
  });

  const onSubmit = async (data: OwnerRegisterFormData) => {
    try {
      const payload = {
        ...data,
        username: data.username.trim(),
        mobile: data.mobile.trim(),
        email: data.email.trim(),
        tin: data.tin.trim(),
        businessName: data.businessName.trim(),
        city: data.city.trim(),
      };

      await registerMutation.mutateAsync(payload);
      toast.success("Account registered successfully! Please confirm your mobile number.");
      navigate(`/confirm-mobile?mobile=${encodeURIComponent(payload.mobile)}`);
    } catch (err: any) {
      console.error("Owner registration error:", err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.body?.message ||
        "Failed to register owner account. Please check your details.";
      toast.error(msg);
    }
  };

  const isLoading = registerMutation.isPending;

  return (
    <AuthLayout
      title="Register Equipment Owner Account"
      subtitle="Join the ZMachine equipment owner network to list heavy machinery and manage fleet rentals."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Section 1: Account Credentials */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2 pb-1 border-b border-border">
            <User className="w-3.5 h-3.5 text-primary" />
            <span>Account Credentials</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Username <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                {...register("username")}
                placeholder="e.g. ethio_heavy"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
              {errors.username && (
                <p className="text-[11px] text-destructive">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Password <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="At least 6 characters"
                  className="w-full px-3 py-2 pr-9 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Mobile Number <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  {...register("mobile")}
                  placeholder="0911223344"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
                />
              </div>
              {errors.mobile && (
                <p className="text-[11px] text-destructive">{errors.mobile.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Email Address <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="email"
                  {...register("email")}
                  placeholder="company@domain.et"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-destructive">{errors.email.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Business & Commercial Entity */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2 pb-1 border-b border-border">
            <Building2 className="w-3.5 h-3.5 text-primary" />
            <span>Commercial & Enterprise Details</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-foreground">
                Company / Registered Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                {...register("businessName")}
                placeholder="e.g. Abyssinia Earthworks & Plant Hire PLC"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
              {errors.businessName && (
                <p className="text-[11px] text-destructive">{errors.businessName.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Tax Identification Number (TIN) <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  {...register("tin")}
                  placeholder="10-digit TIN number"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
                />
              </div>
              {errors.tin && (
                <p className="text-[11px] text-destructive">{errors.tin.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Business Type <span className="text-destructive">*</span>
              </label>
              <select
                {...register("businessType")}
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                <option value="Sole">Sole Proprietorship</option>
                <option value="PLC">Private Limited Company (PLC)</option>
                <option value="SC">Share Company (SC)</option>
                <option value="Partnership">Partnership</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Industry Sector <span className="text-destructive">*</span>
              </label>
              <select
                {...register("businessSector")}
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                {businessSectors.map((sector) => (
                  <option key={sector} value={sector}>
                    {formatTypeName(sector)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Organization Type <span className="text-destructive">*</span>
              </label>
              <select
                {...register("organizationType")}
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                {organizationTypes.map((org) => (
                  <option key={org} value={org}>
                    {formatTypeName(org)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Location Details */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2 pb-1 border-b border-border">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span>Yard & Operational Location</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Region <span className="text-destructive">*</span>
              </label>
              <select
                {...register("region")}
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              >
                {ETHIOPIAN_REGIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                City / Town <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                {...register("city")}
                placeholder="e.g. Addis Ababa"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
              {errors.city && (
                <p className="text-[11px] text-destructive">{errors.city.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Woreda / Subcity</label>
              <input
                type="text"
                {...register("woreda")}
                placeholder="e.g. Bole Subcity, Woreda 03"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Street / Depot Address</label>
              <input
                type="text"
                {...register("address")}
                placeholder="e.g. Ring Road, Near Heavy Depot"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registering owner account...</span>
              </>
            ) : (
              <>
                <span>Complete Registration</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Link to Login */}
        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground">
            Already have an equipment owner account?{" "}
            <Link
              to="/login"
              className="font-bold text-primary hover:underline transition-colors"
            >
              Sign In here
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};
