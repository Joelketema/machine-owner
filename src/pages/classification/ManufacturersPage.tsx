import React, { useState } from "react";
import {
  Factory,
  Search,
  RefreshCw,
  Globe,
  ExternalLink,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { useGetManufacturers } from "@/services/api/queries/useCatalogQueries";

export const ManufacturersPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");

  // TanStack Query with automatic caching
  const {
    data: manufacturers = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetManufacturers();

  const filtered = manufacturers.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      (m.name || "").toLowerCase().includes(q) ||
      (m.country || "").toLowerCase().includes(q) ||
      (m.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/10 text-primary">
              <Factory className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-foreground tracking-tight">
              Machinery Manufacturers
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Certified global OEM machinery builders, equipment brands, and partner registries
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

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search manufacturers by name, country, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">OEM ID</th>
                <th className="py-3 px-4">Manufacturer Name</th>
                <th className="py-3 px-4">Country / Origin</th>
                <th className="py-3 px-4">Brand Profile</th>
                <th className="py-3 px-4">Registry Status</th>
                <th className="py-3 px-4 text-right">Official Site</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {isLoading ? (
                [1, 2, 3, 4, 5, 6].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-10" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-36" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-24" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-60" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-muted rounded w-20" /></td>
                    <td className="py-4 px-4 text-right"><div className="h-4 bg-muted rounded w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Factory className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No manufacturers found
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-muted/40 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono text-[11px] text-muted-foreground">
                      #{item.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                          {item.logo_url ? (
                            <img
                              src={item.logo_url}
                              alt={item.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <Factory className="w-3.5 h-3.5 text-muted-foreground" />
                          )}
                        </div>
                        <span className="font-bold text-foreground">{item.name}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-muted text-foreground">
                        <MapPin className="w-3 h-3 text-primary" />
                        {item.country || "Global"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-muted-foreground max-w-sm truncate">
                      {item.description || "Authorized OEM machinery manufacturer for construction & earthmoving."}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Certified OEM
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {item.website ? (
                        <a
                          href={item.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          Visit
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-[11px]">Direct OEM</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
