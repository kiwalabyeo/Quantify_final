import type { EmissionEntry } from "./store";

// ──────────────────────────────────────────────────────────────────────────
// Deterministic "AI" engine.
// There is no LLM here — every insight and answer is computed directly from the
// user's emission entries so the numbers are always real and consistent.
// ──────────────────────────────────────────────────────────────────────────

const MONTH_ORDER = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export interface Insight {
  id: string;
  severity: "high" | "positive" | "info" | "warning";
  title: string;
  text: string;
  icon: string; // key resolved in the component: alert | trend-down | trend-up | bar | check | clock | leaf
}

export interface EngineContext {
  companyName?: string;
  reportingYear?: string;
  employeeCount?: number;
}

interface CategoryAgg { name: string; scope: number; tco2e: number; units: number; unitLabel: string; months: Record<string, number>; }

interface Analysis {
  total: number;
  s1: number; s2: number; s3: number;
  hasScope3: boolean;
  categories: CategoryAgg[];      // sorted desc by tco2e
  monthlyTotals: { month: string; total: number }[]; // chronological
  monthsCovered: number;
  verified: number; pending: number; flagged: number;
  count: number;
}

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 1 });
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

function analyze(entries: EmissionEntry[]): Analysis {
  const catMap = new Map<string, CategoryAgg>();
  const monthMap: Record<string, number> = {};
  let s1 = 0, s2 = 0, s3 = 0, verified = 0, pending = 0, flagged = 0;

  entries.forEach((e) => {
    if (e.scope === 1) s1 += e.tco2e; else if (e.scope === 2) s2 += e.tco2e; else s3 += e.tco2e;
    if (e.status === "verified") verified++; else if (e.status === "pending") pending++; else flagged++;

    const agg = catMap.get(e.category) ?? { name: e.category, scope: e.scope, tco2e: 0, units: 0, unitLabel: e.unitLabel, months: {} };
    agg.tco2e += e.tco2e;
    agg.units += e.units;
    agg.months[e.month] = (agg.months[e.month] || 0) + e.tco2e;
    catMap.set(e.category, agg);

    monthMap[e.month] = (monthMap[e.month] || 0) + e.tco2e;
  });

  const total = s1 + s2 + s3;
  const categories = Array.from(catMap.values()).sort((a, b) => b.tco2e - a.tco2e);
  const monthlyTotals = MONTH_ORDER.filter((m) => monthMap[m] !== undefined).map((m) => ({ month: m, total: monthMap[m] }));

  return {
    total, s1, s2, s3, hasScope3: s3 > 0,
    categories, monthlyTotals,
    monthsCovered: monthlyTotals.length,
    verified, pending, flagged, count: entries.length,
  };
}

// Find the most significant monthly anomaly (a month well above a category's own average).
function findAnomaly(a: Analysis): { category: string; month: string; value: number; avg: number; deviation: number } | null {
  let best: { category: string; month: string; value: number; avg: number; deviation: number } | null = null;
  a.categories.forEach((c) => {
    const months = Object.entries(c.months);
    if (months.length < 3) return; // need a few months to judge "normal"
    const values = months.map(([, v]) => v);
    const mean = values.reduce((s, v) => s + v, 0) / values.length;
    if (mean <= 0) return;
    months.forEach(([month, value]) => {
      const deviation = (value - mean) / mean;
      if (deviation > 0.3 && (!best || deviation > best.deviation)) {
        best = { category: c.name, month, value, avg: mean, deviation };
      }
    });
  });
  return best;
}

// Reduction suggestion tied to a specific source category.
export function reductionFor(category: string): string {
  const c = category.toLowerCase();
  if (/(electric|umeme|grid|cold storage|heating|cooling)/.test(c)) return "Installing solar PV could offset 30–40% of this grid load.";
  if (/(solar)/.test(c)) return "You're already on solar — focus reductions on your next-largest source.";
  if (/(diesel|generator|petrol|tractor|harvester|irrigation)/.test(c)) return "Optimise run schedules and consider solar alternatives to cut fuel burn.";
  if (/(vehicle|fleet)/.test(c)) return "Route optimisation and driver eco-training typically cut this 10–15%.";
  if (/(livestock)/.test(c)) return "Improving feed efficiency reduces enteric methane per head.";
  if (/(fertil)/.test(c)) return "Precision/targeted application can cut these emissions by up to 25%.";
  if (/(lpg|charcoal|cooking|biomass)/.test(c)) return "Switching to biogas where feasible lowers these emissions.";
  if (/(waste)/.test(c)) return "Segregation and recycling reduce landfill-related emissions.";
  if (/(travel|commut)/.test(c)) return "Hybrid-work and virtual-meeting policies reduce this materially.";
  if (/(cloud|server)/.test(c)) return "Shifting workloads to lower-carbon cloud regions helps cut this.";
  if (/(water)/.test(c)) return "Low-flow fixtures and leak fixes reduce water-related emissions.";
  if (/(packaging)/.test(c)) return "Lighter and recycled packaging lowers this footprint.";
  return "Review this source for efficiency opportunities.";
}

