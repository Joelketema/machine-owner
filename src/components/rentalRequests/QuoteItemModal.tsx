import React, { useEffect, useMemo, useState } from "react";
import { ViewableImage } from "@/components/common/ImageViewer";
import { toast } from "sonner";
import { Check, ImageOff, Loader2, Truck, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useGetMachineList } from "@/services/api/queries/useMachineQueries";
import { useCreateItemQuotation } from "@/services/api/queries/useQuotationQueries";
import { QuotePriceForm } from "@/components/quotations/QuotePriceForm";
import { NoMachinesNotice } from "@/components/quotations/NoMachinesNotice";
import { Machine } from "@/types/machine";
import { RentalRequestItem } from "@/types/quotation";
import { RentalRequest } from "@/types/rentalRequest";
import { requestItemImageUrl } from "@/utils/machineImage";
import { billingLabel, enumLabel, itemDates, itemDuration, itemTitle, serverMessage } from "@/utils/quotation";

type Level = "model" | "sub" | "category" | "all";

const num = (v: unknown) => (v == null || v === "" ? null : Number(v));

/** The ids the request item asks for, from the most to the least specific. */
const wanted = (item: RentalRequestItem) => {
  const sub = item.subClassification || item.machineModel?.subClassificationDto;
  return {
    model: num(item.machineModel?.id),
    sub: num(sub?.id),
    category: num(sub?.classification?.id ?? item.machineModel?.subClassificationDto?.classification?.id),
  };
};

const machineIds = (m: Machine) => {
  const sub = m.machineModel?.subClassificationDto;
  return { model: num(m.machineModel?.id), sub: num(sub?.id ?? m.machineModel?.subClassificationId), category: num(sub?.classification?.id ?? m.machineModel?.classificationId) };
};

const matches = (m: Machine, level: Level, w: ReturnType<typeof wanted>) => {
  if (level === "all") return true;
  const id = machineIds(m)[level];
  return id != null && id === w[level];
};

const isAvailable = (m: Machine) => (m.currentStatus || "").toUpperCase() === "AVAILABLE";

const machineName = (m: Machine) =>
  [m.license, m.machineModel?.name?.split("|")[0]?.trim()].filter(Boolean).join(" · ") || `#${m.id}`;

