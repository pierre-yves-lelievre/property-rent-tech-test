```markdown
# Property Rent Technical Test (TypeScript)

A small, test-first Node.js + TypeScript solution implementing:

1. **Average rent by region**
2. **Monthly rent per tenant for a property** (pence or pounds)
3. **UK postcode validation** (invalid property IDs)
4. **Property status** calculation

The core logic is kept pure and reusable; CSV reading is isolated in a repository module.

## Prerequisites

- Node.js **>= 20** (works great on Node 24)
- npm

## Install

No runtime dependencies. For TypeScript type checking, install dev dependencies:

```bash
npm install

```

## Run tests

```bash
npm test

```

Tests compile TypeScript and run using Node's built-in test runner (`node:test`).

## Build

```bash
npm run build

```

## Example usage (Interactive CLI)

Start the interactive command-line tool to explore the data:

```bash
npm start

```

*(Or use `npm run example`)*

This launches a menu where you can:

* **Average rent**: Enter a region (e.g., "England") to see the calculated average.
* **Rent per tenant**: Enter a property ID to see the split rent in pence or pounds.
* **Property status**: Check if a property is Active, Vacant, Overdue, etc.
* **Postcode validation**: Scan all properties for invalid postcodes.

## Data

The CSVs are included under `./data/`.

## API Overview

All exports are available from `src/index.ts`.

### 1) Average rent by region

```ts
const service = new RentAnalyticsService(properties);
const avgPence = service.getAverageRentByRegion("ENGLAND");

```

> The average is returned in **pence** and may be fractional.

### 2) Monthly rent per tenant

```ts
const rentPerTenant = new RentPerTenantService(portfolio);
const perTenantPence = rentPerTenant.calculateMonthlyRentPerTenant(property, "pence");
const perTenantPounds = rentPerTenant.calculateMonthlyRentPerTenant(property, "pounds");

```

If a property has no tenants, `NoTenantsError` is thrown.

### 3) Invalid postcodes

```ts
const postcodeValidation = new PostcodeValidationService(properties);
const invalidPropertyIds = postcodeValidation.getInvalidPostcodePropertyIds();

```

### 4) Property status

```ts
const statusService = new PropertyStatusService(portfolio);
const status = statusService.getStatus(property);

```

Status rules:

* No tenants -> `PROPERTY_VACANT`
* Tenants + tenancy end date passed -> `PROPERTY_OVERDUE`
* Tenants < capacity and tenancy not past end -> `PARTIALLY_VACANT`
* Tenants >= capacity and tenancy not past end -> `PROPERTY_ACTIVE`

## Notes

* Date comparisons are done as **date-only** (`YYYY-MM-DD`) to avoid timezone edge cases.
* Postcode validation uses a widely-used regex covering standard UK postcode formats (including `GIR 0AA`).
* CSV parsing is implemented in-repo (no external parser dependency) and supports quoted fields.
