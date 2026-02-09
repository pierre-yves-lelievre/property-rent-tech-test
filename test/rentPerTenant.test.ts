import test from "node:test";
import assert from "node:assert/strict";

import { NoTenantsError, RentPerTenantService } from "../src/index";
import { loadDataset } from "./testData";

test("RentPerTenantService: splits rent equally between tenants", () => {
  const { portfolio } = loadDataset();
  const service = new RentPerTenantService(portfolio);

  const property = portfolio.getPropertyById("p_1002")!;
  assert.equal(service.calculateMonthlyRentPerTenant(property, "pence"), 79400);
  assert.equal(service.calculateMonthlyRentPerTenant(property, "pounds"), 794);
});

test("RentPerTenantService: throws if a property has no tenants", () => {
  const { portfolio } = loadDataset();
  const service = new RentPerTenantService(portfolio);

  const property = portfolio.getPropertyById("p_1029")!;
  assert.throws(() => service.calculateMonthlyRentPerTenant(property), NoTenantsError);
});
