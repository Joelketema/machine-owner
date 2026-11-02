import React from "react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = "md",
}) => {
  const norm = status.toLowerCase();

  let colorClasses =
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700";

  if (norm === "approved" || norm === "active" || norm === "paid" || norm === "completed" || norm === "operational") {
    colorClasses =
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50";
  } else if (norm === "pending") {
    colorClasses =
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800/50";
  } else if (norm === "rejected" || norm === "cancelled" || norm === "suspended") {
    colorClasses =
      "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800/50";
  } else if (norm === "maintenance") {
    colorClasses =
      "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 border-sky-200 dark:border-sky-800/50";
  }

  const dotColor =
    norm === "approved" || norm === "active" || norm === "paid" || norm === "completed" || norm === "operational"
      ? "bg-emerald-500"
      : norm === "pending"
      ? "bg-amber-500"
      : norm === "maintenance"
      ? "bg-sky-500"
      : "bg-rose-500";

  const sizeClasses =
    size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs font-semibold";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${colorClasses} ${sizeClasses} capitalize transition-colors`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {status}
    </span>
  );
};
