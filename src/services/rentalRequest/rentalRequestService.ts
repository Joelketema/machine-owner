import { apiClient } from "@/services/api/apiClient";
import { RentalRequest, RentalRequestFilters } from "@/types/rentalRequest";
import { CatalogSubClassification, publicChatService } from "@/services/publicChat/publicChatService";

export interface RentalRequestPage {
  items: RentalRequest[];
  total: number | null;
}

export const rentalRequestService = {
  /** POST rent/request/search: one page of renter requests, newest first (pageNumber 0 = first page). */
  search: async (filters: RentalRequestFilters, pageNumber: number, pageSize: number): Promise<RentalRequestPage> => {
    const res = await apiClient<object, any>(
      {
        method: "POST",
        url: "rent/request/search",
        data: { ...filters, pageRequest: { pageNumber, pageSize, sortBy: "id", sortDirection: "DESC" } },
      },
      true
    );
    const data = res.data;
    const list = Array.isArray(data) ? data : Array.isArray(data?.result) ? data.result : Array.isArray(data?.content) ? data.content : [];
    const total = Number(data?.apiPageRequest?.totalElements ?? data?.totalElements);
    return {
      items: list.filter((r: RentalRequest) => r && typeof r.id === "number"),
      total: Number.isFinite(total) ? total : null,
    };
  },

  /** GET machine/list/sub-classification (owner API); the public list if that comes back empty or fails. */
  subClassifications: async (): Promise<CatalogSubClassification[]> => {
    try {
      const res = await apiClient<null, any>({ method: "GET", url: "machine/list/sub-classification" }, true);
      const data = res.data;
      const list = Array.isArray(data) ? data : Array.isArray(data?.result) ? data.result : [];
      if (list.length) return list;
    } catch {
      /* fall back below */
    }
    return publicChatService.subClassifications();
  },
};
