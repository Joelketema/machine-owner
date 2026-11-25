import React, { useState } from "react";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RentalRequestItem } from "@/types/quotation";
import { billingLabel, formatMoney } from "@/utils/quotation";

const inputClass =
  "w-full px-3 py-2 rounded-lg border border-border bg-muted/30 text-foreground text-xs focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary";

/**
 * The quote form: unit price (with the renter's billing unit and the VAT note), a note, and Send.
 * Used by the quote request detail and by the rental requests board.
 */
export const QuotePriceForm: React.FC<{
  item?: RentalRequestItem | null;
  pending: boolean;
  /** Blocks sending (e.g. no machine chosen yet). */
  disabled?: boolean;
  onSubmit: (price: number, remarks?: string) => void | Promise<void>;
}> = ({ item, pending, disabled, onSubmit }) => {
  const { t } = useLanguage();
  const q = t.quotations;
  const [price, setPrice] = useState("");
  const [remarks, setRemarks] = useState("");

  const qty = item?.quantity || 1;
  const unitPrice = Number(price);
  const billingText = item?.billingUnit && item.billingUnit !== "NO_PREFERENCE" ? billingLabel(q.billingUnits, item.billingUnit) : "";
  const priceValid = price !== "" && Number.isFinite(unitPrice) && unitPrice > 0;

  const submit = () => {
    if (disabled) return;
    if (!priceValid) return toast.error(q.priceInvalid);
    onSubmit(unitPrice, remarks.trim() || undefined);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs font-semibold text-foreground">
          {q.priceLabel}
          {billingText ? ` (${billingText})` : ""} *
        </label>
        <div className="relative">
          <input
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={`${inputClass} ${billingText ? "pr-28" : ""}`}
          />
          {billingText && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold pointer-events-none">
              ETB / {billingText}
            </span>
          )}
        </div>
        {item?.billingUnit && (
          <p className="text-[11px] font-medium text-primary">
            {billingText ? q.billingHint.replace(/\{unit\}/g, billingText) : q.billingNoPref}
          </p>
        )}
        <p className="text-[11px] text-muted-foreground">{q.priceTaxNote}</p>
        {priceValid && qty > 1 && (
          <p className="text-[11px] text-muted-foreground">
            {q.totalHint.replace("{qty}", String(qty)).replace("{total}", formatMoney(unitPrice * qty))}
          </p>
        )}
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold text-foreground">{q.remarksLabel}</label>
        <textarea
          rows={3}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder={q.remarksPlaceholder}
          className={inputClass}
        />
      </div>
      <button
        onClick={submit}
        disabled={pending || disabled}
        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 disabled:opacity-50"
      >
        {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
        {pending ? q.sending : q.respond}
      </button>
    </div>
  );
};
