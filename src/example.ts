import path from "node:path";
import * as readline from "node:readline";
import {
  loadPropertiesCsv,
  loadTenantsCsv,
  Portfolio,
  RentAnalyticsService,
  RentPerTenantService,
  PostcodeValidationService,
  PropertyStatusService,
} from "./index";

// --- ANSI Color Helpers ---
const c = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  bold: "\x1b[1m",
};

// --- Setup Readline Interface ---
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query: string): Promise<string> => {
  return new Promise((resolve) => rl.question(query, resolve));
};

// --- Main Application ---
async function main() {
  const dataDir = path.resolve(process.cwd(), "data");

  console.log(`${c.bold}Loading data...${c.reset}`);
  const properties = loadPropertiesCsv(
    path.join(dataDir, "technical-challenge-properties-september-2024.csv")
  );
  const tenants = loadTenantsCsv(
    path.join(dataDir, "technical-challenge-tenants-september-2024.csv")
  );

  const portfolio = new Portfolio(properties, tenants);
  const analyticsService = new RentAnalyticsService(properties);
  const rentService = new RentPerTenantService(portfolio);
  const postcodeService = new PostcodeValidationService(properties);
  const statusService = new PropertyStatusService(portfolio);

  console.log(`${c.green}✔ Data loaded successfully.${c.reset}`);
  console.log(`  Properties: ${properties.length}`);
  console.log(`  Tenants:    ${tenants.length}\n`);

  while (true) {
    console.log(`${c.bold}${c.cyan}=== MAIN MENU ===${c.reset}`);
    console.log("1. Calculate Average Rent by Region");
    console.log("2. Calculate Rent Per Tenant (Pence/Pounds)");
    console.log("3. Check Property Status");
    console.log("4. Validate All Postcodes");
    console.log("5. Exit");

    const choice = await question(`\n${c.yellow}Select an option (1-5): ${c.reset}`);

    switch (choice.trim()) {
      case "1":
        await handleAverageRent(analyticsService);
        break;
      case "2":
        await handleRentPerTenant(rentService, portfolio);
        break;
      case "3":
        await handlePropertyStatus(statusService, portfolio);
        break;
      case "4":
        handlePostcodeValidation(postcodeService, portfolio);
        break;
      case "5":
        console.log("Goodbye!");
        rl.close();
        return;
      default:
        console.log(`${c.red}Invalid selection. Please try again.${c.reset}\n`);
    }
    
    // Pause before showing menu again
    await question(`${c.bold}Press Enter to continue...${c.reset}`);
    console.log(""); // Empty line
  }
}

// --- Interaction Handlers ---

async function handleAverageRent(service: RentAnalyticsService) {
  console.log(`\n${c.bold}--- Average Rent by Region ---${c.reset}`);
  const region = await question(`Enter Region Name (e.g. England, Wales): `);

  if (!region.trim()) {
    console.log(`${c.red}Region cannot be empty.${c.reset}`);
    return;
  }

  try {
    const avg = service.getAverageRentByRegion(region);
    console.log(`${c.green}✔ Average Rent for ${region.toUpperCase()}:${c.reset} ${avg.toFixed(2)} pence`);
  } catch (error: any) {
    console.log(`${c.red}✘ Error: ${error.message}${c.reset}`);
  }
}

async function handleRentPerTenant(service: RentPerTenantService, portfolio: Portfolio) {
  console.log(`\n${c.bold}--- Rent Per Tenant ---${c.reset}`);
  
  const propId = await question(`Enter Property ID (e.g. p_1002): `);
  const property = portfolio.getPropertyById(propId);

  if (!property) {
    console.log(`${c.red}✘ Property ${propId} not found.${c.reset}`);
    return;
  }

  let unitInput = await question(`Display in (1) Pence or (2) Pounds? [default: Pounds]: `);
  const unit = unitInput.trim() === "1" ? "pence" : "pounds";

  try {
    const rent = service.calculateMonthlyRentPerTenant(property, unit);
    const symbol = unit === "pounds" ? "£" : "";
    const suffix = unit === "pence" ? " pence" : "";
    
    console.log(`${c.green}✔ Rent per tenant:${c.reset} ${symbol}${rent}${suffix}`);
  } catch (error: any) {
    console.log(`${c.red}✘ Error: ${error.message}${c.reset}`);
  }
}

async function handlePropertyStatus(service: PropertyStatusService, portfolio: Portfolio) {
  console.log(`\n${c.bold}--- Property Status ---${c.reset}`);
  const propId = await question(`Enter Property ID (e.g. p_1003): `);
  const property = portfolio.getPropertyById(propId);

  if (!property) {
    console.log(`${c.red}✘ Property ${propId} not found.${c.reset}`);
    return;
  }

  const status = service.getStatus(property);
  let color = c.reset;
  if (status === "PROPERTY_ACTIVE") color = c.green;
  if (status === "PROPERTY_OVERDUE") color = c.red;
  if (status === "PARTIALLY_VACANT") color = c.yellow;
  if (status === "PROPERTY_VACANT") color = c.cyan;

  console.log(`${c.bold}Status:${c.reset} ${color}${status}${c.reset}`);
  
  // Show context
  const tenants = portfolio.getTenantCount(property.id);
  console.log(`Context: Capacity ${property.capacity} | Tenants ${tenants} | Ends ${property.tenancyEndDate}`);
}

function handlePostcodeValidation(service: PostcodeValidationService, portfolio: Portfolio) {
  console.log(`\n${c.bold}--- Invalid Postcodes ---${c.reset}`);
  const invalidIds = service.getInvalidPostcodePropertyIds();

  if (invalidIds.length === 0) {
    console.log(`${c.green}✔ All postcodes are valid!${c.reset}`);
  } else {
    console.log(`${c.red}Found ${invalidIds.length} invalid postcodes:${c.reset}`);
    // Show first 10
    invalidIds.slice(0, 10).forEach(id => {
      const p = portfolio.getPropertyById(id);
      console.log(`  - ${id}: "${p?.postcode}"`);
    });
    if (invalidIds.length > 10) {
      console.log(`  ... and ${invalidIds.length - 10} more.`);
    }
  }
}

// Start the app
main().catch(console.error);