import { useGetMachineList } from "@/services/api/queries/useMachineQueries";
import { useGetRentals } from "@/services/api/queries/useAdminQueries";
import { usePendingQuoteCount } from "@/services/api/queries/useQuotationQueries";
import { BadgeTone } from "./CountBadge";

export interface NavCount {
  n: number;
  tone: BadgeTone;
}

/**
 * The numbers shown on the menu (sidebar and mobile bar), in place of summary cards:
 * machines, contracts, and quote requests waiting for this owner's price.
 */
export const useNavCounts = () => {
  const { data: machines = [] } = useGetMachineList();
  const { data: contracts = [] } = useGetRentals();
  // GET rent/request/quotation/request/count/pending
  const { data: waitingQuotes = 0 } = usePendingQuoteCount();

  return {
    machines: { n: Array.isArray(machines) ? machines.length : 0, tone: "info" } as NavCount,
    contracts: { n: Array.isArray(contracts) ? contracts.length : 0, tone: "info" } as NavCount,
    quotations: { n: waitingQuotes, tone: "alert" } as NavCount,
  };
};
