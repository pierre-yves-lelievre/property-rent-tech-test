import type { Property } from "../domain/Property";
import type { Portfolio } from "../repositories/Portfolio";
import { penceToPounds, type CurrencyUnit } from "../utils/Money";

export class NoTenantsError extends Error {
  constructor(propertyId: string) {
    super(`Property ${propertyId} has no tenants`);
    this.name = "NoTenantsError";
  }
}

export class RentPerTenantService {
  constructor(private readonly portfolio: Portfolio) {}

  /**
   * Calculates the monthly rent per tenant for the given property.
   *
   * - Uses the property's monthlyRentPence and splits it equally.
   * - Returns either pence or pounds.
   *
   * Note: if the rent doesn't divide evenly, the result may be fractional.
   */
  calculateMonthlyRentPerTenant(
    property: Property,
    unit: CurrencyUnit = "pence"
  ): number {
    const tenantCount = this.portfolio.getTenantCount(property.id);
    if (tenantCount === 0) {
      throw new NoTenantsError(property.id);
    }

    const perTenantPence = property.monthlyRentPence / tenantCount;
    return unit === "pence" ? perTenantPence : penceToPounds(perTenantPence);
  }
}
