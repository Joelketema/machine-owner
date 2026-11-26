import React, { useState } from "react";
import { ViewableImage } from "@/components/common/ImageViewer";
import { classificationImageUrl } from "@/utils/machineImage";
import {
  Layers,
  Search,
  Filter,
  RefreshCw,
  Info,
  Fuel,
  Gauge,
  Weight,
  Boxes,
  X,
} from "lucide-react";
import {
  useGetClassifications,
  useGetClassificationDetail,
} from "@/services/api/queries/useCatalogQueries";
import { formatTypeName } from "@/utils/formatters";

export const ClassificationsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>("" );
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDetailId, setSelectedDetailId] = useState<string | number | null>(null);

  // TanStack Queries with automatic caching
  const {
    data: classifications = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetClassifications();

  const {
    data: detailItem,
    isLoading: isLoadingDetail,
  } = useGetClassificationDetail(selectedDetailId);

  const types = Array.from(
    new Set(classifications.map((c) => c.type).filter(Boolean))
  );

  const filteredClassifications = classifications.filter((item) => {
    const matchesSearch =
      (item.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.type || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.isoName || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "all" || item.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/10 text-primary">
              <Layers className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-foreground tracking-tight">
              Machine Classifications
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Categorization taxonomy, equipment capabilities, and payload metrics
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
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search classifications by name, description, ISO name, or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 font-medium"
          >
            <option value="all">All Types</option>
            {types.map((type) => (
              <option key={type} value={type}>
                {formatTypeName(type)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Classification & ISO</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Available Units</th>
                <th className="py-3 px-4">Fuel & Output</th>
                <th className="py-3 px-4">Weight / Payload</th>
                <th className="py-3 px-4">Dimensions</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {isLoading ? (
                [1, 2, 3, 4, 5, 6].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-8" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-44" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-16" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-24" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-24" /></td>
                    <td className="py-4 px-4 text-right"><div className="h-4 bg-muted rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredClassifications.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted-foreground">
                    <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No classifications found matching your search
                  </td>
                </tr>
              ) : (
                filteredClassifications.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-muted/40 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono text-[11px] text-muted-foreground">
                      #{item.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                      {(() => {
                        const img = classificationImageUrl(item);
                        return img ? (
                          <ViewableImage
                            src={img}
                            title={formatTypeName(item.type) || item.name || ""}
                            subtitle={item.isoName || undefined}
                            className="w-10 h-10 rounded-lg bg-white border border-border flex items-center justify-center p-0.5 overflow-hidden flex-shrink-0"
                          >
                            <img src={img} alt="" loading="lazy" className="max-w-full max-h-full object-contain" />
                          </ViewableImage>
                        ) : null;
                      })()}
                      <div>
                        <div className="font-bold text-foreground">
                          {item.name}
                        </div>
                        {item.isoName && item.isoName !== item.name && (
                          <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                            ISO: {item.isoName}
                          </div>
                        )}
                      </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                        {formatTypeName(item.type) || "General"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                        <Boxes className="w-3.5 h-3.5 text-muted-foreground" />
                        {item.availableQty !== undefined ? `${item.availableQty} units` : "—"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-muted-foreground">
                      {item.fuelConsumptionHourly ? (
                        <div className="flex items-center gap-1">
                          <Gauge className="w-3 h-3 text-blue-500" />
                          <span>{item.fuelConsumptionHourly} L/hr</span>
                        </div>
                      ) : item.meterCubePerHour ? (
                        <div className="flex items-center gap-1">
                          <Gauge className="w-3 h-3 text-blue-500" />
                          <span>{item.meterCubePerHour} m³/h</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-[11px]">
                          <Fuel className="w-3 h-3 text-amber-500" />
                          <span>{item.fuelType || "Standard"}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-muted-foreground">
                      {item.weight ? (
                        <span className="flex items-center gap-1">
                          <Weight className="w-3 h-3 text-emerald-500" />
                          {item.weight} t
                        </span>
                      ) : item.volumeInMetricTone ? (
                        <span className="flex items-center gap-1">
                          <Weight className="w-3 h-3 text-emerald-500" />
                          {item.volumeInMetricTone} t vol
                        </span>
                      ) : (
                        <span>—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-muted-foreground">
                      {item.lengthInMeter || item.heightInMeter ? (
                        <span>
                          {item.lengthInMeter || 0}m × {item.heightInMeter || 0}m
                        </span>
                      ) : (
                        <span>—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedDetailId(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                      >
                        <Info className="w-3.5 h-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {/* Detail Modal */}
      {selectedDetailId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {isLoadingDetail ? (
              <div className="py-12 text-center text-muted-foreground">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                <p className="text-xs">Loading classification specifications...</p>
              </div>
            ) : detailItem ? (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                      {formatTypeName(detailItem.type)}
                    </span>
                    <h2 className="text-xl font-black text-foreground mt-1">
                      {detailItem.name}
                    </h2>
                    <span className="text-[11px] font-mono text-muted-foreground block mt-0.5">
                      System ID: #{detailItem.id}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedDetailId(null)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {detailItem.description || "Heavy-duty machinery classification specification."}
                </p>

                <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3">
                  <h4 className="text-xs font-bold text-foreground">
                    Technical Specifications
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[10px]">ISO Standard</span>
                      <span className="font-semibold text-foreground">{detailItem.isoName || "Standard"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Equipment Type</span>
                      <span className="font-semibold text-foreground">{formatTypeName(detailItem.type)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Available Units</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Boxes className="w-3 h-3 text-primary" />
                        {detailItem.availableQty !== undefined ? `${detailItem.availableQty} units` : "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Fuel Type</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Fuel className="w-3 h-3 text-amber-500" />
                        {detailItem.fuelType || "Standard Diesel"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Consumption</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-blue-500" />
                        {detailItem.fuelConsumptionHourly ? `${detailItem.fuelConsumptionHourly} L/hr` : "0.0 L/hr"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Max Speed</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.speedInKmh ? `${detailItem.speedInKmh} km/h` : "Standard"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Operating Weight</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Weight className="w-3 h-3 text-emerald-500" />
                        {detailItem.weight ? `${detailItem.weight} t` : "Standard"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Volume Metric Tone</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.volumeInMetricTone ? `${detailItem.volumeInMetricTone} t` : "Standard"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Cubic M / Hour</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.meterCubePerHour ? `${detailItem.meterCubePerHour} m³/h` : "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Dimensions (L × H)</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.lengthInMeter || detailItem.heightInMeter
                          ? `${detailItem.lengthInMeter || 0}m × ${detailItem.heightInMeter || 0}m`
                          : "Standard"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Cubic Capacity</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.volumeCapacityInCubicMeter ? `${detailItem.volumeCapacityInCubicMeter} m³` : "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">System ID</span>
                      <span className="font-mono text-foreground font-semibold">#{detailItem.id}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setSelectedDetailId(null)}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <div className="py-6 text-center text-muted-foreground">
                <p className="text-xs">Classification details could not be loaded.</p>
                <button
                  onClick={() => setSelectedDetailId(null)}
                  className="mt-3 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-muted text-foreground hover:bg-muted/80"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
