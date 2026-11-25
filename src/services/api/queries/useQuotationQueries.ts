import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { quotationService } from "@/services/quotation/quotationService";
import { CreateItemQuotationPayload, CreateQuotationPayload } from "@/types/quotation";

export const QUOTATION_KEYS = {
  all: ["quotation"] as const,
  requests: ["quotation", "requests"] as const,
  request: (id: number | string) => ["quotation", "request", String(id)] as const,
  mine: ["quotation", "mine"] as const,
  pendingCount: ["quotation", "pending-count"] as const,
};

/** Requests waiting for this owner's quote. Polls so the bell stays current. */
export const usePendingQuoteCount = () =>
  useQuery({
    queryKey: QUOTATION_KEYS.pendingCount,
    queryFn: quotationService.getPendingRequestCount,
    refetchInterval: 1000 * 60,
    refetchOnWindowFocus: true,
    staleTime: 1000 * 30,
  });

export const useQuotationRequests = () =>
  useQuery({
    queryKey: QUOTATION_KEYS.requests,
    queryFn: quotationService.getQuotationRequests,
    staleTime: 1000 * 60,
  });

export const useQuotationRequest = (id: number | string | null) =>
  useQuery({
    queryKey: QUOTATION_KEYS.request(id || 0),
    queryFn: () => quotationService.getQuotationRequest(id as number),
    enabled: !!id,
  });

export const useMyQuotations = () =>
  useQuery({
    queryKey: QUOTATION_KEYS.mine,
    queryFn: quotationService.getMyQuotations,
    staleTime: 1000 * 60,
  });

const useRefreshing = <V, R>(fn: (v: V) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUOTATION_KEYS.all }),
  });
};

export const useCreateQuotation = () =>
  useRefreshing((p: CreateQuotationPayload) => quotationService.createQuotation(p));
export const useCreateItemQuotation = () =>
  useRefreshing((p: CreateItemQuotationPayload) => quotationService.createItemQuotation(p));
export const useUpdateQuotationPrice = () =>
  useRefreshing((v: { id: number; price: number }) => quotationService.updatePrice(v.id, v.price));
export const useDeleteQuotation = () => useRefreshing((id: number) => quotationService.deleteQuotation(id));
