import React, { useMemo, useState } from "react";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { useLocations } from "@/services/api/queries/useLocationQueries";
import { useLanguage } from "@/context/LanguageContext";
import { GeoLocation } from "@/types/location";
import { locationLabel, locationSub } from "@/utils/location";

interface LocationPickerProps {
  value: GeoLocation | null;
  onChange: (location: GeoLocation | null) => void;
}

const inputClass =
  "w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground text-xs focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary";

/** Pick one of the saved locations (public/location/list). */
export const LocationPicker: React.FC<LocationPickerProps> = ({ value, onChange }) => {
  const { t, lang } = useLanguage();
  const l10n = t.locationPicker;
  const { data: locations = [], isLoading, isError, refetch } = useLocations();
  const [search, setSearch] = useState("");

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations
      .filter((l) => l.enabled !== false)
      .filter((l) => !q || [l.name, l.formattedAddress, l.am, l.om, l.ti].some((v) => (v || "").toLowerCase().includes(q)))
      .sort((a, b) => locationLabel(a, lang).localeCompare(locationLabel(b, lang)));
  }, [locations, search, lang]);

  if (value) {
    const sub = locationSub(value, lang);
    return (
      <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-primary/40 bg-primary/5 text-xs">
        <span className="flex items-center gap-2 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="min-w-0">
            <span className="block font-semibold text-foreground truncate">{locationLabel(value, lang)}</span>
            {sub && <span className="block text-[11px] text-muted-foreground truncate">{sub}</span>}
          </span>
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="p-1 rounded-lg text-muted-foreground hover:bg-muted"
          aria-label={l10n.clear}
          title={l10n.clear}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2 text-xs w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={l10n.search} className={`${inputClass} pl-8`} />
      </div>
      <div className="max-h-44 overflow-y-auto rounded-xl border border-border divide-y divide-border/60">
        {isLoading ? (
          <p className="p-3 text-muted-foreground flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> {l10n.loading}
          </p>
        ) : isError ? (
          <p className="p-3 text-muted-foreground">
            {l10n.loadFailed}{" "}
            <button type="button" onClick={() => refetch()} className="font-bold text-primary hover:underline">
              {l10n.retry}
            </button>
          </p>
        ) : visible.length === 0 ? (
          <p className="p-3 text-muted-foreground">{locations.length ? l10n.noMatch : l10n.none}</p>
        ) : (
          visible.map((l) => {
            const sub = locationSub(l, lang);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => onChange(l)}
                className="w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-muted/40"
              >
                <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                <span className="min-w-0">
                  <span className="block font-semibold text-foreground truncate">{locationLabel(l, lang)}</span>
                  {sub && <span className="block text-[11px] text-muted-foreground truncate">{sub}</span>}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
