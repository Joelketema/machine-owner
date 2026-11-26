import React, { useState } from "react";
import { ViewableImage } from "@/components/common/ImageViewer";
import { classificationImageUrl, subClassificationImageUrl } from "@/utils/machineImage";
import {
  FolderTree,
  Search,
  Filter,
  RefreshCw,
  Info,
  Layers,
  Boxes,
  Gauge,
  Weight,
  Fuel,
  X,
} from "lucide-react";
import {
  useGetSubClassifications,
  useGetClassifications,
  useGetSubClassificationDetail,
} from "@/services/api/queries/useCatalogQueries";
import { formatTypeName } from "@/utils/formatters";

export const SubClassificationsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedParentId, setSelectedParentId] = useState<string>("all");
  const [selectedDetailId, setSelectedDetailId] = useState<string | number | null>(null);

  // TanStack Queries with caching
  const {
    data: subClassifications = [],
    isLoading: isLoadingSubs,
    refetch,
    isRefetching,
  } = useGetSubClassifications();

  const { data: classifications = [] } = useGetClassifications();

  const {
    data: detailItem,
    isLoading: isLoadingDetail,
  } = useGetSubClassificationDetail(selectedDetailId);

  const filteredItems = subClassifications.filter((item) => {
    const parentName = item.classification?.name || item.classificationName || "";
    const parentType = item.classification?.type || "";
    const matchesSearch =
      (item.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parentType.toLowerCase().includes(searchQuery.toLowerCase());
    const parentId = item.classification?.id || item.classificationId;
    const matchesParent =
      selectedParentId === "all" ||
      String(parentId) === String(selectedParentId);
    return matchesSearch && matchesParent;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/10 text-primary">
              <FolderTree className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-foreground tracking-tight">
              Machine Sub-Classifications
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Granular machine subtypes, boom configs, tonnage brackets, and application tiers
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isLoadingSubs || isRefetching}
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
            placeholder="Search sub-classifications by name, parent category, or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={selectedParentId}
            onChange={(e) => setSelectedParentId(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 font-medium"
          >
            <option value="all">All Parent Classifications</option>
            {classifications.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.name} ({formatTypeName(parent.type)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table of Sub-Classifications */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Sub ID</th>
                <th className="py-3 px-4">Sub-Classification</th>
                <th className="py-3 px-4">Parent Classification</th>
                <th className="py-3 px-4">Category Type</th>
                <th className="py-3 px-4">Available Units</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {isLoadingSubs ? (
                [1, 2, 3, 4, 5, 6].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-10" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-40" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-32" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-16" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-40" /></td>
                    <td className="py-4 px-4 text-right"><div className="h-4 bg-muted rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <FolderTree className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No sub-classifications found matching your criteria
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const parentClassification = item.classification;
                  const parentName =
                    parentClassification?.name ||
                    item.classificationName ||
                    `Classification #${item.classificationId || "N/A"}`;
                  const parentType = parentClassification?.type;
                  const availableUnits = parentClassification?.availableQty;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-muted/40 transition-colors group"
                    >
                      <td className="py-3.5 px-4 font-mono text-[11px] text-muted-foreground">
                        #{item.id}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-foreground">
                        <div className="flex items-center gap-2">
                          {(() => {
                            const img = subClassificationImageUrl(item) || classificationImageUrl(item.classification);
                            return img ? (
                              <ViewableImage
                                src={img}
                                title={(item.name || "").split("|")[0].trim()}
                                subtitle={(parentType && formatTypeName(parentType)) || parentName}
                                className="w-10 h-10 rounded-lg bg-white border border-border flex items-center justify-center p-0.5 overflow-hidden flex-shrink-0"
                              >
                                <img src={img} alt="" loading="lazy" className="max-w-full max-h-full object-contain" />
                              </ViewableImage>
                            ) : (
                              <FolderTree className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            );
                          })()}
                          <span>{item.name}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-muted text-foreground">
                          <Layers className="w-3 h-3 text-primary" />
                          <span className="truncate max-w-[200px]">{parentName}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {parentType ? (
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                            {formatTypeName(parentType)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {availableUnits !== undefined ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                            <Boxes className="w-3.5 h-3.5 text-muted-foreground" />
                            {availableUnits} units
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-muted-foreground max-w-xs truncate">
                        {item.description || parentClassification?.description || "—"}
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedDetailId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {isLoadingDetail ? (
              <div className="py-12 text-center text-muted-foreground">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                <p className="text-xs">Loading sub-classification specifications...</p>
              </div>
            ) : detailItem ? (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    {detailItem.classification?.type && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                        {formatTypeName(detailItem.classification.type)}
                      </span>
                    )}
                    <h2 className="text-xl font-black text-foreground mt-1">
                      {detailItem.name}
                    </h2>
                    <span className="text-[11px] font-mono text-muted-foreground block mt-0.5">
                      Sub-Classification ID: #{detailItem.id}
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
                  {detailItem.description ||
                    detailItem.classification?.description ||
                    "Standardized machinery sub-classification branch with verified engineering metrics."}
                </p>

                {/* Parent Classification Hierarchy Details */}
                <div className="p-4 rounded-xl bg-muted/50 border border-border/80 space-y-3">
                  <div className="flex items-center justify-between border-b border-border/60 pb-2">
                    <span className="text-xs font-bold text-foreground">
                      Parent Classification Binding
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      Class ID: #{detailItem.classification?.id || detailItem.classificationId || "N/A"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Classification Name</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.classification?.name || detailItem.classificationName || "—"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">Category Type</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.classification?.type ? formatTypeName(detailItem.classification.type) : "Standard"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">ISO Standard</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.classification?.isoName || "Standard"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">Available Units</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Boxes className="w-3 h-3 text-primary" />
                        {detailItem.classification?.availableQty ?? 0} units
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">Fuel & Specs</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Fuel className="w-3 h-3 text-amber-500" />
                        {detailItem.classification?.fuelType || "Standard Diesel"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">Fuel Consumption</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-blue-500" />
                        {detailItem.classification?.fuelConsumptionHourly ?? 0} L/hr
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">Max Speed</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.classification?.speedInKmh ? `${detailItem.classification.speedInKmh} km/h` : "—"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">Operating Weight</span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Weight className="w-3 h-3 text-emerald-500" />
                        {detailItem.classification?.weight ? `${detailItem.classification.weight} t` : "—"}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px]">Dimensions (L × H)</span>
                      <span className="font-semibold text-foreground">
                        {detailItem.classification?.lengthInMeter || detailItem.classification?.heightInMeter
                          ? `${detailItem.classification.lengthInMeter || 0}m × ${detailItem.classification.heightInMeter || 0}m`
                          : "—"}
                      </span>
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
                <p className="text-xs">Detail specifications could not be loaded.</p>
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
