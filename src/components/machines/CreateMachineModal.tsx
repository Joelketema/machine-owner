import React, { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createMachineSchema, CreateMachineFormData } from "@/schemas";
import { useCreateMachineMutation } from "@/services/api/mutations/useMachineMutations";
import {
  useGetMachineModels,
  useGetManufacturers,
} from "@/services/api/queries/useCatalogQueries";
import { useLanguage } from "@/context/LanguageContext";
import { X, Truck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/errors";
import { MachineModel } from "@/types";
import { GeoLocation } from "@/types/location";
import { LocationPicker } from "@/components/common/LocationPicker";

interface CreateMachineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function getModelManufacturer(model: MachineModel): string {
  return (model.manufacturerName || "Other").trim();
}

function getModelCategory(model: MachineModel): string {
  return (
    model.classificationName ||
    model.subClassificationDto?.classification?.name?.split("|")[0]?.trim() ||
    model.subClassificationName ||
    model.subClassificationDto?.name?.split("|")[0]?.trim() ||
    model.machineType ||
    "General"
  ).trim();
}

// The body (and its queries) mounts only while open.
export const CreateMachineModal: React.FC<CreateMachineModalProps> = (props) => (props.isOpen ? <CreateMachineModalBody {...props} /> : null);

const CreateMachineModalBody: React.FC<CreateMachineModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { t } = useLanguage();
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const createMutation = useCreateMachineMutation();
  const { data: models = [] } = useGetMachineModels();
  const { data: manufacturersList = [] } = useGetManufacturers();

  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateMachineFormData>({
    resolver: zodResolver(createMachineSchema),
    defaultValues: {
      license: "",
      modelId: 0,
      currentStatus: "AVAILABLE",
      yearManufactured: new Date().getFullYear(),
      description: "",
      activeLocation: null,
    },
  });

  const selectedModelId = watch("modelId");

  useEffect(() => {
    if (!isOpen) {
      setSelectedManufacturer("");
      setSelectedCategory("");
    }
  }, [isOpen]);

  // 1. Unique Manufacturers derived from models (with fallback to manufacturers endpoint)
  const manufacturerOptions = useMemo(() => {
    const set = new Set<string>();
    for (const m of models) {
      const mfg = getModelManufacturer(m);
      if (mfg) set.add(mfg);
    }
    if (set.size === 0) {
      for (const mfg of manufacturersList) {
        if (mfg?.name) set.add(mfg.name.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [models, manufacturersList]);

  // 2. Categories / Classifications available for the selected Manufacturer
  const categoryOptions = useMemo(() => {
    if (!selectedManufacturer) return [];
    const set = new Set<string>();
    for (const m of models) {
      if (getModelManufacturer(m) === selectedManufacturer) {
        const cat = getModelCategory(m);
        if (cat) set.add(cat);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [models, selectedManufacturer]);

  // 3. Models filtered by selected Manufacturer + selected Category
  const filteredModels = useMemo(() => {
    if (!selectedManufacturer || !selectedCategory) return [];
    return models
      .filter(
        (m) =>
          getModelManufacturer(m) === selectedManufacturer &&
          getModelCategory(m) === selectedCategory
      )
      .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [models, selectedManufacturer, selectedCategory]);

  if (!isOpen) return null;

  const handleManufacturerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const mfg = e.target.value;
    setSelectedManufacturer(mfg);
    setSelectedCategory("");
    setValue("modelId", 0);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cat = e.target.value;
    setSelectedCategory(cat);
    setValue("modelId", 0);
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value) || 0;
    setValue("modelId", id, { shouldValidate: true });
  };

  const onSubmit = async (data: CreateMachineFormData) => {
    try {
      await createMutation.mutateAsync({
        license: data.license.trim(),
        modelId: Number(data.modelId),
        currentStatus: "AVAILABLE",
        yearManufactured: Number(data.yearManufactured),
        description: (data.description || "").trim(),
        activeLocation: location?.id ?? null,
      });
      toast.success(t.createMachine.successToast);
      reset();
      setLocation(null);
      setSelectedManufacturer("");
      setSelectedCategory("");
      onClose();
    } catch (err: any) {
      console.error("Create machine error:", err);
      const msg = extractErrorMessage(err, t.createMachine.errorToast);
      toast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {t.createMachine.title}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t.createMachine.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* License Plate */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">
                {t.createMachine.licenseLabel} <span className="text-destructive">*</span>
              </label>
              <input
                {...register("license")}
                type="text"
                autoFocus
                placeholder={t.createMachine.licensePlaceholder}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground font-mono uppercase focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.license && (
                <p className="text-[11px] text-destructive">{errors.license.message}</p>
              )}
            </div>

            {/* Step 1: Manufacturer Select */}
            <div className="space-y-1">
              <label className="font-semibold text-foreground">
                {t.createMachine.manufacturerLabel} <span className="text-destructive">*</span>
              </label>
              <select
                value={selectedManufacturer}
                onChange={handleManufacturerChange}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">{t.createMachine.manufacturerPlaceholder}</option>
                {manufacturerOptions.map((mfg) => (
                  <option key={mfg} value={mfg}>
                    {mfg}
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Classification / Category Select */}
            <div className="space-y-1">
              <label className="font-semibold text-foreground">
                {t.createMachine.classificationLabel} <span className="text-destructive">*</span>
              </label>
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                disabled={!selectedManufacturer}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">
                  {selectedManufacturer
                    ? t.createMachine.classificationPlaceholder
                    : t.createMachine.selectManufacturerFirst}
                </option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Step 3: Filtered Model Select */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">
                {t.createMachine.modelLabel} <span className="text-destructive">*</span>
              </label>
              <select
                value={selectedModelId || 0}
                onChange={handleModelChange}
                disabled={!selectedManufacturer || !selectedCategory}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value={0}>
                  {!selectedManufacturer
                    ? t.createMachine.selectManufacturerFirst
                    : !selectedCategory
                    ? t.createMachine.selectClassificationFirst
                    : t.createMachine.modelPlaceholder}
                </option>
                {filteredModels.map((model) => {
                  const subName = model.subClassificationName;
                  const label =
                    subName && subName !== selectedCategory
                      ? `${model.name} (${subName})`
                      : model.name;
                  return (
                    <option key={model.id} value={model.id}>
                      {label}
                    </option>
                  );
                })}
              </select>
              {errors.modelId && (
                <p className="text-[11px] text-destructive">{errors.modelId.message}</p>
              )}
            </div>

            {/* Year Manufactured */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">
                {t.createMachine.yearLabel}
              </label>
              <input
                {...register("yearManufactured", { valueAsNumber: true })}
                type="number"
                placeholder={String(new Date().getFullYear())}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {errors.yearManufactured && (
                <p className="text-[11px] text-destructive">
                  {errors.yearManufactured.message}
                </p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">{t.locationPicker.label}</label>
              <p className="text-[11px] text-muted-foreground">{t.locationPicker.hint}</p>
              <LocationPicker value={location} onChange={setLocation} />
            </div>

            {/* Description */}
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-foreground">
                {t.createMachine.notesLabel}
              </label>
              <textarea
                {...register("description")}
                rows={3}
                placeholder={t.createMachine.notesPlaceholder}
                className="w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border hover:bg-muted text-foreground font-semibold transition-colors"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {isSubmitting || createMutation.isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{t.createMachine.registering}</span>
                </>
              ) : (
                <span>{t.createMachine.submit}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
