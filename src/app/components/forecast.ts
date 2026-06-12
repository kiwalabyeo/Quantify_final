import type { EmissionEntry } from "./store";
import type { SourceDef } from "./industry-config";
import { reductionFor } from "./ai-engine";

// ──────────────────────────────────────────────────────────────────────────
// Forecasting engine — projects from the user's logged-month run-rate.
// All numbers derive from real entries; no hardcoded trajectories.
// ──────────────────────────────────────────────────────────────────────────

const MONTH_ORDER = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_ABBR: Record<string, string> = { January: "Jan", February: "Feb", March: "Mar", April: "Apr", May: "May", June: "Jun", July: "Jul", August: "Aug", September: "Sep", October: "Oct", November: "Nov", December: "Dec" };

export interface ScenarioDef {
  id: string;
  name: string;
  color: string;
  /** Compounding annual reduction rate applied to the baseline (0 = flat). */
  rate: number;
}

export const SCENARIOS: ScenarioDef[] = [
  { id: "bau", name: "Business as Usual", color: "#9ca3af", rate: 0 },
  { id: "moderate", name: "Moderate (−10%/yr)", color: "#10b981", rate: 0.10 },
  { id: "aggressive", name: "Aggressive (−25%/yr)", color: "#6366f1", rate: 0.25 },
];

export function getScenario(id: string): ScenarioDef {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

export interface ForecastAnalysis {
  ytdTotal: number;
  monthsLogged: number;
  avgPerMonth: number;
  annualizedTotal: number;            // avgPerMonth × 12
  loggedMonths: string[];             // full month names, chronological
  monthlyActuals: Record<string, number>;
  topCategories: { name: string; annualized: number; scope: number }[];
}

export function analyzeForecast(entries: EmissionEntry[]): ForecastAnalysis {
  const monthlyActuals: Record<string, number> = {};
  const byCategory = new Map<string, { tco2e: number; scope: number }>();
  let ytdTotal = 0;

  entries.forEach((e) => {
    monthlyActuals[e.month] = (monthlyActuals[e.month] || 0) + e.tco2e;
    ytdTotal += e.tco2e;
    const c = byCategory.get(e.category) ?? { tco2e: 0, scope: e.scope };
    c.tco2e += e.tco2e;
    byCategory.set(e.category, c);
  });

  const loggedMonths = MONTH_ORDER.filter((m) => monthlyActuals[m] !== undefined);
  const monthsLogged = loggedMonths.length;
  const avgPerMonth = monthsLogged > 0 ? ytdTotal / monthsLogged : 0;
  const annualizedTotal = avgPerMonth * 12;

  // Annualize each category by the same run-rate factor so shares stay consistent
  const scaleToAnnual = monthsLogged > 0 ? 12 / monthsLogged : 0;
  const topCategories = Array.from(byCategory.entries())
    .map(([name, v]) => ({ name, annualized: v.tco2e * scaleToAnnual, scope: v.scope }))
    .sort((a, b) => b.annualized - a.annualized);

  return { ytdTotal, monthsLogged, avgPerMonth, annualizedTotal, loggedMonths, monthlyActuals, topCategories };
}

// ── Current-year monthly series ──
// Actual for logged months; remaining months projected at the run-rate, reduced
// by the scenario's pro-rated monthly reduction and the selected lever savings.
export interface MonthlyPoint { month: string; actual: number | null; projected: number | null; }

export function buildMonthlySeries(a: ForecastAnalysis, scenarioId: string, leverSavings: number): MonthlyPoint[] {
  const scenario = getScenario(scenarioId);
  const lastLoggedIdx = a.loggedMonths.length > 0 ? MONTH_ORDER.indexOf(a.loggedMonths[a.loggedMonths.length - 1]) : -1;
  // Per-month reduction for the projected tail: full-year scenario rate + levers, pro-rated to a month.
  const monthlyLeverCut = leverSavings / 12;
  const projectedBase = Math.max(0, a.avgPerMonth * (1 - scenario.rate) - monthlyLeverCut);

  return MONTH_ORDER.map((m, idx) => {
    const isLogged = a.monthlyActuals[m] !== undefined;
    const actual = isLogged ? +a.monthlyActuals[m].toFixed(2) : null;
    // Projected line connects from the last actual point forward
    let projected: number | null = null;
    if (idx === lastLoggedIdx) projected = actual; // anchor so the lines join
    else if (idx > lastLoggedIdx) projected = +projectedBase.toFixed(2);
    return { month: MONTH_ABBR[m], actual, projected };
  });
}

// ── 3-year annual outlook ──
export interface OutlookPoint { year: string; bau: number; scenario: number; }

export function buildAnnualOutlook(a: ForecastAnalysis, scenarioId: string, leverSavings: number, baseYear: number): OutlookPoint[] {
  const scenario = getScenario(scenarioId);
  const adjustedBase = Math.max(0, a.annualizedTotal - leverSavings);
  const points: OutlookPoint[] = [];
  for (let i = 0; i <= 3; i++) {
    const bau = a.annualizedTotal; // flat
    const scenarioVal = adjustedBase * Math.pow(1 - scenario.rate, i);
    points.push({ year: String(baseYear + i), bau: +bau.toFixed(1), scenario: +Math.max(0, scenarioVal).toFixed(1) });
  }
  return points;
}

// ── Auto-generated levers from the user's top sources ──
export interface Lever {
  id: string;
  name: string;
  sourceCategory: string;
  pct: number;        // fraction, e.g. 0.3
  savings: number;    // tCO₂e/yr
  detail: string;
  custom?: boolean;
}

const DEFAULT_LEVER_PCT = 0.3;

export function autoLevers(a: ForecastAnalysis, max = 4): Lever[] {
  return a.topCategories.slice(0, max).filter((c) => c.annualized > 0).map((c) => ({
    id: `auto_${c.name}`,
    name: `Reduce ${c.name}`,
    sourceCategory: c.name,
    pct: DEFAULT_LEVER_PCT,
    savings: c.annualized * DEFAULT_LEVER_PCT,
    detail: reductionFor(c.name),
  }));
}

/** Compute a custom lever's savings from a target source's annualized emissions. */
export function customLeverSavings(a: ForecastAnalysis, sourceLabel: string, pct: number): number {
  const cat = a.topCategories.find((c) => c.name === sourceLabel);
  return (cat?.annualized ?? 0) * pct;
}

export { MONTH_ABBR };
