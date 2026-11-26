import React, { useState } from "react";
import { ViewableImage } from "@/components/common/ImageViewer";
import { useOnDemand } from "@/hooks/useOnDemand";
import { LocationPicker } from "@/components/common/LocationPicker";
import { asLocation, formatLocationValue } from "@/utils/location";
import { GeoLocation } from "@/types/location";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Truck,
  Calendar,
  MapPin,
  Layers,
  FileText,
  Trash2,
  ImageOff,
  Edit2,
  Upload,
  Camera,
  Check,
  X,
  ShieldCheck,
  ShieldAlert,
  Fuel,
  Gauge,
  Zap,
  Weight,
  Maximize2,
  User,
  Phone,
  Building,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetMachineDetail,
  useGetMachineStatuses,
  useGetMachineImage,
} from "@/services/api/queries/useMachineQueries";
import {
  useUpdateMachineStatusMutation,
  useUpdateMachinePropertyMutation,
  useDeleteMachineMutation,
  useUploadMachineImageMutation,
  useDeleteMachineImageMutation,
} from "@/services/api/mutations/useMachineMutations";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { formatTypeName } from "@/utils/formatters";
import { getModelImageUrl } from "@/utils/modelImage";
import { extractErrorMessage } from "@/utils/errors";
import { useLanguage } from "@/context/LanguageContext";
import { MachineAttachmentsCard } from "@/components/machines/MachineAttachmentsCard";

