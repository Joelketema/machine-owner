import React from "react";

/** Count badge for a nav item. "alert" pulses so a waiting item stands out. */
export const CountBadge: React.FC<{ n?: number; tone?: "alert" | "good"; dot?: boolean }> = ({ n = 0, tone = "alert", dot }) => {
  if (!n || n <= 0) return null;
  const color = tone === "alert" ? "bg-rose-600" : "bg-emerald-600";
  if (dot)
    return (
      <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
        {tone === "alert" && <span className={`absolute inline-flex h-full w-full rounded-full ${color} opacity-75 animate-ping`} />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${color} ring-2 ring-card`} />
      </span>
    );
  return (
    <span className="relative ml-auto inline-flex">
      {tone === "alert" && <span className={`absolute inset-0 rounded-full ${color} opacity-60 animate-ping`} />}
      <span className={`relative min-w-[1.25rem] h-5 px-1.5 rounded-full ${color} text-white text-[10px] font-extrabold inline-flex items-center justify-center`}>
        {n > 99 ? "99+" : n}
      </span>
    </span>
  );
};
