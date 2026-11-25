import { Machine } from "@/types/machine";

export type QuotationStatus = "PENDING_SELECTION" | "SELECTED" | "CONTRACTED" | "CANCELLED" | "REJECTED";

export interface NamedRef {
  id?: number;
  name?: string | null;
  slug?: string | null;
  [key: string]: any;
}

/** One line of a renter's rent request (a machine type, how many, for how long). */
export interface RentalRequestItem {
  id: number;
  uuid?: string;
  subClassification?: NamedRef | null;
  machineModel?: NamedRef | null;
  quantity?: number | null;
  durationType?: string | null;
  durationValue?: number | null;
  durationUnit?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  flexibleEndDate?: boolean | null;
  billingUnit?: string | null;
  shiftType?: string | null;
  workingHoursPerDay?: number | null;
  estimatedUsageHours?: number | null;
  expectedTripsPerDay?: number | null;
  expectedStartDate?: string | null;
  expectedEndDate?: string | null;
  remarks?: string | null;
  contracted?: boolean | null;
}

export interface Quotation {
  id: number;
  quotationPrice?: number | null;
  totalQuotationPrice?: number | null;
  requestItem?: RentalRequestItem | null;
  status?: QuotationStatus | null;
  remarks?: string | null;
  selected?: boolean | null;
  locked?: boolean | null;
}

/** The platform asking this owner to quote one of their machines for a request item. */
export interface QuotationRequest {
  id: number;
  requestItem?: RentalRequestItem | null;
  machine?: Machine | null;
  quotation?: Quotation | null;
  responded?: boolean | null;
  createdDate?: string | null;
  expired?: boolean | null;
}

export interface CreateQuotationPayload {
  quotationPrice: number;
  /** The quote request being answered (QuotationRequest.id), not the rent request item id. */
  quotationRequestItemId: number;
  machineId: number;
  remarks?: string;
}

/** QuotationCreateFromRequestItemModel: quote a rental request item directly (no quote request needed). */
export interface CreateItemQuotationPayload {
  quotationPrice: number;
  /** The rental request item's id (RentalRequestDto.items[].id). */
  requestItemId: number;
  machineId: number;
  remarks?: string;
}

export type RequestState = "open" | "responded" | "expired";

export const requestState = (r: QuotationRequest): RequestState =>
  r.responded || r.quotation ? "responded" : r.expired ? "expired" : "open";