// ──────────────────────────────────────────────────────────────────────────
// Insight cards — only emitted when the data actually supports them.
// ──────────────────────────────────────────────────────────────────────────
export function computeInsights(entries: EmissionEntry[], ctx: EngineContext = {}): Insight[] {
  const a = analyze(entries);
  const out: Insight[] = [];
  if (a.count === 0) {
    return [{
      id: "empty", severity: "info", icon: "bar",
      title: "No data yet",
      text: "Log your emission entries in Data Entry and insights about your footprint will appear here automatically.",
    }];
  }

  // 1. Biggest source
  const top = a.categories[0];
  if (top) {
    out.push({
      id: "top", severity: "info", icon: "bar",
      title: `${top.name} is your largest source`,
      text: `It accounts for ${fmt(top.tco2e)} tCO₂e — ${pct(top.tco2e, a.total)}% of your tracked total. ${reductionFor(top.name)}`,
    });
  }

  // 2. Anomaly
  const anomaly = findAnomaly(a);
  if (anomaly) {
    out.push({
      id: "anomaly", severity: "high", icon: "alert",
      title: `${anomaly.category} spike in ${anomaly.month}`,
      text: `${anomaly.month} was ${Math.round(anomaly.deviation * 100)}% above this source's average (${fmt(anomaly.value)} vs ${fmt(anomaly.avg)} tCO₂e). Worth verifying the data.`,
    });
  }

  // 3. Trend across covered months
  if (a.monthlyTotals.length >= 2) {
    const first = a.monthlyTotals[0];
    const last = a.monthlyTotals[a.monthlyTotals.length - 1];
    if (first.total > 0) {
      const change = (last.total - first.total) / first.total;
      if (Math.abs(change) >= 0.05) {
        const down = change < 0;
        out.push({
          id: "trend", severity: down ? "positive" : "warning", icon: down ? "trend-down" : "trend-up",
          title: down ? "Emissions trending down" : "Emissions trending up",
          text: `Your monthly total went from ${fmt(first.total)} tCO₂e in ${first.month} to ${fmt(last.total)} tCO₂e in ${last.month} — a ${Math.abs(Math.round(change * 100))}% ${down ? "decrease" : "increase"}.`,
        });
      }
    }
  }

  // 4. Verification / readiness
  if (a.flagged > 0) {
    out.push({
      id: "flagged", severity: "warning", icon: "clock",
      title: `${a.flagged} ${a.flagged === 1 ? "entry needs" : "entries need"} review`,
      text: `You have ${a.flagged} flagged ${a.flagged === 1 ? "entry" : "entries"} and ${a.pending} pending. Verify them to improve your carbon-readiness score and report accuracy.`,
    });
  } else if (a.monthsCovered < 12) {
    out.push({
      id: "coverage", severity: "info", icon: "clock",
      title: `${a.monthsCovered} of 12 months logged`,
      text: `Add the remaining ${12 - a.monthsCovered} months of data to produce a complete, NEMA-ready annual inventory.`,
    });
  }

  // 5. Intensity (needs headcount)
  if (ctx.employeeCount && ctx.employeeCount > 0) {
    const intensity = a.total / ctx.employeeCount;
    out.push({
      id: "intensity", severity: "info", icon: "leaf",
      title: "Emission intensity",
      text: `Your footprint is ${intensity.toFixed(2)} tCO₂e per employee across ${a.count} entries.`,
    });
  }

  return out;
}

