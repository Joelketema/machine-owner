import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, ChevronDown, Check } from "lucide-react";

export interface SearchableOption {
  value: string;
  label: string;
  // Second line under the label (e.g. the sub-category of a model).
  sub?: string;
  // Extra text the search also looks at (e.g. slug or description).
  keywords?: string;
}

interface SearchableSelectProps {
  value: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  noMatchText: string;
  disabled?: boolean;
  id?: string;
}

const inputClass =
  "w-full px-3 py-2 rounded-xl border border-border bg-muted/40 text-foreground text-xs focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary";

/**
 * A select with a search box: click to open, type to filter (case-insensitive, partial match),
 * Enter or click to pick. The search text is cleared when it closes or a choice is made.
 */
export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  value,
  options,
  onChange,
  placeholder,
  searchPlaceholder,
  noMatchText,
  disabled,
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    setSearch("");
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Closing when the field gets disabled (e.g. an earlier step was cleared).
  useEffect(() => {
    if (disabled && open) close();
  }, [disabled, open]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => [o.label, o.sub, o.keywords].some((v) => (v || "").toLowerCase().includes(q)));
  }, [options, search]);

  useEffect(() => setActive(0), [search, open]);

  // Keep the highlighted row in view while using the arrow keys.
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const pick = (o: SearchableOption) => {
    onChange(o.value);
    close();
  };

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={rootRef} className="relative w-full text-xs">
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => (open ? close() : setOpen(true))}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl border bg-muted/40 text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          open ? "border-primary ring-1 ring-primary bg-card" : "border-border"
        }`}
      >
        <span className={`flex-1 min-w-0 truncate ${selected ? "text-foreground" : "text-muted-foreground"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-1.5 space-y-2 p-2 rounded-xl border border-border bg-card shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((i) => Math.min(i + 1, visible.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((i) => Math.max(i - 1, 0));
                } else if (e.key === "Enter") {
                  // Enter picks the highlighted match instead of submitting the form.
                  e.preventDefault();
                  if (visible[active]) pick(visible[active]);
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  close();
                }
              }}
              placeholder={searchPlaceholder}
              className={`${inputClass} pl-8`}
              role="combobox"
              aria-expanded
              aria-autocomplete="list"
            />
          </div>
          <div ref={listRef} role="listbox" className="max-h-52 overflow-y-auto rounded-lg">
            {visible.length === 0 ? (
              <p className="p-3 text-muted-foreground">{noMatchText}</p>
            ) : (
              visible.map((o, i) => {
                const isSelected = o.value === value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-index={i}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(o)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left ${
                      i === active ? "bg-muted/60" : ""
                    } ${isSelected ? "text-primary" : "text-foreground"}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold truncate">{o.label}</span>
                      {o.sub && <span className="block text-[11px] text-muted-foreground truncate">{o.sub}</span>}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
