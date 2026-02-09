import type { Property } from "../domain/Property";
import type { Region } from "../domain/Region";
import { normalizeRegion } from "../domain/Region";

export class RentAnalyticsService {
  constructor(private readonly properties: ReadonlyArray<Property>) {}

  /**
   * Calculates the average monthly rent (in pence) for the given region.
   */
  getAverageRentByRegion(region: Region | string): number {
    const r = typeof region === "string" ? normalizeRegion(region) : region;
    const inRegion = this.properties.filter((p) => p.region === r);
    if (inRegion.length === 0) {
      throw new Error(`No properties found for region: ${r}`);
    }

    const total = inRegion.reduce((sum, p) => sum + p.monthlyRentPence, 0);
    return total / inRegion.length;
  }
}
