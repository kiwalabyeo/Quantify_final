import {
  Zap, Fuel, Car, Flame, TreePine, Trash2, Tractor, Wheat, Droplets,
  Power, Beef, Snowflake, Sun, Thermometer, Warehouse, Bus, Plane,
  Sprout, Wheat as Feed, Truck, Package, Droplet, Building, Cloud,
  Box, type LucideIcon,
} from "lucide-react";

export type Scope = 1 | 2 | 3;

export interface SourceDef {
  id: string;
  label: string;
  scope: Scope;
  unit: string;
  factor: number; // kgCO2 per unit
  factorLabel: string;
  icon: string;
  custom?: boolean;
}

export interface IndustryDef {
  id: string;
  name: string;
  icon: string; // emoji
  /** Source ids recommended (pre-enabled) for this industry */
  recommended: string[];
  /** Metric keys (see dashboard-insights.ts) prioritized on the dashboard */
  metrics: string[];
}

// ──────────────────────────────────────────────────────────────────────────
// Icon registry — map a string key to a lucide component so config stays
// serializable and is reused across Onboarding / DataEntry / Dashboard / Settings.
// ──────────────────────────────────────────────────────────────────────────
const ICONS: Record<string, LucideIcon> = {
  zap: Zap, fuel: Fuel, car: Car, flame: Flame, trees: TreePine, trash: Trash2,
  tractor: Tractor, wheat: Wheat, droplets: Droplets, power: Power, beef: Beef,
  snowflake: Snowflake, sun: Sun, thermometer: Thermometer, warehouse: Warehouse,
  bus: Bus, plane: Plane, sprout: Sprout, feed: Feed, truck: Truck,
  package: Package, droplet: Droplet, building: Building, cloud: Cloud, box: Box,
};

export function iconFor(key: string): LucideIcon {
  return ICONS[key] ?? Box;
}

