import { GeoLocation } from "@/types/location";
import { RentalRequestItem } from "@/types/quotation";

/** ProjectDto: the renter's site the machines are for. */
export interface RentalProject {
  id?: number;
  name?: string | null;
  description?: string | null;
  country?: string | null;
  region?: string | null;
  woreda?: string | null;
  city?: string | null;
  location?: GeoLocation | null;
}

export interface RentalRequestStatus {
  id?: number;
  status?: string | null;
  remark?: string | null;
  createDateTime?: string | null;
}

/** RentalRequestDto: one renter request with its items. */
export interface RentalRequest {
  id: number;
  uuid?: string;
  project?: RentalProject | null;
  purpose?: string | null;
  specialInstructions?: string | null;
  paymentTerm?: string | null;
  paymentOption?: string | null;
  lastStatus?: string | null;
  requiresOperator?: boolean | null;
  transportationRequired?: boolean | null;
  fuelProvided?: boolean | null;
  operatorFoodProvided?: boolean | null;
  operatorResidentProvided?: boolean | null;
  items?: RentalRequestItem[] | null;
  statuses?: RentalRequestStatus[] | null;
}

/** RentalRequestSearchModel: every filter is optional (null = any). */
export interface RentalRequestFilters {
  machineClassificationId: number | null;
  machineSubClassificationId: number | null;
  machineModelId: number | null;
  locationId: number | null;
}

export const EMPTY_RENTAL_FILTERS: RentalRequestFilters = {
  machineClassificationId: null,
  machineSubClassificationId: null,
  machineModelId: null,
  locationId: null,
};
