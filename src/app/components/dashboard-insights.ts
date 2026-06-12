import type { EmissionEntry } from "./store";

// ──────────────────────────────────────────────────────────────────────────
// Industry-specific dashboard metric definitions.
// Each metric aggregates the tCO₂e of entries whose source id (stored on
// entry.categoryIcon) is in `sourceIds`. Industries reference these by key
// via IndustryDef.metrics in industry-config.ts.
// ──────────────────────────────────────────────────────────────────────────
export interface MetricDef {
  key: string;
  label: string;
  icon: string; // icon key resolved via iconFor()
  sourceIds: string[];
  bg: string;
  iconColor: string;
}

export const METRIC_DEFS: Record<string, MetricDef> = {
  fuel: { key: "fuel", label: "Fuel Consumption", icon: "fuel", sourceIds: ["diesel", "generators", "tractors", "harvesters", "irrigation"], bg: "bg-amber-50", iconColor: "text-amber-600" },
  fertilizer: { key: "fertilizer", label: "Fertilizer Emissions", icon: "sprout", sourceIds: ["fertilizer"], bg: "bg-lime-50", iconColor: "text-lime-600" },
  livestock: { key: "livestock", label: "Livestock Emissions", icon: "beef", sourceIds: ["livestock"], bg: "bg-orange-50", iconColor: "text-orange-600" },
  water: { key: "water", label: "Water Usage", icon: "droplet", sourceIds: ["water", "irrigation"], bg: "bg-cyan-50", iconColor: "text-cyan-600" },
  electricity: { key: "electricity", label: "Electricity Usage", icon: "zap", sourceIds: ["electricity", "solar", "heating", "coldstorage"], bg: "bg-blue-50", iconColor: "text-blue-600" },
  waste: { key: "waste", label: "Waste", icon: "trash", sourceIds: ["waste", "officewaste"], bg: "bg-stone-100", iconColor: "text-stone-600" },
  transport: { key: "transport", label: "Transportation", icon: "truck", sourceIds: ["goodstransport", "vehicles"], bg: "bg-indigo-50", iconColor: "text-indigo-600" },
  packaging: { key: "packaging", label: "Packaging", icon: "package", sourceIds: ["packaging"], bg: "bg-rose-50", iconColor: "text-rose-600" },
  fleet: { key: "fleet", label: "Fleet Fuel", icon: "fuel", sourceIds: ["diesel", "generators", "vehicles"], bg: "bg-amber-50", iconColor: "text-amber-600" },
  vehicleEmissions: { key: "vehicleEmissions", label: "Vehicle Emissions", icon: "car", sourceIds: ["vehicles"], bg: "bg-violet-50", iconColor: "text-violet-600" },
  commuting: { key: "commuting", label: "Employee Commuting", icon: "bus", sourceIds: ["commuting"], bg: "bg-teal-50", iconColor: "text-teal-600" },
  travel: { key: "travel", label: "Business Travel", icon: "plane", sourceIds: ["travel"], bg: "bg-sky-50", iconColor: "text-sky-600" },
  cloud: { key: "cloud", label: "Cloud / Servers", icon: "cloud", sourceIds: ["cloud"], bg: "bg-purple-50", iconColor: "text-purple-600" },
};

/** Sum tCO₂e for a metric across the given entries (matched by source id). */
export function metricValue(metric: MetricDef, entries: EmissionEntry[]): number {
  return entries
    .filter((e) => metric.sourceIds.includes(e.categoryIcon))
    .reduce((sum, e) => sum + e.tco2e, 0);
}

// ──────────────────────────────────────────────────────────────────────────
// Industry-tailored AI recommendations / reduction opportunities.
// ──────────────────────────────────────────────────────────────────────────
export interface Recommendation {
  title: string;
  detail: string;
  impact: string; // short impact tag e.g. "High impact"
}

const GENERIC_RECS: Recommendation[] = [
  { title: "Install solar PV", detail: "Offset 30–40% of grid electricity with rooftop solar to cut Scope 2 emissions.", impact: "High impact" },
  { title: "Optimise generator runtime", detail: "Schedule generators around grid availability to reduce diesel burn.", impact: "Medium impact" },
  { title: "Verify pending entries", detail: "Verify outstanding entries to improve your carbon readiness score.", impact: "Quick win" },
];

export const INDUSTRY_RECOMMENDATIONS: Record<string, Recommendation[]> = {
  agriculture: [
    { title: "Switch to precision fertilizer", detail: "Targeted application can cut fertilizer-related Scope 3 emissions by up to 25%.", impact: "High impact" },
    { title: "Solar-powered irrigation", detail: "Replace diesel irrigation pumps with solar to cut Scope 1 fuel use.", impact: "High impact" },
    { title: "Improve livestock feed efficiency", detail: "Better feed mixes reduce enteric methane per head.", impact: "Medium impact" },
  ],
  logistics: [
    { title: "Route optimisation", detail: "Smart routing can reduce fleet fuel consumption by 10–15%.", impact: "High impact" },
    { title: "Driver eco-training", detail: "Coaching on idling and acceleration lowers vehicle emissions.", impact: "Medium impact" },
    { title: "Fleet electrification pilot", detail: "Trial EVs on short urban routes to cut Scope 1 emissions.", impact: "Long term" },
  ],
  technology: [
    { title: "Green cloud regions", detail: "Move workloads to lower-carbon data-centre regions to cut Scope 3.", impact: "High impact" },
    { title: "Hybrid commuting policy", detail: "Encourage remote days to reduce employee commuting emissions.", impact: "Medium impact" },
    { title: "Cut business air travel", detail: "Default to virtual meetings for short engagements.", impact: "Medium impact" },
  ],
  manufacturing: [
    { title: "Heat recovery systems", detail: "Recover process heat to reduce electricity and fuel demand.", impact: "High impact" },
    { title: "Refrigerant leak audits", detail: "Fix HFC leaks — they carry very high global warming potential.", impact: "High impact" },
    { title: "Supplier engagement", detail: "Work with suppliers on lower-carbon inputs to cut Scope 3.", impact: "Long term" },
  ],
  hospitality: [
    { title: "Efficient cold storage", detail: "Upgrade refrigeration and seals to cut Scope 2 electricity.", impact: "High impact" },
    { title: "Biogas for kitchens", detail: "Switch canteen LPG to biogas where feasible.", impact: "Medium impact" },
    { title: "Water-saving fixtures", detail: "Low-flow fixtures reduce water-related emissions.", impact: "Quick win" },
  ],
};

export function getRecommendations(industryId: string): Recommendation[] {
  return INDUSTRY_RECOMMENDATIONS[industryId] ?? GENERIC_RECS;
}