// ──────────────────────────────────────────────────────────────────────────
// Question answering — keyword intent matched, answered from real numbers.
// ──────────────────────────────────────────────────────────────────────────
export function answerQuestion(question: string, entries: EmissionEntry[], ctx: EngineContext = {}): string {
  const a = analyze(entries);
  const q = question.toLowerCase();

  if (a.count === 0) {
    return "You haven't logged any emissions yet. Head to Data Entry to add your first entries, then I can analyse your footprint here.";
  }

  // Biggest / top source
  if (/(biggest|largest|top|highest|main|worst)/.test(q)) {
    const top = a.categories[0];
    const second = a.categories[1];
    return `Your biggest source is ${top.name} at ${fmt(top.tco2e)} tCO₂e (${pct(top.tco2e, a.total)}% of total)${second ? `, followed by ${second.name} at ${fmt(second.tco2e)} tCO₂e` : ""}. ${reductionFor(top.name)}`;
  }

  // Reduce / save
  if (/(reduce|lower|cut|save|improve|decrease)/.test(q)) {
    const tops = a.categories.slice(0, 3);
    const lines = tops.map((c, i) => `${i + 1}) ${c.name} (${fmt(c.tco2e)} tCO₂e): ${reductionFor(c.name)}`);
    return `Based on your data, focus on your largest sources first:\n${lines.join("\n")}`;
  }

  // Scope breakdown
  if (/(scope)/.test(q)) {
    let s = `Scope 1 (direct): ${fmt(a.s1)} tCO₂e (${pct(a.s1, a.total)}%). Scope 2 (electricity): ${fmt(a.s2)} tCO₂e (${pct(a.s2, a.total)}%).`;
    if (a.hasScope3) s += ` Scope 3 (indirect): ${fmt(a.s3)} tCO₂e (${pct(a.s3, a.total)}%).`;
    return s;
  }

  // Trend / change
  if (/(trend|change|increase|decrease|going|over time|month)/.test(q)) {
    if (a.monthlyTotals.length < 2) return "I need at least two months of data to show a trend. Log more entries to unlock this.";
    const first = a.monthlyTotals[0];
    const last = a.monthlyTotals[a.monthlyTotals.length - 1];
    const change = first.total > 0 ? Math.round(((last.total - first.total) / first.total) * 100) : 0;
    const anomaly = findAnomaly(a);
    let s = `From ${first.month} (${fmt(first.total)} tCO₂e) to ${last.month} (${fmt(last.total)} tCO₂e), your emissions ${change <= 0 ? "fell" : "rose"} ${Math.abs(change)}%.`;
    if (anomaly) s += ` Note: ${anomaly.category} spiked in ${anomaly.month} (${Math.round(anomaly.deviation * 100)}% above its average).`;
    return s;
  }

  // Anomaly / spike
  if (/(anomaly|spike|surge|unusual|outlier|flag)/.test(q)) {
    const anomaly = findAnomaly(a);
    if (!anomaly) return "No significant anomalies detected — your monthly figures are fairly consistent across sources.";
    return `${anomaly.category} in ${anomaly.month} was ${Math.round(anomaly.deviation * 100)}% above its average (${fmt(anomaly.value)} vs ${fmt(anomaly.avg)} tCO₂e). I'd verify that entry.`;
  }

  // NEMA / readiness / compliance
  if (/(nema|deadline|compliance|report|ready|audit)/.test(q)) {
    return `You've logged ${a.monthsCovered} of 12 months (${a.count} entries: ${a.verified} verified, ${a.pending} pending, ${a.flagged} flagged). ${a.monthsCovered >= 12 && a.flagged === 0 ? "You're in good shape for a NEMA submission." : `Complete the remaining ${Math.max(0, 12 - a.monthsCovered)} months and clear pending/flagged entries to be submission-ready.`}`;
  }

  // Intensity
  if (/(intensity|per employee|per head|benchmark)/.test(q)) {
    if (!ctx.employeeCount) return `Your total tracked footprint is ${fmt(a.total)} tCO₂e. Set your employee count in Settings to see intensity per employee.`;
    return `Your emission intensity is ${(a.total / ctx.employeeCount).toFixed(2)} tCO₂e per employee (${fmt(a.total)} tCO₂e ÷ ${ctx.employeeCount} employees).`;
  }

  // Cost / solar
  if (/(cost|solar|payback|invest|price)/.test(q)) {
    const elec = a.categories.find((c) => /(electric|umeme|grid)/i.test(c.name));
    if (elec) {
      return `Your grid electricity accounts for ${fmt(elec.tco2e)} tCO₂e. A rooftop solar system could offset roughly 30–40% of that (~${fmt(elec.tco2e * 0.35)} tCO₂e), typically with a 3–4 year payback in Uganda.`;
    }
    return `Solar mainly helps with Scope 2. Your current Scope 2 total is ${fmt(a.s2)} tCO₂e — a system could offset around ${fmt(a.s2 * 0.35)} tCO₂e of that.`;
  }

  // Default summary
  const top = a.categories[0];
  return `Your tracked footprint is ${fmt(a.total)} tCO₂e across ${a.count} entries and ${a.monthsCovered} month(s). Scope 1 is ${fmt(a.s1)} tCO₂e, Scope 2 is ${fmt(a.s2)} tCO₂e${a.hasScope3 ? `, Scope 3 is ${fmt(a.s3)} tCO₂e` : ""}.${top ? ` Your largest source is ${top.name} (${pct(top.tco2e, a.total)}%).` : ""}`;
}
