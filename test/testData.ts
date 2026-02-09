import path from "node:path";
import { loadPropertiesCsv, loadTenantsCsv, Portfolio } from "../src/index";

const dataDir = path.resolve(process.cwd(), "data");

export function loadDataset(): { portfolio: Portfolio; properties: ReturnType<typeof loadPropertiesCsv> } {
  const properties = loadPropertiesCsv(path.join(dataDir, "technical-challenge-properties-september-2024.csv"));
  const tenants = loadTenantsCsv(path.join(dataDir, "technical-challenge-tenants-september-2024.csv"));
  return { portfolio: new Portfolio(properties, tenants), properties };
}