export const QuoteItemModal: React.FC<{ request: RentalRequest; item: RentalRequestItem; onClose: () => void }> = ({
  request,
  item,
  onClose,
}) => {
  const { t, translateStatus } = useLanguage();
  const tx = t.rentalBoard;
  const q = t.quotations;
  const { data: machines = [], isLoading, isError } = useGetMachineList();
  // Machine list loaded and empty: the owner has nothing to bid with yet.
  const noMachines = !isLoading && !isError && machines.length === 0;
  const create = useCreateItemQuotation();
  const statusText = (v?: string | null) => {
    const label = translateStatus(v);
    return !v || label !== v ? label : enumLabel(v);
  };
  const w = useMemo(() => wanted(item), [item]);

  const levels = useMemo(
    () =>
      [
        w.model != null && { key: "model" as Level, label: tx.matchModel },
        w.sub != null && { key: "sub" as Level, label: tx.matchSub },
        w.category != null && { key: "category" as Level, label: tx.matchCategory },
        { key: "all" as Level, label: tx.allMine },
      ].filter(Boolean) as { key: Level; label: string }[],
    [w, tx]
  );

  const [level, setLevel] = useState<Level>(levels[0].key);
  const [availableOnly, setAvailableOnly] = useState(true);
  const [machineId, setMachineId] = useState<number | null>(null);

  // Start at the most specific match that has at least one of the owner's machines.
  useEffect(() => {
    if (isLoading) return;
    const first = levels.find((l) => machines.some((m) => matches(m, l.key, w)));
    if (first) setLevel(first.key);
  }, [isLoading, machines, levels, w]);

  const counts = useMemo(
    () => Object.fromEntries(levels.map((l) => [l.key, machines.filter((m) => matches(m, l.key, w) && (!availableOnly || isAvailable(m))).length])),
    [levels, machines, w, availableOnly]
  );

  const shown = useMemo(
    () =>
      machines
        .filter((m) => matches(m, level, w) && (!availableOnly || isAvailable(m)))
        .sort((a, b) => Number(isAvailable(b)) - Number(isAvailable(a))),
    [machines, level, w, availableOnly]
  );

  useEffect(() => {
    if (machineId != null && !shown.some((m) => Number(m.id) === machineId)) setMachineId(null);
  }, [shown, machineId]);
  useEffect(() => {
    if (machineId == null && shown.length === 1) setMachineId(Number(shown[0].id));
  }, [shown, machineId]);

  const submit = async (price: number, remarks?: string) => {
    if (machineId == null) {
      toast.error(tx.machineRequired);
      return;
    }
    try {
      await create.mutateAsync({ quotationPrice: price, requestItemId: item.id, machineId, ...(remarks ? { remarks } : {}) });
      toast.success(q.sent);
      onClose();
    } catch (err) {
      toast.error(serverMessage(err, q.sendFailed));
    }
  };

  const img = requestItemImageUrl(item);
  const facts = [
    item.quantity ? tx.qty.replace("{n}", String(item.quantity)) : "",
    itemDuration(item) !== "—" ? itemDuration(item) : "",
    itemDates(item) !== "—" ? itemDates(item) : "",
    item.billingUnit ? billingLabel(q.billingUnits, item.billingUnit) : "",
    item.shiftType ? enumLabel(item.shiftType) : "",
  ].filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-card border border-border shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 p-5 border-b border-border">
          <ViewableImage
            src={img}
            title={itemTitle(item)}
            className="w-14 h-14 rounded-xl bg-muted/40 border border-border flex items-center justify-center overflow-hidden shrink-0"
          >
            {img ? <img src={img} alt="" className="max-w-full max-h-full object-contain" /> : <Truck className="w-5 h-5 text-muted-foreground" />}
          </ViewableImage>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {tx.modalTitle} · {tx.requestFor.replace("{id}", String(request.id))}
            </p>
            <h3 className="text-base font-bold text-foreground truncate">{itemTitle(item)}</h3>
            <p className="text-[11px] text-muted-foreground">{facts.join(" · ")}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground" aria-label={t.common.close}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {item.remarks && (
            <div className="p-3 rounded-xl bg-muted/30 border border-border">
              <p className="text-[11px] font-medium text-muted-foreground">{q.remarks}</p>
              <p className="text-xs text-foreground whitespace-pre-line">{item.remarks}</p>
            </div>
          )}

          {noMachines ? (
            <NoMachinesNotice onClose={onClose} />
          ) : (
            <>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">{tx.chooseMachine} *</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {levels.map((l) => (
                    <button
                      key={l.key}
                      type="button"
                      onClick={() => setLevel(l.key)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                        level === l.key ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border hover:bg-muted"
                      }`}
                    >
                      {l.label} <span className="opacity-70">({counts[l.key] ?? 0})</span>
                    </button>
                  ))}
                  <label className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground cursor-pointer">
                    <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} className="accent-primary" />
                    {tx.availableOnly}
                  </label>
                </div>

                {isLoading ? (
                  <div className="py-6 flex justify-center">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                ) : shown.length === 0 ? (
                  <p className="p-3 rounded-lg border border-dashed border-border text-[11px] text-muted-foreground text-center">{tx.noMachines}</p>
                ) : (
                  <ul className="max-h-56 overflow-y-auto space-y-1.5 pr-0.5">
                    {shown.map((m) => {
                      const id = Number(m.id);
                      const selected = id === machineId;
                      const mImg = requestItemImageUrl({ machineModel: m.machineModel as any });
                      return (
                        <li key={m.id}>
                          <button
                            type="button"
                            onClick={() => setMachineId(id)}
                            className={`w-full flex items-center gap-2.5 p-2 rounded-lg border text-left transition-colors ${
                              selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:bg-muted/50"
                            }`}
                          >
                            <span className="w-9 h-9 rounded-md bg-muted/40 flex items-center justify-center overflow-hidden shrink-0">
                              {mImg ? <img src={mImg} alt="" className="max-w-full max-h-full object-contain" /> : <ImageOff className="w-3.5 h-3.5 text-muted-foreground" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-bold text-foreground truncate">{machineName(m)}</span>
                              <span className="block text-[10px] text-muted-foreground truncate">
                                {[m.machineModel?.subClassificationDto?.name?.split("|")[0]?.trim(), m.yearManufactured].filter(Boolean).join(" · ")}
                              </span>
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                isAvailable(m) ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {statusText(m.currentStatus)}
                            </span>
                            {selected && <Check className="w-4 h-4 text-primary shrink-0" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="pt-4 border-t border-border">
                <QuotePriceForm item={item} pending={create.isPending} disabled={machineId == null} onSubmit={submit} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
