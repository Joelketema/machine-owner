import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { ownerRegisterSchema, OwnerRegisterFormData } from "@/schemas";
import { OwnerRegisterPayload } from "@/types/account";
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
  Phone,
  FileText,
  MapPin,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";

export const RegisterPage: React.FC = () => {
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
      mobile: "",
      businessName: "",
      tin: "",
      businessType: "Sole",
      organizationType: "Private",
      businessSector: "Construction",
      region: "Addis Ababa",
      city: "",
      woreda: "",
      address: "",
    },
  });

  const onSubmit: SubmitHandler<OwnerRegisterFormData> = async (data) => {
    try {
      const payload: OwnerRegisterPayload = {
        username: data.username.trim(),
        mobile: data.mobile.trim(),
        password: "",
        email: "",
        businessName: (data.businessName || "").trim(),
        tin: (data.tin || "").trim(),
        businessType: data.businessType || "Sole",
        organizationType: data.organizationType || "Government",
        businessSector: data.businessSector || "Hotel_and_Hospitality",
        region: data.region || "Addis Ababa",
        city: (data.city || "").trim(),
        woreda: (data.woreda || "").trim(),
        address: (data.address || "").trim(),
      };

      await registerMutation.mutateAsync(payload);
      toast.success("Account registered successfully! Please confirm your mobile number.");
      navigate(`/confirm-mobile?mobile=${encodeURIComponent(payload.mobile)}`);
    } catch (err: any) {
      console.error("Owner registration error:", err);
      const msg = extractErrorMessage(err, "Failed to register owner account. Please check your details.");
      toast.error(msg);
    }
  };

  const isLoading = registerMutation.isPending;

  return (
    <AuthLayout
      title="Register"
      subtitle=""
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Section 1: Required Account Credentials */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2 pb-1 border-b border-border">
            <User className="w-3.5 h-3.5 text-primary" />
            <span>Account Credentials (Required)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Username <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                autoFocus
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
          </div>
        </div>

        {/* Section 2: Business & Commercial Entity (Optional) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-border">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Business Details</span>
            </h3>
            <span className="text-[10px] text-muted-foreground font-medium">Optional</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-foreground">
                Company / Business Name
              </label>
              <input
                type="text"
                {...register("businessName")}
                placeholder="e.g. Abyssinia Earthworks & Plant Hire PLC"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Tax Identification Number (TIN)
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  {...register("tin")}
                  placeholder="TIN number"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Business Type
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
              <label className="text-xs font-medium text-foreground">
                Industry Sector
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
              <label className="text-xs font-medium text-foreground">
                Organization Type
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

        {/* Section 3: Location Details (Optional) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-border">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Location Details</span>
            </h3>
            <span className="text-[10px] text-muted-foreground font-medium">Optional</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Region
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
              <label className="text-xs font-medium text-foreground">
                City / Town
              </label>
              <input
                type="text"
                {...register("city")}
                placeholder="e.g. Addis Ababa"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Woreda / Subcity</label>
              <input
                type="text"
                {...register("woreda")}
                placeholder="e.g. Bole Subcity, Woreda 03"
                className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border text-foreground text-xs focus:bg-card focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Street / Depot Address</label>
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
