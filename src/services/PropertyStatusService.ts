import type { Property } from "../domain/Property";
import type { PropertyStatus } from "../domain/PropertyStatus";
import type { Portfolio } from "../repositories/Portfolio";
import { isPastIsoDate } from "../utils/DateOnly";
import { SystemClock, type Clock } from "../utils/Clock";

export class PropertyStatusService {
  constructor(private readonly portfolio: Portfolio, private readonly clock: Clock = new SystemClock()) {}

  getStatus(property: Property): PropertyStatus {
    const tenantCount = this.portfolio.getTenantCount(property.id);

    if (tenantCount === 0) return "PROPERTY_VACANT";

    const now = this.clock.now();
    if (isPastIsoDate(property.tenancyEndDate, now)) return "PROPERTY_OVERDUE";

    if (tenantCount < property.capacity) return "PARTIALLY_VACANT";

    // If tenantCount >= capacity, the property is fully occupied (or overcrowded).
    return "PROPERTY_ACTIVE";
  }
}
