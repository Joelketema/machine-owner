import React, { useState } from "react";
import { ViewableImage } from "@/components/common/ImageViewer";
import {
  Cpu,
  Search,
  Filter,
  RefreshCw,
  Info,
  Layers,
  Factory,
  Boxes,
  Gauge,
  Weight,
  Fuel,
  Zap,
  FolderTree,
  X,
  ImageOff,
} from "lucide-react";
import {
  useGetMachineModels,
  useGetMachineModelTypes,
  useGetClassifications,
} from "@/services/api/queries/useCatalogQueries";
import { MachineModel } from "@/types";
import { formatTypeName } from "@/utils/formatters";
import { getModelImageUrl } from "@/utils/modelImage";

export const MachineModelsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedClassificationId, setSelectedClassificationId] = useState<string>("all");
  const [detailItem, setDetailItem] = useState<MachineModel | null>(null);

  // TanStack Queries with automatic caching
  const { data: types = [] } = useGetMachineModelTypes();
  const { data: classifications = [] } = useGetClassifications();

  const {
    data: models = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetMachineModels(selectedType, selectedClassificationId);

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setSelectedClassificationId("all");
  };

  const handleClassificationChange = (classificationId: string) => {
    setSelectedClassificationId(classificationId);
    setSelectedType("all");
  };

  const filteredModels = models.filter((item) => {
    const q = searchQuery.toLowerCase();
    const subClassName = item.subClassificationDto?.name || item.subClassificationName || "";
    const className = item.subClassificationDto?.classification?.name || item.classificationName || "";
    return (
      (item.name || "").toLowerCase().includes(q) ||
      (item.slug || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.machineType || "").toLowerCase().includes(q) ||
      (item.manufacturerName || "").toLowerCase().includes(q) ||
      subClassName.toLowerCase().includes(q) ||
      className.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/10 text-primary">
              <Cpu className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-foreground tracking-tight">
              Machine Models Catalog
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Exact machine models, OEM build specs, and classification bindings
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isLoading || isRefetching}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-border bg-card text-foreground hover:bg-muted transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search models by name, slug, manufacturer, category, or sub-classification..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Machine Type Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            <select
              value={selectedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 font-medium"
            >
              <option value="all">All Types</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  Type: {formatTypeName(t)}
                </option>
              ))}
            </select>
          </div>

          {/* Classification Filter */}
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-muted-foreground" />
            <select
              value={selectedClassificationId}
              onChange={(e) => handleClassificationChange(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 font-medium"
            >
              <option value="all">All Classifications</option>
              {classifications.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Model ID</th>
                <th className="py-3 px-4">Model & Codename</th>
                <th className="py-3 px-4">Machine Type</th>
                <th className="py-3 px-4">Manufacturer</th>
                <th className="py-3 px-4">Classification & Sub</th>
                <th className="py-3 px-4">Fuel & Power</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {isLoading ? (
                [1, 2, 3, 4, 5, 6].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-10" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-44" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-24" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-36" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-24" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-12" /></td>
                    <td className="py-4 px-4 text-right"><div className="h-4 bg-muted rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredModels.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted-foreground">
                    <Cpu className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No machine models found matching your search
                  </td>
                </tr>
              ) : (
                filteredModels.map((item) => {
                  const subClassification = item.subClassificationDto;
                  const parentClassification = subClassification?.classification;
                  const classificationName =
                    parentClassification?.name ||
                    item.classificationName ||
                    `Class #${item.classificationId || "N/A"}`;
                  const subClassificationName =
                    subClassification?.name ||
                    item.subClassificationName;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-muted/40 transition-colors group"
                    >
                      <td className="py-3.5 px-4 font-mono text-[11px] text-muted-foreground">
                        #{item.id}
                      </td>

                      <td className="py-3.5 px-4">
                        {(() => {
                          const modelImageUrl = getModelImageUrl(item.slug);
                          return (
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-xl bg-muted/40 border border-border/70 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden">
                                {modelImageUrl ? (
                                  <ViewableImage src={modelImageUrl} title={item.name || ""} subtitle={(subClassificationName || "").split("|")[0].trim()} className="w-full h-full flex items-center justify-center">
                                    <img
                                      src={modelImageUrl}
                                      alt={item.name}
                                      className="w-full h-full object-contain"
                                    />
                                  </ViewableImage>
                                ) : (
                                  <div className="flex items-center justify-center text-muted-foreground/40" title="No model image">
                                    <ImageOff className="w-4 h-4" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-foreground truncate max-w-xs">
                                  {item.name}
                                </div>
                                {item.slug && (
                                  <span className="text-[10px] text-muted-foreground font-mono block mt-0.5 truncate max-w-xs">
                                    {item.slug}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                          {formatTypeName(item.machineType || parentClassification?.type || "General")}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Factory className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                          <span className="font-semibold text-foreground">
                            {item.manufacturerName || "OEM"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="inline-flex items-center gap-1 text-foreground font-medium truncate max-w-[200px]">
                            <Layers className="w-3 h-3 text-primary flex-shrink-0" />
                            <span>{classificationName}</span>
                          </div>
                          {subClassificationName && (
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1 truncate max-w-[200px]">
                              <FolderTree className="w-2.5 h-2.5 text-muted-foreground" />
                              <span>{subClassificationName}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-muted-foreground">
                        {item.fuelType || item.fuelConsumptionHourly ? (
                          <div className="space-y-0.5 text-[11px]">
                            <div className="flex items-center gap-1 text-foreground">
                              <Fuel className="w-3 h-3 text-amber-500" />
                              <span>{item.fuelType || "DIESEL"}</span>
                            </div>
                            {item.fuelConsumptionHourly ? (
                              <div className="text-[10px] text-muted-foreground">
                                {item.fuelConsumptionHourly} L/hr
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          <span>—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Boxes className="w-3.5 h-3.5 text-muted-foreground" />
                          {item.availableQty ?? 0}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setDetailItem(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Info className="w-3.5 h-3.5" />
                          Specs
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                  {formatTypeName(
                    detailItem.machineType ||
                    detailItem.subClassificationDto?.classification?.type ||
                    "General"
                  )}
                </span>
                <h2 className="text-xl font-black text-foreground mt-1">
                  {detailItem.name}
                </h2>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-muted-foreground">
                  <span>ID: #{detailItem.id}</span>
                  {detailItem.slug && <span>• {detailItem.slug}</span>}
                </div>
              </div>
              <button
                onClick={() => setDetailItem(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const detailImageUrl = getModelImageUrl(detailItem.slug);
              return detailImageUrl ? (
                <div className="w-full h-52 rounded-2xl bg-muted/30 border border-border/80 flex items-center justify-center p-4 overflow-hidden group">
                  <ViewableImage src={detailImageUrl} title={detailItem.name || ""} subtitle={(detailItem.subClassificationDto?.name || "").split("|")[0].trim()} className="w-full h-full flex items-center justify-center">
                    <img
                      src={detailImageUrl}
                      alt={detailItem.name}
                      className="max-h-full max-w-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                    />
                  </ViewableImage>
                </div>
              ) : (
                <div className="w-full h-36 rounded-2xl bg-muted/20 border border-dashed border-border flex flex-col items-center justify-center gap-2 p-4 text-muted-foreground">
                  <div className="w-10 h-10 rounded-xl bg-muted/50 border border-border flex items-center justify-center text-muted-foreground/60">
                    <ImageOff className="w-5 h-5 stroke-[1.75]" />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-foreground">No Model Image Available</p>
                    <p className="text-[11px] text-muted-foreground">OEM photography has not been uploaded for this model</p>
                  </div>
                </div>
              );
            })()}

            <p className="text-xs text-muted-foreground leading-relaxed">
              {detailItem.description || "Heavy-duty machinery model with certified manufacturing specifications."}
            </p>

            {/* Powertrain & Fuel Specifications */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3 text-xs">
              <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Fuel className="w-3.5 h-3.5 text-amber-500" />
                Powertrain & Fuel Specifications
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Fuel Type</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.fuelType || "Standard Diesel"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Hourly Consumption</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.fuelConsumptionHourly ? `${detailItem.fuelConsumptionHourly} L/hr` : "0.0 L/hr"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Engine Output</span>
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    {detailItem.horsePower ? `${detailItem.horsePower} HP` : "Standard"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Max Speed</span>
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <Gauge className="w-3 h-3 text-blue-500" />
                    {detailItem.speedInKmh ? `${detailItem.speedInKmh} km/h` : "Standard"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Flow / Volume Output</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.meterCubePerHour ? `${detailItem.meterCubePerHour} m³/h` : "Standard"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Tyre / Track System</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.tyreType || "Crawler Track / Standard"}
                  </span>
                </div>
              </div>
            </div>

            {/* Dimensions & Payload */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3 text-xs">
              <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Weight className="w-3.5 h-3.5 text-emerald-500" />
                Chassis, Payload & Dimensions
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Operating Weight</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.weight ? `${detailItem.weight} t` : "Standard"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Payload (Metric Ton)</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.volumeInMetricTone ? `${detailItem.volumeInMetricTone} t` : "Standard"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Cubic Capacity</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.volumeCapacityInCubicMeter ? `${detailItem.volumeCapacityInCubicMeter} m³` : "N/A"}
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-3">
                  <span className="text-muted-foreground block text-[10px]">Dimensions (L × W × H)</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.lengthInMeter || detailItem.widthInMeter || detailItem.heightInMeter
                      ? `${detailItem.lengthInMeter || 0}m × ${detailItem.widthInMeter || 0}m × ${detailItem.heightInMeter || 0}m`
                      : "Standard OEM Frame"}
                  </span>
                </div>
              </div>
            </div>

            {/* Classification & Hierarchy Binding */}
            <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3 text-xs">
              <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-primary" />
                Taxonomy & Hierarchy Binding
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Manufacturer (OEM)</span>
                  <span className="font-bold text-foreground">
                    {detailItem.manufacturerName || "OEM Manufacturer"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Sub-Classification</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.subClassificationDto?.name || detailItem.subClassificationName || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Parent Classification</span>
                  <span className="font-semibold text-foreground">
                    {detailItem.subClassificationDto?.classification?.name || detailItem.classificationName || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[10px]">Stock Availability</span>
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <Boxes className="w-3 h-3 text-primary" />
                    {detailItem.availableQty ?? 0} units
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setDetailItem(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
