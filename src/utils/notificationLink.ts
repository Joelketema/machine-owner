import { AppNotification } from "@/types/notification";

/** Where a notification opens, from what it is about. null = nothing to open. */
export const notificationLink = (n: AppNotification): string | null => {
  const entity = (n.entity || "").toLowerCase().replace(/[^a-z]/g, "");
  const id = n.entityId;
  if (entity.includes("quotationrequest")) return id ? `/quotations?request=${id}` : "/quotations";
  if (entity.includes("quotation")) return "/quotations?tab=mine";
  if (entity.includes("machine")) return id ? `/machines/${id}` : "/machines";
  if (entity.includes("contract")) return "/contracts";
  if (entity.includes("rent")) return "/quotations";
  return null;
};