// ──────────────────────────────────────────────────────────────────────────
// Emission source catalog — the first 6 ids/factors/units are preserved exactly
// from the original DataEntry.tsx so existing entries keep mapping.
// Scope 3 factors are pragmatic estimates for prototyping (Uganda context).
// ──────────────────────────────────────────────────────────────────────────
export const SOURCE_CATALOG: SourceDef[] = [
  // ── Preserved built-ins ──
  { id: "electricity", label: "Electricity (Umeme)", scope: 2, unit: "kWh", factor: 0.288, factorLabel: "0.288 kgCO₂/kWh", icon: "zap" },
  { id: "diesel", label: "Diesel / Petrol", scope: 1, unit: "litres", factor: 2.68, factorLabel: "2.68 kgCO₂/litre", icon: "fuel" },
  { id: "vehicles", label: "Company Vehicles", scope: 1, unit: "km", factor: 0.192, factorLabel: "0.192 kgCO₂/km", icon: "car" },
  { id: "lpg", label: "LPG / Cooking Gas", scope: 1, unit: "kg", factor: 2.98, factorLabel: "2.98 kgCO₂/kg", icon: "flame" },
  { id: "charcoal", label: "Charcoal / Biomass", scope: 1, unit: "kg", factor: 1.63, factorLabel: "1.63 kgCO₂/kg", icon: "trees" },
  { id: "waste", label: "Waste Generated", scope: 1, unit: "kg", factor: 0.58, factorLabel: "0.58 kgCO₂/kg", icon: "trash" },

  // ── Scope 1 — additional direct ──
  { id: "tractors", label: "Tractor Diesel", scope: 1, unit: "litres", factor: 2.68, factorLabel: "2.68 kgCO₂/litre", icon: "tractor" },
  { id: "harvesters", label: "Harvester Diesel", scope: 1, unit: "litres", factor: 2.68, factorLabel: "2.68 kgCO₂/litre", icon: "wheat" },
  { id: "irrigation", label: "Irrigation Pumps (Diesel)", scope: 1, unit: "litres", factor: 2.68, factorLabel: "2.68 kgCO₂/litre", icon: "droplets" },
  { id: "generators", label: "Backup Generators", scope: 1, unit: "litres", factor: 2.68, factorLabel: "2.68 kgCO₂/litre", icon: "power" },
  { id: "livestock", label: "Livestock Emissions", scope: 1, unit: "head", factor: 1500, factorLabel: "1,500 kgCO₂e/head/yr", icon: "beef" },
  { id: "refrigerant", label: "Refrigeration Leaks", scope: 1, unit: "kg", factor: 1430, factorLabel: "1,430 kgCO₂e/kg (HFC)", icon: "snowflake" },

  // ── Scope 2 — purchased energy ──
  { id: "solar", label: "Solar System (net grid)", scope: 2, unit: "kWh", factor: 0.041, factorLabel: "0.041 kgCO₂/kWh", icon: "sun" },
  { id: "heating", label: "Purchased Heating/Cooling", scope: 2, unit: "kWh", factor: 0.288, factorLabel: "0.288 kgCO₂/kWh", icon: "thermometer" },
  { id: "coldstorage", label: "Cold Storage Facilities", scope: 2, unit: "kWh", factor: 0.288, factorLabel: "0.288 kgCO₂/kWh", icon: "warehouse" },

  // ── Scope 3 — indirect ──
  { id: "commuting", label: "Employee Commuting", scope: 3, unit: "km", factor: 0.12, factorLabel: "0.12 kgCO₂/km", icon: "bus" },
  { id: "travel", label: "Business Travel (Air)", scope: 3, unit: "km", factor: 0.15, factorLabel: "0.15 kgCO₂/km", icon: "plane" },
  { id: "fertilizer", label: "Fertilizer Production", scope: 3, unit: "kg", factor: 5.5, factorLabel: "5.5 kgCO₂e/kg", icon: "sprout" },
  { id: "feed", label: "Animal Feed Production", scope: 3, unit: "kg", factor: 0.9, factorLabel: "0.9 kgCO₂e/kg", icon: "feed" },
  { id: "goodstransport", label: "Transport of Goods", scope: 3, unit: "tonne-km", factor: 0.11, factorLabel: "0.11 kgCO₂/t·km", icon: "truck" },
  { id: "packaging", label: "Packaging Materials", scope: 3, unit: "kg", factor: 1.7, factorLabel: "1.7 kgCO₂e/kg", icon: "package" },
  { id: "water", label: "Water Usage", scope: 3, unit: "m³", factor: 0.34, factorLabel: "0.34 kgCO₂/m³", icon: "droplet" },
  { id: "suppliers", label: "Supplier Emissions", scope: 3, unit: "UGX (000s)", factor: 0.05, factorLabel: "0.05 kgCO₂e/UGX·k", icon: "building" },
  { id: "cloud", label: "Cloud / Server Usage", scope: 3, unit: "kWh", factor: 0.35, factorLabel: "0.35 kgCO₂/kWh", icon: "cloud" },
  { id: "officewaste", label: "Office Waste", scope: 3, unit: "kg", factor: 0.58, factorLabel: "0.58 kgCO₂/kg", icon: "trash" },
];

