import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/** "WATER SHOWER | TANKER_TRUCK · TANKER" -> "WATER SHOWER · TANKER" (drops the "| category" part of names). */
const cleanTitle = (title: string) => title.replace(/\s*\|[^·]*/g, " ").replace(/\s+/g, " ").trim();

interface ImageViewerProps {
  src: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

/** A machine picture shown large in a card over the page. Closes on ✕, Esc or a click outside the card. */
export const ImageViewer: React.FC<ImageViewerProps> = ({ src, title: rawTitle, subtitle, onClose }) => {
  const title = cleanTitle(rawTitle);
  const { t } = useLanguage();
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    // Capture phase, so Esc closes only this viewer and not a dialog underneath it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKey, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-2xl rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-border">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-foreground truncate">{title}</h3>
            {subtitle && <p className="text-[11px] font-semibold uppercase text-muted-foreground truncate">{subtitle}</p>}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {/* Light backing so transparent PNGs read well in dark mode too. */}
        <div className="bg-white flex items-center justify-center p-4 sm:p-6 h-[60vh] max-h-[560px] min-h-[260px]">
          <img src={src} alt={title} className="w-full h-full object-contain" />
        </div>
      </div>
    </div>,
    document.body
  );
};

/** Wraps a thumbnail so a click opens the picture in an ImageViewer. Without a picture it is a plain box. */
export const ViewableImage: React.FC<{
  src?: string | null;
  title: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ src, title: rawTitle, subtitle, className = "", children }) => {
  const title = cleanTitle(rawTitle);
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  if (!src) return <div className={className}>{children}</div>;
  const label = t.common.viewPicture.replace("{name}", title);
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={label}
        title={label}
        className={`${className} cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
      >
        {children}
      </button>
      {open && <ImageViewer src={src} title={title} subtitle={subtitle} onClose={() => setOpen(false)} />}
    </>
  );
};
