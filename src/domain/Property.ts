import type { Region } from "./Region";

export interface Property {
  id: string;
  address: string;
  postcode: string;
  /** Monthly rent in pence (integer in the source CSV). */
  monthlyRentPence: number;
  region: Region;
  /** Maximum number of tenants supported by the property. */
  capacity: number;
  /** Tenancy end date in ISO format YYYY-MM-DD. */
  tenancyEndDate: string;
}
