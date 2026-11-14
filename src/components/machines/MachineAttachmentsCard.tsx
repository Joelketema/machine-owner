import React, { useState } from "react";
import { Check, Edit2, Loader2, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { useGetMachineAttachmentTypes } from "@/services/api/queries/useMachineQueries";
import { useUpdateMachinePropertyMutation } from "@/services/api/mutations/useMachineMutations";

/** Attachment types the API accepts (GET machine/list/attachments); used until that list loads. */
export const MACHINE_ATTACHMENT_TYPES = [
  "MACHINE_BUCKETS",
  "MACHINE_HYDRAULIC",
  "MACHINE_EARTHMOVING",
  "MACHINE_HANDLING",
  "MACHINE_OPERATIONAL",
  "MACHINE_SPARE_PARTS",
  "MACHINE_SAFETY",
];

type Lang = "en" | "am";

const errorText = (err: any, fallback: string): string => {
  const d = err?.response?.data;
  const msg = typeof d === "string" ? d : d?.message || d?.error;
  return typeof msg === "string" && msg.trim() ? msg : fallback;
};

const NAMES: Record<Lang, Record<string, string>> = {
  en: {
    MACHINE_BUCKETS: "Buckets",
    MACHINE_HYDRAULIC: "Hydraulic tools",
    MACHINE_EARTHMOVING: "Earthmoving tools",
    MACHINE_HANDLING: "Handling tools",
    MACHINE_OPERATIONAL: "Operational tools",
    MACHINE_SPARE_PARTS: "Spare parts",
    MACHINE_SAFETY: "Safety equipment",
  },
  am: {
    MACHINE_BUCKETS: "ባልዲዎች",
    MACHINE_HYDRAULIC: "የሃይድሮሊክ መሳሪያዎች",
    MACHINE_EARTHMOVING: "የአፈር ቁፋሮ መሳሪያዎች",
    MACHINE_HANDLING: "የጭነት ማንሻ መሳሪያዎች",
    MACHINE_OPERATIONAL: "የሥራ ማስኬጃ መሳሪያዎች",
    MACHINE_SPARE_PARTS: "መለዋወጫ ዕቃዎች",
    MACHINE_SAFETY: "የደህንነት መሳሪያዎች",
  },
};

const TEXT: Record<Lang, Record<string, string>> = {
  en: {
    title: "Attachments",
    desc: "Tools and parts that come with this machine.",
    none: "No attachments added yet.",
    edit: "Edit",
    add: "Add attachments",
    save: "Save",
    cancel: "Cancel",
    pickHint: "Tap an attachment to add or remove it.",
    needOne: "Pick at least one attachment.",
    saved: "Attachments updated.",
    failed: "Could not update attachments.",
    loading: "Loading attachment types…",
  },
  am: {
    title: "ተጨማሪ መሳሪያዎች",
    desc: "ከዚህ ማሽን ጋር የሚመጡ መሳሪያዎችና ዕቃዎች።",
    none: "እስካሁን ምንም ተጨማሪ መሳሪያ አልተጨመረም።",
    edit: "አስተካክል",
    add: "ተጨማሪ መሳሪያ ጨምር",
    save: "አስቀምጥ",
    cancel: "ሰርዝ",
    pickHint: "ለመጨመር ወይም ለማስወገድ ይንኩት።",
    needOne: "ቢያንስ አንድ ይምረጡ።",
    saved: "ተጨማሪ መሳሪያዎች ተዘምነዋል።",
    failed: "ተጨማሪ መሳሪያዎችን ማዘመን አልተቻለም።",
    loading: "ዓይነቶች በመጫን ላይ…",
  },
};

export const attachmentLabel = (code: string, lang: Lang = "en") =>
  NAMES[lang][code] ||
  code
    .replace(/^MACHINE_/, "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());

/** The API may send enum names or free text; keep the non-empty strings. */
export const cleanAttachments = (list?: unknown): string[] =>
  Array.isArray(list) ? list.filter((a): a is string => typeof a === "string" && a.trim() !== "") : [];

/** Toggle chips for choosing attachment types; shared by the detail card and the create form. */
export const AttachmentPicker: React.FC<{
  value: string[];
  onChange: (next: string[]) => void;
  options: string[];
  lang?: Lang;
  disabled?: boolean;
}> = ({ value, onChange, options, lang = "en", disabled }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((code) => {
      const on = value.includes(code);
      return (
        <button
          key={code}
          type="button"
          disabled={disabled}
          aria-pressed={on}
          onClick={() => onChange(on ? value.filter((v) => v !== code) : [...value, code])}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors disabled:opacity-50 ${
            on
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"
          }`}
        >
          {on && <Check className="w-3 h-3" />}
          {attachmentLabel(code, lang)}
        </button>
      );
    })}
  </div>
);

/** Machine detail card: lists the attachments and edits them via machine/update/{id}/attachments/{list}. */
export const MachineAttachmentsCard: React.FC<{
  machineId: number | string;
  attachments?: string[] | null;
  lang?: Lang;
  className?: string;
}> = ({ machineId, attachments, lang = "en", className = "" }) => {
  const tx = TEXT[lang];
  const current = cleanAttachments(attachments);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const { data: types = [], isLoading } = useGetMachineAttachmentTypes(editing);
  const update = useUpdateMachinePropertyMutation();

  // Keep any value the machine already has even if the type list no longer offers it.
  const options = Array.from(new Set([...(types.length ? types : MACHINE_ATTACHMENT_TYPES), ...current]));

  const start = () => {
    setDraft(current);
    setEditing(true);
  };

  const save = async () => {
    if (draft.length === 0) {
      toast.error(tx.needOne);
      return;
    }
    try {
      await update.mutateAsync({ id: machineId, property: "attachments", value: draft.join(",") });
      toast.success(tx.saved);
      setEditing(false);
    } catch (err) {
      toast.error(errorText(err, tx.failed));
    }
  };

  return (
    <div className={`bg-card rounded-xl border border-border p-6 space-y-4 ${className}`}>
      <div className="flex items-start justify-between gap-3 pb-2 border-b border-border">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-primary" />
            <span>{tx.title}</span>
            {current.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold">{current.length}</span>
            )}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">{tx.desc}</p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10 transition-colors shrink-0"
          >
            <Edit2 className="w-3 h-3" />
            <span>{current.length ? tx.edit : tx.add}</span>
          </button>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <p className="text-[11px] text-muted-foreground">{isLoading ? tx.loading : tx.pickHint}</p>
          <AttachmentPicker value={draft} onChange={setDraft} options={options} lang={lang} disabled={update.isPending} />
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={update.isPending}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              {tx.cancel}
            </button>
            <button
              type="button"
              onClick={save}
              disabled={update.isPending}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {update.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              {tx.save}
            </button>
          </div>
        </div>
      ) : current.length ? (
        <div className="flex flex-wrap gap-2">
          {current.map((a) => (
            <span
              key={a}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-xs font-semibold text-foreground"
            >
              <Paperclip className="w-3 h-3 text-primary" />
              {attachmentLabel(a, lang)}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground italic">{tx.none}</p>
      )}
    </div>
  );
};
