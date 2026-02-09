import test from "node:test";
import assert from "node:assert/strict";

import type { Clock } from "../src/index";
import { PropertyStatusService } from "../src/index";
import { loadDataset } from "./testData";

class FixedClock implements Clock {
  constructor(private readonly fixed: Date) {}
  now(): Date {
    return new Date(this.fixed.getTime());
  }
}

const clock = new FixedClock(new Date("2026-02-08T12:00:00Z"));

test("PropertyStatusService: PROPERTY_VACANT when no tenants", () => {
  const { portfolio } = loadDataset();
  const service = new PropertyStatusService(portfolio, clock);

  const p = portfolio.getPropertyById("p_1029")!;
  assert.equal(service.getStatus(p), "PROPERTY_VACANT");
});

test("PropertyStatusService: PARTIALLY_VACANT when tenants < capacity and not past end date", () => {
  const { portfolio } = loadDataset();
  const service = new PropertyStatusService(portfolio, clock);

  const p = portfolio.getPropertyById("p_1003")!;
  assert.equal(service.getStatus(p), "PARTIALLY_VACANT");
});

test("PropertyStatusService: PROPERTY_ACTIVE when fully occupied and not past end date", () => {
  const { portfolio } = loadDataset();
  const service = new PropertyStatusService(portfolio, clock);

  const p = portfolio.getPropertyById("p_1004")!;
  assert.equal(service.getStatus(p), "PROPERTY_ACTIVE");
});

test("PropertyStatusService: PROPERTY_OVERDUE when tenancy end date is past and there is at least one tenant", () => {
  const { portfolio } = loadDataset();
  const service = new PropertyStatusService(portfolio, clock);

  const p = portfolio.getPropertyById("p_1002")!;
  assert.equal(service.getStatus(p), "PROPERTY_OVERDUE");
});
