import { useQuery } from "@tanstack/react-query";
import { useGetMachineList } from "@/services/api/queries/useMachineQueries";
import { useGetRentals } from "@/services/api/queries/useAdminQueries";
import { QUOTATION_KEYS, usePendingQuoteCount } from "@/services/api/queries/useQuotationQueries";
import { rentalRequestService } from "@/services/rentalRequest/rentalRequestService";
import { EMPTY_RENTAL_FILTERS } from "@/types/rentalRequest";
import { BadgeTone } from "./CountBadge";

/** Same page and key as the dashboard's request board, so they share one call. */
const BOARD_PAGE_SIZE = 5;

export interface NavCount {
  n: number;
  tone: BadgeTone;
}

/**
 * The numbers shown on the menu (sidebar and mobile bar), in place of summary cards:
 * machines, contracts, and renter requests plus quote requests waiting for this owner.
 */
export const useNavCounts = () => {
  const { data: machines = [] } = useGetMachineList();
  const { data: contracts = [] } = useGetRentals();
  const { data: waitingQuotes = 0 } = usePendingQuoteCount();
  const { data: board } = useQuery({
    queryKey: [...QUOTATION_KEYS.all, "board", JSON.stringify(EMPTY_RENTAL_FILTERS), 0],
    queryFn: () => rentalRequestService.search(EMPTY_RENTAL_FILTERS, 0, BOARD_PAGE_SIZE),
    staleTime: 60 * 1000,
  });
  const renterRequests = board ? board.total ?? board.items.length : 0;

  return {
    machines: { n: Array.isArray(machines) ? machines.length : 0, tone: "info" } as NavCount,
    contracts: { n: Array.isArray(contracts) ? contracts.length : 0, tone: "info" } as NavCount,
    // Quote requests sent to this owner need an answer, so they turn the badge red.
    quotations: { n: renterRequests + waitingQuotes, tone: waitingQuotes > 0 ? "alert" : "info" } as NavCount,
  };
};
