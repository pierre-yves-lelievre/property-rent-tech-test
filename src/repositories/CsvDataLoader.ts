import fs from "node:fs";
import path from "node:path";

import type { Property } from "../domain/Property";
import type { Tenant } from "../domain/Tenant";
import { normalizeRegion } from "../domain/Region";

type CsvRecord = Record<string, string>;

/**
 * Minimal CSV parser:
 * - Supports headers
 * - Supports quoted fields with escaped quotes ("")
 * - Sufficient for the provided input datasets
 */
function parseCsv(content: string): CsvRecord[] {
  const rows = parseCsvRows(content);
  const header = rows.at(0);
  if (!header) return [];

  const records: CsvRecord[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue; // noUncheckedIndexedAccess safety
    if (row.every((cell) => cell.trim() === "")) continue;

    const record: CsvRecord = {};
    for (let j = 0; j < header.length; j++) {
      const key = header[j]?.trim();
      if (!key) continue;
      record[key] = row[j] ?? "";
    }
    records.push(record);
  }

  return records;
}

function parseCsvRows(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = "";
  };

  const pushRow = () => {
    // Avoid pushing a final empty row from trailing newline
    if (row.length === 1 && row[0] === "" && rows.length > 0) return;
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];

    if (ch === '"') {
      if (inQuotes && content[i + 1] === '"') {
        // Escaped quote
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && ch === ",") {
      pushField();
      continue;
    }

    if (!inQuotes && (ch === "\n" || ch === "\r")) {
      // Handle CRLF
      if (ch === "\r" && content[i + 1] === "\n") i++;
      pushField();
      pushRow();
      continue;
    }

    field += ch;
  }

  // Final field/row
  pushField();
  pushRow();

  return rows;
}

function readCsv(filePath: string): CsvRecord[] {
  const absolute = path.resolve(filePath);
  const content = fs.readFileSync(absolute, "utf8");
  return parseCsv(content);
}

function getField(record: CsvRecord, key: string): string | undefined {
  // noUncheckedIndexedAccess means even existing keys are typed as possibly undefined
  const raw = record[key];
  if (raw === undefined) return undefined;
  const trimmed = raw.trim();
  return trimmed === "" ? undefined : trimmed;
}

function requireField(record: CsvRecord, key: string): string {
  const value = getField(record, key);
  if (value === undefined) {
    throw new Error(`Missing required field "${key}" in CSV row: ${JSON.stringify(record)}`);
  }
  return value;
}

function parseIntStrict(value: string, fieldName: string, context: string): number {
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new Error(`Invalid ${fieldName} for ${context}: ${value}`);
  }
  return n;
}

export function loadPropertiesCsv(filePath: string): Property[] {
  const records = readCsv(filePath);

  return records.map((r) => {
    const id = requireField(r, "id");
    const address = requireField(r, "address");
    const postcode = requireField(r, "postcode");
    const regionRaw = requireField(r, "region");
    const tenancyEndDate = requireField(r, "tenancyEndDate");

    const monthlyRentPence = parseIntStrict(
      requireField(r, "monthlyRentPence"),
      "monthlyRentPence",
      `property ${id}`
    );
    const capacity = parseIntStrict(requireField(r, "capacity"), "capacity", `property ${id}`);

    return {
      id,
      address,
      postcode,
      monthlyRentPence,
      region: normalizeRegion(regionRaw),
      capacity,
      tenancyEndDate,
    } satisfies Property;
  });
}

export function loadTenantsCsv(filePath: string): Tenant[] {
  const records = readCsv(filePath);

  return records.map((r) => {
    const id = requireField(r, "id");
    const propertyId = requireField(r, "propertyId");
    const name = requireField(r, "name");

    return {
      id,
      propertyId,
      name,
    } satisfies Tenant;
  });
}
