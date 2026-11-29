import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import packageCatalog from "@/data/packagesData.json";
import vehicleCatalog from "@/data/vehicleRates.json";

const priceModes = new Set(["starting_from", "fixed", "request_quote"]);
const vehicleKeys = ["sedan", "ertiga", "crysta"];
const isFare = (amount) => typeof amount === "number" && Number.isFinite(amount) && amount >= 0;

export class PricingError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function getPricingPath() {
  return process.env.PRICING_DATA_FILE || path.join(process.cwd(), "src", "data", "pricing-overrides.json");
}

function readOverrides() {
  try {
    return JSON.parse(fs.readFileSync(getPricingPath(), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return { revision: null, packages: {}, routes: {} };
    throw error;
  }
}

export function canSavePricing() {
  return process.env.VERCEL !== "1" && !process.env.VERCEL_ENV;
}

export function readPricing() {
  const { revision, packages, routes } = readOverrides();
  const pricedPackages = packageCatalog.map((pkg) => ({ ...pkg, ...packages[pkg.id] }));
  const pricedRoutes = vehicleCatalog.routes.map((route) => ({ ...route, ...routes[route.id] }));
  const routesById = new Map(pricedRoutes.map((route) => [route.id, route]));
  const posterFares = {
    ...vehicleCatalog.posterFares,
    multiDayPerDay: vehicleCatalog.posterFares.multiDayPerDay.map((fare) => {
      const route = routesById.get(fare.id.slice("multiday-".length));
      if (!route) return fare;
      return { ...fare, dzire: route.sedan, ertiga: route.ertiga, innova: route.crysta, minDays: route.minimumDays };
    }),
  };
  return { revision, packages: pricedPackages, vehicleRates: { ...vehicleCatalog, routes: pricedRoutes, posterFares } };
}

export function savePricing(updates, expectedRevision) {
  if (!canSavePricing()) {
    throw new PricingError("Download the pricing files to publish changes. Live saving requires persistent storage.", 501);
  }
  const current = readOverrides();
  if (expectedRevision !== undefined && expectedRevision !== current.revision) {
    throw new PricingError("Rates changed in another session. Reload the page before saving.", 409);
  }
  const next = { ...current, revision: randomUUID() };

  if (updates.packages !== undefined) {
    const knownPackages = new Set(packageCatalog.map((pkg) => pkg.id));
    if (!Array.isArray(updates.packages) || !updates.packages.length) throw new PricingError("Package prices are required.");
    next.packages = { ...current.packages };
    for (const pkg of updates.packages) {
      if (!pkg || !knownPackages.has(pkg.id) || !priceModes.has(pkg.priceMode)) throw new PricingError("Invalid package price.");
      if (pkg.priceMode !== "request_quote" && !isFare(pkg.priceAmount)) throw new PricingError("Enter an amount for each fixed or starting price.");
      next.packages[pkg.id] = {
        priceMode: pkg.priceMode,
        priceAmount: pkg.priceMode === "request_quote" ? null : pkg.priceAmount,
      };
    }
  }

  if (updates.vehicleRates !== undefined) {
    if (!Array.isArray(updates.vehicleRates?.routes) || !updates.vehicleRates.routes.length) {
      throw new PricingError("Vehicle rates are required.");
    }
    const knownRoutes = new Set(vehicleCatalog.routes.map((route) => route.id));
    next.routes = { ...current.routes };
    for (const route of updates.vehicleRates.routes) {
      if (!route || !knownRoutes.has(route.id) || !Number.isInteger(route.minimumDays) || route.minimumDays < 1) {
        throw new PricingError("Invalid vehicle route or minimum days.");
      }
      const fares = Object.fromEntries(vehicleKeys.map((key) => [key, route[key]]));
      if (Object.values(fares).some((fare) => fare !== null && !isFare(fare))) {
        throw new PricingError("Enter a valid fare, or leave the field blank if unavailable.");
      }
      next.routes[route.id] = { ...fares, minimumDays: route.minimumDays };
    }
  }

  const finalPath = getPricingPath();
  const pending = `${finalPath}.${next.revision}.tmp`;
  try {
    fs.writeFileSync(pending, JSON.stringify(next, null, 2), { encoding: "utf8", flag: "wx" });
    fs.renameSync(pending, finalPath);
  } finally {
    if (fs.existsSync(pending)) fs.unlinkSync(pending);
  }
  return next.revision;
}