// ──────────────────────────────────────────────────────────────────────────
// Industries
// ──────────────────────────────────────────────────────────────────────────
export const INDUSTRIES: IndustryDef[] = [
  {
    id: "agriculture", name: "Agriculture / Farming", icon: "🌾",
    recommended: ["tractors", "harvesters", "irrigation", "generators", "livestock", "vehicles", "electricity", "solar", "coldstorage", "fertilizer", "feed", "water", "goodstransport"],
    metrics: ["fuel", "fertilizer", "livestock", "water", "electricity"],
  },
  {
    id: "manufacturing", name: "Manufacturing", icon: "🏭",
    recommended: ["electricity", "diesel", "generators", "lpg", "waste", "refrigerant", "vehicles", "goodstransport", "packaging", "water", "suppliers"],
    metrics: ["electricity", "fuel", "waste", "transport", "water"],
  },
  {
    id: "retail", name: "Retail", icon: "🛍️",
    recommended: ["electricity", "vehicles", "refrigerant", "coldstorage", "waste", "packaging", "goodstransport", "commuting", "suppliers"],
    metrics: ["electricity", "transport", "packaging", "waste"],
  },
  {
    id: "logistics", name: "Logistics & Transportation", icon: "🚛",
    recommended: ["diesel", "vehicles", "generators", "electricity", "goodstransport", "commuting", "coldstorage"],
    metrics: ["fleet", "vehicleEmissions", "transport", "electricity"],
  },
  {
    id: "hospitality", name: "Hospitality", icon: "🏨",
    recommended: ["electricity", "lpg", "generators", "refrigerant", "waste", "water", "commuting", "suppliers", "coldstorage"],
    metrics: ["electricity", "fuel", "water", "waste"],
  },
  {
    id: "construction", name: "Construction", icon: "🏗️",
    recommended: ["diesel", "generators", "vehicles", "electricity", "waste", "goodstransport", "suppliers", "water"],
    metrics: ["fuel", "electricity", "transport", "waste"],
  },
  {
    id: "healthcare", name: "Healthcare", icon: "🏥",
    recommended: ["electricity", "generators", "lpg", "refrigerant", "waste", "vehicles", "water", "suppliers"],
    metrics: ["electricity", "fuel", "waste", "water"],
  },
  {
    id: "education", name: "Education", icon: "🎓",
    recommended: ["electricity", "generators", "vehicles", "waste", "water", "commuting", "lpg"],
    metrics: ["electricity", "commuting", "water", "waste"],
  },
  {
    id: "technology", name: "Technology & Offices", icon: "💻",
    recommended: ["electricity", "generators", "commuting", "travel", "cloud", "officewaste", "water", "suppliers"],
    metrics: ["electricity", "commuting", "travel", "cloud"],
  },
  {
    id: "other", name: "Other", icon: "🏢",
    recommended: ["electricity", "diesel", "vehicles", "lpg", "waste", "commuting"],
    metrics: ["electricity", "fuel", "transport", "waste"],
  },
];

// ── Built-in (non-custom) source ids — used as the fallback when a company
// hasn't explicitly enabled any sources yet. ──
export const BUILTIN_SOURCE_IDS = ["electricity", "diesel", "vehicles", "lpg", "charcoal", "waste"];

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────
export function getIndustry(id: string): IndustryDef | undefined {
  return INDUSTRIES.find((i) => i.id === id);
}

export function getSource(id: string, customSources: SourceDef[] = []): SourceDef | undefined {
  return SOURCE_CATALOG.find((s) => s.id === id) ?? customSources.find((s) => s.id === id);
}

export function getRecommendedSources(industryId: string): string[] {
  return getIndustry(industryId)?.recommended ?? BUILTIN_SOURCE_IDS;
}

/** Resolve a list of source ids to full SourceDefs (built-in + custom). */
export function resolveSources(ids: string[], customSources: SourceDef[] = []): SourceDef[] {
  return ids
    .map((id) => getSource(id, customSources))
    .filter((s): s is SourceDef => !!s);
}

/** Group resolved sources by scope, returning entries for scopes that have items. */
export function groupByScope(sources: SourceDef[]): { scope: Scope; label: string; sources: SourceDef[] }[] {
  const labels: Record<Scope, string> = {
    1: "Scope 1 — Direct Emissions",
    2: "Scope 2 — Purchased Energy",
    3: "Scope 3 — Indirect Emissions",
  };
  return ([1, 2, 3] as Scope[])
    .map((scope) => ({ scope, label: labels[scope], sources: sources.filter((s) => s.scope === scope) }))
    .filter((g) => g.sources.length > 0);
}