export const MachineDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, lang, translateStatus } = useLanguage();

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    variant?: "danger" | "primary" | "warning" | "success";
    onConfirm: () => Promise<void>;
  } | null>(null);

  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  // Status list loads when the status control is reached for, or the status field is edited.
  const statusPicker = useOnDemand();
  const { data: machineStatuses = [] } = useGetMachineStatuses(statusPicker.wanted || editingProperty === "currentStatus");
  const [propertyNewValue, setPropertyNewValue] = useState("");
  const [locationDraft, setLocationDraft] = useState<GeoLocation | null>(null);

  const {
    data: machine,
    isLoading,
    isError,
    refetch,
  } = useGetMachineDetail(id || null);


  const updateStatusMutation = useUpdateMachineStatusMutation();
  const updatePropertyMutation = useUpdateMachinePropertyMutation();
  const deleteMutation = useDeleteMachineMutation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { data: machineImage, refetch: refetchImage } = useGetMachineImage(
    id || null
  );
  const uploadImageMutation = useUploadMachineImageMutation();
  const deleteImageMutation = useDeleteMachineImageMutation();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto pb-16">
        <div className="h-8 w-44 bg-muted/60 animate-pulse rounded-lg" />
        <div className="h-44 bg-card rounded-xl border border-border animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 bg-card rounded-xl border border-border animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 bg-card rounded-xl border border-border animate-pulse" />
          <div className="lg:col-span-2 h-96 bg-card rounded-xl border border-border animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !machine) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-4">
          <Truck className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-foreground">
          {t.machineDetail.notFoundTitle}
        </h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          {t.machineDetail.notFoundDesc}
        </p>
        <button
          onClick={() => navigate("/machines")}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.machineDetail.returnToList}</span>
        </button>
      </div>
    );
  }

  const currentStatus = machine.currentStatus || "AVAILABLE";
  const registrationStatus = machine.registrationStatus || "PENDING";
  const isApproved = registrationStatus === "APPROVED";

  const machineModel = machine.machineModel;
  const subClass = machineModel?.subClassificationDto;
  const classification = subClass?.classification;
  const owner = machine.owner;

  const modelImageUrl =
    getModelImageUrl(machineModel?.slug) ||
    machine.image ||
    (machineModel as any)?.imageUrl ||
    null;

  const uploadedImageSrc = machineImage?.content
    ? machineImage.content.startsWith("data:")
      ? machineImage.content
      : `data:image/jpeg;base64,${machineImage.content}`
    : null;

  const displayImageSrc = uploadedImageSrc || modelImageUrl;

  const handleStatusChange = (newStatus: string) => {
    if (!id || !machine || newStatus === currentStatus) return;
    const variant =
      newStatus === "UNAVAILABLE"
        ? "danger"
        : newStatus === "MAINTENANCE"
        ? "warning"
        : "primary";

    setConfirmModal({
      isOpen: true,
      title: t.machineDetail.operatingStatus,
      description: `Change operating status of machine "${machine.license}" from ${formatTypeName(currentStatus)} to ${formatTypeName(newStatus)}?`,
      confirmText: t.common.save,
      variant,
      onConfirm: async () => {
        try {
          await updateStatusMutation.mutateAsync({ id, status: newStatus });
          toast.success(
            `Operating status updated to ${formatTypeName(newStatus)}.`
          );
          setConfirmModal(null);
          refetch();
        } catch {
          toast.error("Failed to update machine operating status.");
        }
      },
    });
  };

  const handleDelete = () => {
    if (!id || !machine) return;
    setConfirmModal({
      isOpen: true,
      title: t.machines.deleteTitle,
      description: t.machines.deleteDesc.replace(
        "{license}",
        machine.license || ""
      ),
      confirmText: t.machines.deleteConfirm,
      variant: "danger",
      onConfirm: async () => {
        try {
          await deleteMutation.mutateAsync(id);
          toast.success("Machine unit successfully deleted.");
          setConfirmModal(null);
          navigate("/machines");
        } catch {
          toast.error("Failed to delete machine.");
        }
      },
    });
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    try {
      await uploadImageMutation.mutateAsync({ id, file });
      toast.success("Machine photo uploaded successfully.");
      refetchImage();
    } catch (err: any) {
      const msg = extractErrorMessage(err, "Failed to upload machine photo.");
      toast.error(msg);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteImage = () => {
    if (!id) return;
    setConfirmModal({
      isOpen: true,
      title: "Remove Machine Photo",
      description:
        "Are you sure you want to delete the uploaded photo for this machine unit?",
      confirmText: t.common.delete,
      variant: "danger",
      onConfirm: async () => {
        try {
          await deleteImageMutation.mutateAsync(id);
          toast.success("Machine photo removed.");
          setConfirmModal(null);
          refetchImage();
        } catch (err: any) {
          const msg = extractErrorMessage(
            err,
            "Failed to remove machine photo."
          );
          toast.error(msg);
        }
      },
    });
  };

  const handleStartEditProperty = (prop: string, currentValue: any) => {
    setEditingProperty(prop);
    if (prop === "activeLocation") setLocationDraft(asLocation(machine?.activeLocation));
    setPropertyNewValue(
      currentValue != null && typeof currentValue !== "object"
        ? String(currentValue)
        : ""
    );
  };

  const handleSaveProperty = async () => {
    if (!id || !editingProperty) return;
    const isLocation = editingProperty === "activeLocation";
    if (isLocation && !locationDraft) {
      toast.error(t.locationPicker.pickFirst);
      return;
    }
    try {
      if (editingProperty === "currentStatus") {
        await updateStatusMutation.mutateAsync({
          id,
          status: propertyNewValue,
        });
      } else {
        await updatePropertyMutation.mutateAsync({
          id,
          property: editingProperty,
          // machine/update/{id}/activeLocation/{locationId}
          value: isLocation ? String(locationDraft!.id) : propertyNewValue,
        });
      }
      toast.success(`Property "${editingProperty}" saved successfully.`);
      setEditingProperty(null);
      refetch();
    } catch {
      toast.error(`Failed to update ${editingProperty}.`);
    }
  };

  const editableProperties = [
    {
      key: "license",
      label: t.machineDetail.propLicense,
      value: machine.license,
      type: "text",
    },
    {
      key: "currentStatus",
      label: t.machineDetail.propStatus,
      value: machine.currentStatus,
      type: "select",
      options:
        machineStatuses.length > 0
          ? machineStatuses
          : ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"],
    },
    {
      key: "yearManufactured",
      label: t.machineDetail.propYear,
      value: machine.yearManufactured || "N/A",
      type: "number",
    },
    {
      key: "activeLocation",
      label: t.machineDetail.propLocation,
      value: formatLocationValue(machine.activeLocation, lang) || t.common.none,
      type: "location",
    },
    {
      key: "description",
      label: t.machineDetail.propDescription,
      value: machine.description || t.common.none,
      type: "textarea",
    },
    {
      key: "type",
      label: t.machineDetail.propType,
      value: machine.type || classification?.type || "Standard",
      type: "text",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      {/* Navigation & Breadcrumbs */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => navigate("/machines")}
          className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>{t.machineDetail.backToFleet}</span>
        </button>

        <div className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
          <span>{t.machineDetail.machineUnit}</span>
          <span className="text-foreground font-semibold">#{machine.id}</span>
        </div>
      </div>

      {/* Main Header Banner */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-2xl shrink-0">
              <Truck className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-black font-mono tracking-tight text-foreground">
                  {machine.license}
                </h1>
                <StatusBadge status={currentStatus} />
                {isApproved ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{t.status.verifiedUnit}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{t.status.verificationPending}</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">
                  {machineModel?.description ||
                    machineModel?.name?.split("|")[0]?.trim() ||
                    t.machineDetail.equipmentModel}
                </span>
                {subClass?.name && (
                  <>
                    <span>•</span>
                    <span>{subClass.name.split("|")[0].trim()}</span>
                  </>
                )}
                {classification?.name && (
                  <>
                    <span>•</span>
                    <span className="px-2 py-0.5 rounded-md bg-muted text-foreground text-[10px] font-bold uppercase tracking-wider">
                      {classification.name}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Quick Action Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-medium hidden sm:inline-block">
                {t.machineDetail.statusLabel}
              </span>
              <select
                {...statusPicker.handlers}
                value={currentStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updateStatusMutation.isPending}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              >
                {(machineStatuses.length > 0
                  ? machineStatuses
                  : ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"]
                ).map((st) => (
                  <option key={st} value={st}>
                    {translateStatus(st) || formatTypeName(st)}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-500/10 border border-rose-500/20 transition-colors disabled:opacity-50"
              title={t.machineDetail.deleteUnit}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.machineDetail.deleteUnit}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">
              {t.machineDetail.operatingStatus}
            </p>
            <p className="text-sm font-bold text-foreground mt-0.5">
              {translateStatus(currentStatus)}
            </p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">
              {t.machineDetail.platformStatus}
            </p>
            <p className="text-sm font-bold text-foreground mt-0.5">
              {translateStatus(registrationStatus)}
            </p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">
              {t.machineDetail.manufacturedYear}
            </p>
            <p className="text-sm font-bold text-foreground mt-0.5">
              {machine.yearManufactured && machine.yearManufactured > 0
                ? machine.yearManufactured
                : t.machineDetail.notSpecified}
            </p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">
              {t.machineDetail.assignedLocation}
            </p>
            <p className="text-sm font-bold text-foreground mt-0.5">
              {formatLocationValue(machine.activeLocation, lang) || t.machineDetail.defaultYard}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Equipment Profile & Technical Specs */}
        <div className="space-y-6">
          {/* Model Card */}
          <div className="bg-card rounded-xl border border-border p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-primary" />
                <span>{t.machineDetail.equipmentModel}</span>
              </h3>
              {machineModel?.id && (
                <span className="text-[10px] font-mono font-bold bg-muted px-2 py-0.5 rounded text-muted-foreground">
                  #{machineModel.id}
                </span>
              )}
            </div>

            {/* Model & Unit Photo Preview */}
            <div className="space-y-2.5">
              <div className="aspect-[4/3] w-full rounded-lg bg-muted/30 border border-border flex items-center justify-center p-3 overflow-hidden relative group">
                {displayImageSrc ? (
                  <ViewableImage src={displayImageSrc} title={machineModel?.name || machine.license || ""} subtitle={machine.license || undefined} className="w-full h-full flex items-center justify-center">
                    <img
                      src={displayImageSrc}
                      alt={machineModel?.name || machine.license}
                      className="max-h-full max-w-full object-contain"
                    />
                  </ViewableImage>
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground/60 gap-1.5">
                    <ImageOff className="w-10 h-10 stroke-[1.5]" />
                    <span className="text-xs font-medium">
                      {t.common.noImageAvailable}
                    </span>
                  </div>
                )}

                <div className="absolute top-2.5 left-2.5">
                  {uploadedImageSrc ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                      <Camera className="w-3 h-3" />
                      <span>{t.machineDetail.unitPhoto}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-muted text-muted-foreground border border-border">
                      <span>{t.machineDetail.modelStockImage}</span>
                    </span>
                  )}
                </div>

                {uploadedImageSrc && (
                  <button
                    onClick={handleDeleteImage}
                    disabled={deleteImageMutation.isPending}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white transition-colors disabled:opacity-50"
                    title={t.common.delete}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Photo Upload Actions */}
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileChange}
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadImageMutation.isPending}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border border-border bg-card hover:bg-muted text-foreground transition-colors disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {uploadImageMutation.isPending
                      ? t.machineDetail.uploading
                      : uploadedImageSrc
                      ? t.machineDetail.replacePhoto
                      : t.machineDetail.uploadPhoto}
                  </span>
                </button>
              </div>
            </div>

            {/* Model Information */}
            <div className="space-y-3 pt-1">
              <div>
                <h4 className="text-sm font-bold text-foreground">
                  {machineModel?.name?.split("|")[0]?.trim() ||
                    t.machineDetail.equipmentModel}
                </h4>
                {machineModel?.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {machineModel.description}
                  </p>
                )}
              </div>

              <div className="divide-y divide-border/60 text-xs">
                {classification?.name && (
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {t.machineDetail.category}
                    </span>
                    <span className="font-bold text-foreground">
                      {classification.name}
                    </span>
                  </div>
                )}
                {subClass?.name && (
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {t.machineDetail.subClassification}
                    </span>
                    <span className="font-semibold text-foreground">
                      {subClass.name.split("|")[0].trim()}
                    </span>
                  </div>
                )}
                {classification?.isoName && (
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {t.machineDetail.isoDesignation}
                    </span>
                    <span className="font-semibold text-foreground">
                      {classification.isoName}
                    </span>
                  </div>
                )}
              </div>

              {classification?.description && (
                <div className="p-3 rounded-lg bg-muted/40 border border-border/60 text-[11px] text-muted-foreground leading-relaxed">
                  <p className="font-semibold text-foreground mb-0.5">
                    {t.machineDetail.application}
                  </p>
                  {classification.description}
                </div>
              )}
            </div>
          </div>

          {/* Technical Specifications */}
          {machineModel && (
            <div className="bg-card rounded-xl border border-border p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-primary" />
                <span>{t.machineDetail.techSpecs}</span>
              </h3>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {machineModel.fuelType && (
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
                      <Fuel className="w-3 h-3" />
                      <span>{t.machineDetail.fuelType}</span>
                    </div>
                    <p className="text-xs font-bold text-foreground mt-1">
                      {machineModel.fuelType}
                    </p>
                  </div>
                )}

                {machineModel.horsePower !== undefined && (
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
                      <Zap className="w-3 h-3" />
                      <span>{t.machineDetail.horsepower}</span>
                    </div>
                    <p className="text-xs font-bold text-foreground mt-1">
                      {machineModel.horsePower > 0
                        ? `${machineModel.horsePower} HP`
                        : "N/A"}
                    </p>
                  </div>
                )}

                {machineModel.speedInKmh !== undefined && (
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
                      <Gauge className="w-3 h-3" />
                      <span>{t.machineDetail.maxSpeed}</span>
                    </div>
                    <p className="text-xs font-bold text-foreground mt-1">
                      {machineModel.speedInKmh > 0
                        ? `${machineModel.speedInKmh} km/h`
                        : "N/A"}
                    </p>
                  </div>
                )}

                {machineModel.fuelConsumptionHourly !== undefined && (
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
                      <Fuel className="w-3 h-3" />
                      <span>{t.machineDetail.fuelPerHour}</span>
                    </div>
                    <p className="text-xs font-bold text-foreground mt-1">
                      {machineModel.fuelConsumptionHourly > 0
                        ? `${machineModel.fuelConsumptionHourly} L/h`
                        : "N/A"}
                    </p>
                  </div>
                )}

                {machineModel.weight !== undefined && (
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
                      <Weight className="w-3 h-3" />
                      <span>{t.machineDetail.weight}</span>
                    </div>
                    <p className="text-xs font-bold text-foreground mt-1">
                      {machineModel.weight > 0
                        ? `${machineModel.weight} kg`
                        : "N/A"}
                    </p>
                  </div>
                )}

                {machineModel.lengthInMeter ||
                machineModel.widthInMeter ||
                machineModel.heightInMeter ? (
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
                      <Maximize2 className="w-3 h-3" />
                      <span>{t.machineDetail.dimensions}</span>
                    </div>
                    <p className="text-xs font-bold text-foreground mt-1">
                      {`${machineModel.lengthInMeter || 0}×${machineModel.widthInMeter || 0}×${machineModel.heightInMeter || 0}m`}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Editable Properties, Owner Info & Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Editable Properties Grid */}
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  {t.machineDetail.propertiesTitle}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t.machineDetail.propertiesDesc}
                </p>
              </div>
            </div>

            <div className="divide-y divide-border">
              {editableProperties.map((prop) => {
                const isEditing = editingProperty === prop.key;

                return (
                  <div
                    key={prop.key}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="w-48 font-semibold text-muted-foreground">
                      {prop.label}
                    </div>

                    <div className="flex-1 flex items-center justify-between gap-3">
                      {isEditing ? (
                        <div className="flex items-center gap-2 w-full max-w-md">
                          {prop.type === "location" ? (
                            <LocationPicker value={locationDraft} onChange={setLocationDraft} />
                          ) : prop.type === "select" ? (
                            <select
                              value={propertyNewValue}
                              onChange={(e) =>
                                setPropertyNewValue(e.target.value)
                              }
                              className="w-full px-3 py-1.5 text-xs rounded-lg border border-primary bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary font-medium"
                              autoFocus
                            >
                              {(prop.options || []).map((opt) => (
                                <option key={opt} value={opt}>
                                  {translateStatus(opt) || formatTypeName(opt)}
                                </option>
                              ))}
                            </select>
                          ) : prop.type === "textarea" ? (
                            <textarea
                              value={propertyNewValue}
                              onChange={(e) =>
                                setPropertyNewValue(e.target.value)
                              }
                              rows={2}
                              className="w-full px-3 py-1.5 text-xs rounded-lg border border-primary bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary font-medium"
                              autoFocus
                            />
                          ) : (
                            <input
                              type={prop.type || "text"}
                              value={propertyNewValue}
                              onChange={(e) =>
                                setPropertyNewValue(e.target.value)
                              }
                              className="w-full px-3 py-1.5 text-xs rounded-lg border border-primary bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary font-medium"
                              autoFocus
                            />
                          )}

                          <button
                            onClick={handleSaveProperty}
                            disabled={
                              updatePropertyMutation.isPending ||
                              updateStatusMutation.isPending
                            }
                            className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
                            title={t.common.save}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingProperty(null)}
                            className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
                            title={t.common.cancel}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="font-semibold text-foreground font-mono">
                            {prop.key === "currentStatus" ? (
                              <StatusBadge status={String(prop.value)} />
                            ) : prop.value != null &&
                              String(prop.value).trim() !== "" ? (
                              String(prop.value)
                            ) : (
                              <span className="text-muted-foreground/60 italic font-sans">
                                {t.common.none}
                              </span>
                            )}
                          </div>

                          <button
                            onClick={() =>
                              handleStartEditProperty(prop.key, prop.value)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            title={t.common.edit}
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>{t.common.edit}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attachments that come with the machine, editable */}
          <MachineAttachmentsCard machineId={machine.id} attachments={machine.attachments} lang={lang} />

          {/* Owner Account Registry Info */}
          {owner && (
            <div className="bg-card rounded-xl border border-border p-6 space-y-4">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                <span>{t.machineDetail.ownerProfile}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                <div className="p-3 rounded-lg bg-muted/30 border border-border/60 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
                    <User className="w-3.5 h-3.5" />{" "}
                    {t.machineDetail.accountUsername}
                  </span>
                  <p className="font-bold text-foreground font-mono">
                    {owner.username}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-muted/30 border border-border/60 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
                    <Phone className="w-3.5 h-3.5" />{" "}
                    {t.machineDetail.contactPhone}
                  </span>
                  <p className="font-bold text-foreground font-mono">
                    {owner.mobile}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-muted/30 border border-border/60 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
                    <Building className="w-3.5 h-3.5" />{" "}
                    {t.machineDetail.operatingRegion}
                  </span>
                  <p className="font-bold text-foreground">
                    {owner.region || "Addis Ababa"}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-muted/30 border border-border/60 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5" />{" "}
                    {t.machineDetail.ownerStatus}
                  </span>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">
                    {translateStatus(owner.registrationStatus || "APPROVED")}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Deployment Description & Notes Card */}
          <div className="bg-card rounded-xl border border-border p-6 space-y-2">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span>{t.machineDetail.deploymentNotes}</span>
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap bg-muted/20 p-4 rounded-lg border border-border/40">
              {machine.description && machine.description.trim() !== ""
                ? machine.description
                : t.machineDetail.noNotes}
            </p>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <ConfirmationModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          confirmText={confirmModal.confirmText}
          variant={confirmModal.variant}
          onClose={() => setConfirmModal(null)}
          onConfirm={confirmModal.onConfirm}
          isLoading={
            updateStatusMutation.isPending ||
            updatePropertyMutation.isPending ||
            deleteMutation.isPending
          }
        />
      )}
    </div>
  );
};
