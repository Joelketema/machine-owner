import React from "react";

export type BadgeTone = "alert" | "good" | "info";

const COLORS: Record<BadgeTone, string> = {
  alert: "bg-rose-600",
  good: "bg-emerald-600",
  info: "bg-slate-500 dark:bg-slate-600",
};

/**
 * Count badge for a nav item. "alert" pulses so a waiting item stands out; "info" is a plain total.
 * `dot` is a small dot on a collapsed icon; `corner` is a small number on the corner of an icon.
 */
export const CountBadge: React.FC<{ n?: number; tone?: BadgeTone; dot?: boolean; corner?: boolean }> = ({
  n = 0,
  tone = "alert",
  dot,
  corner,
}) => {
  if (!n || n <= 0) return null;
  const color = COLORS[tone];
  const text = n > 99 ? "99+" : n;
  if (dot)
    return (
      <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
        {tone === "alert" && <span className={`absolute inline-flex h-full w-full rounded-full ${color} opacity-75 animate-ping`} />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${color} ring-2 ring-card`} />
      </span>
    );
  if (corner)
    return (
      <span
        className={`absolute -top-1.5 -right-2.5 min-w-[1rem] h-4 px-1 rounded-full ${color} text-white text-[9px] font-extrabold leading-none inline-flex items-center justify-center ring-2 ring-card`}
      >
        {text}
      </span>
    );
  return (
    <span className="relative ml-auto inline-flex">
      {tone === "alert" && <span className={`absolute inset-0 rounded-full ${color} opacity-60 animate-ping`} />}
      <span className={`relative min-w-[1.25rem] h-5 px-1.5 rounded-full ${color} text-white text-[10px] font-extrabold inline-flex items-center justify-center`}>
        {text}
      </span>
    </span>
  );
};
