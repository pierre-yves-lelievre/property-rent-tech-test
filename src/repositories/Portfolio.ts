import type { Property } from "../domain/Property";
import type { Tenant } from "../domain/Tenant";

export class Portfolio {
  private readonly propertyById = new Map<string, Property>();
  private readonly tenantsByPropertyId = new Map<string, Tenant[]>();

  constructor(
    public readonly properties: ReadonlyArray<Property>,
    public readonly tenants: ReadonlyArray<Tenant>
  ) {
    for (const p of properties) {
      this.propertyById.set(p.id, p);
    }

    for (const t of tenants) {
      const bucket = this.tenantsByPropertyId.get(t.propertyId) ?? [];
      bucket.push(t);
      this.tenantsByPropertyId.set(t.propertyId, bucket);
    }
  }

  getPropertyById(id: string): Property | undefined {
    return this.propertyById.get(id);
  }

  getTenantsForProperty(propertyId: string): ReadonlyArray<Tenant> {
    return this.tenantsByPropertyId.get(propertyId) ?? [];
  }

  getTenantCount(propertyId: string): number {
    return this.getTenantsForProperty(propertyId).length;
  }
}
