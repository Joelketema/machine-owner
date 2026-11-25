import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  CatalogClassification,
  CatalogModel,
  CatalogSubClassification,
  publicChatService,
} from "@/services/publicChat/publicChatService";
import { rentalRequestService } from "@/services/rentalRequest/rentalRequestService";

/** What the owner picked. A model fills its type and category; a type fills its category. */
export interface CatalogPick {
  classificationId?: number;
  classificationName?: string;
  subClassificationId?: number;
  subClassificationName?: string;
  modelId?: number;
  modelName?: string;
}

interface Suggestion {
  key: string;
  kind: "category" | "sub" | "model";
  label: string;
  hint: string;
  pick: CatalogPick;
  hay: string;
}

const titleCase = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
const classLabel = (c?: CatalogClassification | null) => (c ? c.isoName || titleCase(c.name || "") || `#${c.id}` : "");
const subLabel = (s?: CatalogSubClassification | null) => (s ? (s.name || "").split("|")[0].trim() || `#${s.id}` : "");
/** "CATERPILLAR 120 - Motor Grader" -> "CATERPILLAR 120" */
const modelLabel = (m?: CatalogModel | null) => (m ? (m.description || "").split(" - ")[0].trim() || m.name || `#${m.id}` : "");

const pickFromSub = (s?: CatalogSubClassification | null): CatalogPick => ({
  ...(s?.classification ? { classificationId: s.classification.id, classificationName: classLabel(s.classification) } : {}),
  ...(s ? { subClassificationId: s.id, subClassificationName: subLabel(s) } : {}),
});

/**
 * Type-ahead over sub-categories, models and categories. Picking a model fills its sub-category and category;
 * picking a sub-category fills its category.
 */
export const CatalogFilter: React.FC<{ value: CatalogPick; onChange: (v: CatalogPick) => void }> = ({ value, onChange }) => {
  const { t } = useLanguage();
  const tx = t.rentalBoard;
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const opts = { staleTime: 30 * 60 * 1000, refetchOnWindowFocus: false } as const;
  // Same keys as the live chat picker, so the catalog is fetched once.
  const cats = useQuery({ queryKey: ["publicChat", "catalog", "classifications"], queryFn: publicChatService.classifications, ...opts });
  // Sub-categories from the owner API (machine/list/sub-classification).
  const subs = useQuery({ queryKey: ["rentalBoard", "catalog", "subs"], queryFn: rentalRequestService.subClassifications, ...opts });
  const models = useQuery({ queryKey: ["publicChat", "catalog", "models"], queryFn: publicChatService.models, ...opts });
  const loading = cats.isLoading || subs.isLoading || models.isLoading;

  const all = useMemo<Suggestion[]>(() => {
    const list: Suggestion[] = [];
    for (const c of cats.data || [])
      list.push({
        key: `c${c.id}`,
        kind: "category",
        label: classLabel(c),
        hint: tx.kindCategory,
        pick: { classificationId: c.id, classificationName: classLabel(c) },
        hay: `${c.name} ${c.isoName}`.toLowerCase(),
      });
    for (const s of subs.data || [])
      list.push({
        key: `s${s.id}`,
        kind: "sub",
        label: subLabel(s),
        hint: [tx.kindSub, classLabel(s.classification)].filter(Boolean).join(" · "),
        pick: pickFromSub(s),
        hay: `${s.name} ${s.classification?.name} ${s.classification?.isoName}`.toLowerCase(),
      });
    for (const m of models.data || [])
      list.push({
        key: `m${m.id}`,
        kind: "model",
        label: modelLabel(m),
        hint: [tx.kindModel, subLabel(m.subClassificationDto)].filter(Boolean).join(" · "),
        pick: { ...pickFromSub(m.subClassificationDto), modelId: m.id, modelName: modelLabel(m) },
        hay: `${m.name} ${m.description} ${m.slug} ${m.subClassificationDto?.name}`.toLowerCase(),
      });
    return list;
  }, [cats.data, subs.data, models.data, tx]);

  const matches = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hits = all.filter((s) => words.every((w) => s.hay.includes(w)));
    const starts = (s: Suggestion) => (s.label.toLowerCase().startsWith(words[0]) ? 0 : 1);
    // Sub-categories first, then models, then categories.
    const order = { sub: 0, model: 1, category: 2 };
    return hits.sort((a, b) => starts(a) - starts(b) || order[a.kind] - order[b.kind]).slice(0, 10);
  }, [all, query]);

  useEffect(() => setActive(0), [query]);

  const choose = (s: Suggestion) => {
    onChange(s.pick);
    setQuery("");
    setFocused(false);
  };

  const chips = [
    value.classificationName && { kind: tx.kindCategory, label: value.classificationName },
    value.subClassificationName && { kind: tx.kindSub, label: value.subClassificationName },
    value.modelName && { kind: tx.kindModel, label: value.modelName },
  ].filter(Boolean) as { kind: string; label: string }[];

  if (chips.length)
    return (
      <div className="flex flex-wrap items-center gap-1.5 min-h-[34px] px-2 py-1 rounded-lg border border-primary/40 bg-primary/5">
        {chips.map((c) => (
          <span key={c.kind} className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-semibold">
            <span className="opacity-70">{c.kind}:</span> {c.label}
          </span>
        ))}
        <button
          type="button"
          onClick={() => onChange({})}
          className="ml-auto p-1 rounded-md text-muted-foreground hover:bg-muted"
          aria-label={tx.clearFilters}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );

  const showList = focused && query.trim().length > 0;
  return (
    <div className="relative">
      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => window.setTimeout(() => setFocused(false), 150)}
        onKeyDown={(e) => {
          if (!showList || !matches.length) return;
          if (e.key === "ArrowDown") (e.preventDefault(), setActive((i) => (i + 1) % matches.length));
          else if (e.key === "ArrowUp") (e.preventDefault(), setActive((i) => (i - 1 + matches.length) % matches.length));
          else if (e.key === "Enter") (e.preventDefault(), choose(matches[active]));
          else if (e.key === "Escape") setFocused(false);
        }}
        placeholder={tx.catalogSearch}
        aria-label={tx.filterMachine}
        className="w-full pl-8 pr-2 py-2 rounded-lg border border-border bg-muted/30 text-xs text-foreground placeholder:text-muted-foreground focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
      />
      {showList && (
        <ul className="absolute z-20 top-full mt-1 left-0 right-0 max-h-64 overflow-y-auto rounded-lg border border-border bg-card shadow-lg py-1">
          {loading && !all.length ? (
            <li className="px-3 py-2 text-[11px] text-muted-foreground flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" /> {tx.searchLoading}
            </li>
          ) : matches.length === 0 ? (
            <li className="px-3 py-2 text-[11px] text-muted-foreground">{tx.noMatch}</li>
          ) : (
            matches.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(s)}
                  onMouseEnter={() => setActive(i)}
                  className={`w-full text-left px-3 py-1.5 ${i === active ? "bg-primary/10" : ""}`}
                >
                  <span className="block text-xs font-semibold text-foreground truncate">{s.label}</span>
                  <span className="block text-[10px] text-muted-foreground truncate">{s.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};
