import test from "node:test";
import assert from "node:assert/strict";

import { RentAnalyticsService } from "../src/index";
import { loadDataset } from "./testData";

test("RentAnalyticsService: calculates average monthly rent (pence) by region", () => {
  const { properties } = loadDataset();
  const service = new RentAnalyticsService(properties);

  assert.ok(Math.abs(service.getAverageRentByRegion("ENGLAND") - 166928.571429) < 1e-6);
  assert.ok(Math.abs(service.getAverageRentByRegion("N.IRELAND") - 133990.909091) < 1e-6);
  assert.ok(Math.abs(service.getAverageRentByRegion("SCOTLAND") - 186373.333333) < 1e-6);
  assert.ok(Math.abs(service.getAverageRentByRegion("WALES") - 152955.555556) < 1e-6);
});

test("RentAnalyticsService: throws on unknown region", () => {
  const { properties } = loadDataset();
  const service = new RentAnalyticsService(properties);

  assert.throws(() => service.getAverageRentByRegion("MORDOR"), /Unknown region/i);
});
