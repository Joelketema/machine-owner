import { apiClient } from "@/services/api/apiClient";
import { CreateQuotationPayload, Quotation, QuotationRequest } from "@/types/quotation";

const PAGE_CHUNK = 100;
const MAX_PAGES = 20;

const listOf = <T>(data: any): T[] =>
  Array.isArray(data)
    ? data
    : Array.isArray(data?.result)
    ? data.result
    : Array.isArray(data?.content)
    ? data.content
    : [];

const totalOf = (data: any): number | null => {
  const n = Number(data?.apiPageRequest?.totalElements ?? data?.totalElements);
  return Number.isFinite(n) ? n : null;
};

/** Reads every page of a paged list so filters and counts cover all rows. */
async function allPages<T extends { id: number }>(fetchPage: (page: number) => Promise<any>): Promise<T[]> {
  const rows: T[] = [];
  const seen = new Set<number>();
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await fetchPage(page);
    const items = listOf<T>(data);
    for (const it of items) {
      if (seen.has(it.id)) continue;
      seen.add(it.id);
      rows.push(it);
    }
    const total = totalOf(data);
    if (Array.isArray(data) || items.length < PAGE_CHUNK || total == null || rows.length >= total) break;
  }
  return rows;
}

const pageRequest = (pageNumber: number) => ({
  pageNumber,
  pageSize: PAGE_CHUNK,
  sortBy: "id",
  sortDirection: "DESC" as const,
});

export const quotationService = {
  // POST /rent/request/quotation/request/list
  getQuotationRequests: () =>
    allPages<QuotationRequest>(async (page) => {
      const res = await apiClient<any, any>(
        { method: "POST", url: "rent/request/quotation/request/list", data: pageRequest(page) },
        true
      );
      return res.data;
    }),

  // GET /rent/request/quotation/request/count/pending -> number of requests waiting for this owner's quote
  getPendingRequestCount: async (): Promise<number> => {
    const res = await apiClient<null, any>(
      { method: "GET", url: "rent/request/quotation/request/count/pending" },
      true
    );
    const raw = res.data;
    const n = Number(typeof raw === "object" && raw !== null ? raw.count ?? raw.result ?? raw.total : raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  },

  // POST /rent/request/quotation/request/detail/{id}
  getQuotationRequest: async (id: number | string): Promise<QuotationRequest | null> => {
    const res = await apiClient<null, any>(
      { method: "POST", url: `rent/request/quotation/request/detail/${id}` },
      true
    );
    return res.data || null;
  },

  // POST /rent/request/quotation/list
  getMyQuotations: () =>
    allPages<Quotation>(async (page) => {
      const res = await apiClient<any, any>(
        { method: "POST", url: "rent/request/quotation/list", data: pageRequest(page) },
        true
      );
      return res.data;
    }),

  // POST /rent/request/quotation/create
  createQuotation: async (payload: CreateQuotationPayload): Promise<Quotation> => {
    const res = await apiClient<CreateQuotationPayload, Quotation>(
      { method: "POST", url: "rent/request/quotation/create", data: payload },
      true
    );
    return res.data;
  },

  // GET /rent/request/quotation/{id}/update/price/{price}
  updatePrice: async (id: number, price: number): Promise<Quotation> => {
    const res = await apiClient<null, Quotation>(
      { method: "GET", url: `rent/request/quotation/${id}/update/price/${price}` },
      true
    );
    return res.data;
  },

  // POST /rent/request/quotation/delete/{id}
  deleteQuotation: async (id: number): Promise<void> => {
    await apiClient<null, any>({ method: "POST", url: `rent/request/quotation/delete/${id}` }, true);
  },
};
