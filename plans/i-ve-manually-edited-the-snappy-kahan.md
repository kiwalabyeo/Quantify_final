# Data-Driven Forecasting

## Context
The Forecasting page (`src/app/components/Forecasting.tsx`) is entirely hardcoded — static `projectionData` (fixed quarters across 2023–25), a fixed `levers` array, and scenario lines disconnected from the user's real emissions. This is inconsistent with the rest of the app, which we've made fully data-driven (dynamic Reports, personalized Dashboard, and the deterministic `ai-engine.ts` insights). The goal: forecasts and levers computed from the user's actual logged entries, so projections, savings, and reduction actions are real and consistent with the dashboard/reports.

### Decisions locked with the user
- **Horizon/granularity**: project the **current year to year-end from the logged-month run-rate**, AND show a **3-year annual outlook** under each scenario.
- **Levers**: **auto-generate from the user's actual top sources** (savings tied to each source's emissions) **plus an "add custom lever"** option (name + % reduction + target source).

## Approach

### New file: `src/app/components/forecast.ts` (pure helpers)
Reuses `reductionFor` from `./ai-engine` and types from `./store` / `./industry-config`. No backend changes.
- `analyzeForecast(entries)` → `{ ytdTotal, monthsLogged, avgPerMonth, annualizedTotal (= avgPerMonth × 12), monthlyActuals: Record<month, tCO₂e>, topCategories: {name, annualized}[] }`. Run-rate model: `avgPerMonth = ytdTotal / monthsLogged`; treat all entries as the reporting year (documented assumption).
- `buildMonthlySeries(analysis, scenario, leverSavings)` → 12 rows `{ month, actual|null, projected }`: actual for logged months; remaining months projected at the run-rate, reduced by the scenario's monthly trajectory and the selected levers' pro-rated savings.
- `buildAnnualOutlook(analysis, scenario, leverSavings)` → 4 rows (current year + next 3): BAU flat at `annualizedTotal`; scenarios compound a yearly reduction; selected levers subtract structural annual savings (floored at 0).
- `autoLevers(analysis, customSources)` → levers from the top ~4 categories: `{ id, name, sourceCategory, pct (default 30%), savings = annualizedCategory × pct, detail: reductionFor(category) }`.
- `SCENARIOS` constants: `bau` (0%/yr), `moderate` (−10%/yr), `aggressive` (−25%/yr).

### Rewrite: `src/app/components/Forecasting.tsx`
Consumes `useAppState()` (`entries`, `reportingYear`, `employeeCount`, `enabledSources`, `customSources`, `industry`) + the helpers.
- **Scenario selector** (BAU / Moderate / Aggressive) — drives both charts.
- **Summary cards**: projected year-end (run-rate), projected with selected scenario + levers, total annual lever savings, and % reduction vs BAU.
- **Current-year monthly chart** (recharts `LineChart`/`Area`): actual line for logged months + projected line for the rest under the active scenario & levers.
- **3-year annual outlook chart**: BAU vs selected scenario, lowered by active levers.
- **Reduction Levers panel**: auto-generated levers (toggle on/off, each shows real `−X tCO₂e/yr` from the user's data + `reductionFor` advice and a source icon via `iconFor`); plus an **Add custom lever** form (name, % reduction, target source from `resolveSources(enabledSources, customSources)`); savings recompute live. Custom levers are kept in component state (ephemeral what-if), matching the scenario-tool nature.
- **Low/empty-data state**: if `monthsLogged === 0`, show guidance to log entries; if 1 month, render but note low confidence.

## Reuse
- `reductionFor` — `src/app/components/ai-engine.ts`
- `resolveSources`, `iconFor` — `src/app/components/industry-config.ts`
- `useAppState` selectors — `src/app/components/store.tsx`

## Verification
1. New user / no data → Forecasting shows the guidance/empty state.
2. Log several months across a couple of sources → projected year-end ≈ run-rate (avg/month × 12); summary cards match.
3. Toggle auto levers → projection lines bend down; total savings card reflects the real per-source numbers; switching BAU↔Moderate↔Aggressive changes the 3-year outlook.
4. Add a custom lever (e.g. "Switch to solar", 40%, Electricity) → appears in the list, savings computed from that source's annualized emissions, projection updates.
5. Cross-check that the projected/annualized total is consistent with the Dashboard KPIs and Reports' annual projection.
6. Mobile responsiveness (stacked charts + levers).

---

# Industry-Specific Onboarding & Personalized Dashboard

## Context

Quantify AI is being prepped for launch. Today the onboarding flow is cosmetic — its company/sector/source inputs are **not even wired to the store** (`Onboarding.tsx` only calls `setOnboarded(true)`), and every user gets the same fixed dashboard. The product owner wants the app to feel tailored: pick an industry, choose the emission sources relevant to that business, and get a dashboard + data-entry experience built around those choices. The emission catalog is currently hardcoded inline in `DataEntry.tsx` (6 sources, Scope 1 & 2 only) and there is no notion of "industry" or "enabled sources" anywhere in state.

**Goal:** Add industry selection + per-industry emission-source selection to onboarding, persist those choices, and render a modular, personalized dashboard that only shows widgets relevant to the selected sources — while preserving all existing calculations, reports, navigation, and the GHG engine.

### Decisions locked with the user
- **Scope 3** = *Onboarding + Dashboard only*. Scope 3 sources become selectable/trackable and appear on the personalized dashboard and in Data Entry, but the **Reports/GHG inventory engine stays Scope 1 & 2** (`Reports.tsx` already computes `total = s1Total + s2Total`, so percentages are safe — Scope 3 entries are simply excluded from the formal report).
- **Custom sources** = user supplies a **factor + unit** at creation time; tCO₂e auto-calculates exactly like built-ins (`units × factor ÷ 1000`).

## Approach

A central config module becomes the single source of truth for industries and the emission-source catalog. The store gains `industry`, `enabledSources`, and `customSources` (persisted via the existing settings object — **no server change needed**, the `/settings` route stores arbitrary JSON). Onboarding, Data Entry, Settings, and the Dashboard all read from this config + state.

### 1. New file: `src/app/components/industry-config.ts`
Single source of truth.
- `SourceDef { id, label, scope: 1|2|3, unit, factor, factorLabel, icon }`.
- `SOURCE_CATALOG: SourceDef[]` — **must preserve the existing 6 ids** (`electricity, diesel, vehicles, lpg, charcoal, waste`) with their current factors/units so existing entries keep mapping, **plus** the new sources from the spec: Scope 1 (tractors, harvesters, irrigation pumps, generators, livestock, refrigeration leaks), Scope 2 (solar, purchased heating/cooling, cold storage), Scope 3 (employee commuting, business travel, fertilizer production, feed production, transport of goods, packaging, water usage, supplier emissions, cloud/server, office waste). Each gets a reasonable Uganda-context factor + unit.
- `INDUSTRIES: IndustryDef[]` — the 10 industries (Agriculture, Manufacturing, Retail, Logistics & Transportation, Hospitality, Construction, Healthcare, Education, Technology & Offices, Other), each with `recommended: string[]` (source ids to pre-enable) and `metrics: string[]` (which metric cards the dashboard prioritizes).
- Helpers: `getSource(id)`, `getRecommendedSources(industryId)`, `groupByScope(ids)`, and an `iconFor(key)` map (string → lucide component) reused by Onboarding/DataEntry/Dashboard.

### 2. New file: `src/app/components/dashboard-insights.ts`
- Industry-specific metric definitions (label, icon, which source ids feed it) and a templated **AI Recommendations / Reduction Opportunities** list keyed by industry. Pure data + small compute helpers, consumed by the Dashboard.

### 3. `src/app/components/store.tsx`
- Extend `EmissionEntry.scope` → `1 | 2 | 3`.
- Add to `AppState` + provider: `industry: string`, `enabledSources: string[]`, `customSources: SourceDef[]`, `scope3Total: number`, and setters `setIndustry`, `toggleSource(id)`, `setEnabledSources(ids)`, `addCustomSource(def)`, `removeCustomSource(id)`.
- Compute `scope3Total` (entries where `scope === 3`).
- Include the new fields in the persisted `settings` object (`saveSettings`), the localStorage hydration, and the backend-load mapping in `onAuthStateChange` (mirror how `companyName`/`sector` are handled).
- **Fallback:** when `enabledSources` is empty (returning/legacy users), treat the built-in catalog sources as enabled so Data Entry/Dashboard are never empty. Set `sector = industry name` on selection for backward compat with Reports/Settings.

### 4. `src/app/components/Onboarding.tsx` (redesign, keep branding/stepper style)
Steps: **Company Info** (wire name/district/employees to state — currently unwired) → **Select Industry** (grid of the 10) → **Emission Sources** (recommended sources for the chosen industry, grouped **Scope 1 / Scope 2 / Scope 3**, recommended ones pre-checked, enable/disable, plus **"+ Add custom source"** with label/scope/unit/factor) → **Confirm** (summary). On complete, persist company info, `industry`, `enabledSources`, `customSources`, then `setOnboarded(true)` and navigate as today.

### 5. `src/app/components/Dashboard.tsx` (modularize + personalize)
Refactor the fixed layout into sections driven by `enabledSources` + `industry`:
- **Carbon Footprint Overview** — Total + Scope 1 + Scope 2 KPIs, plus a **Scope 3** KPI when any Scope 3 source/entry is active.
- **Industry-Specific Metrics** — row of cards from the industry's `metrics` (e.g. Agriculture → Fuel, Fertilizer, Livestock, Water, Electricity; Logistics → Fleet fuel, Vehicle emissions, Transport; Office → Electricity, Commuting, Business travel, Cloud), each computed from matching entries; **cards hidden when their source isn't enabled**.
- **Scope 1 / 2 / 3 summaries**, **Emission Trends** (add a Scope 3 series when present), **By Source** pie (limited to enabled sources), **AI Recommendations / Reduction Opportunities** (industry-tailored), **Recent Activity**. Keep the existing AI chat panel, period selector, readiness score, and status bar.

### 6. `src/app/components/DataEntry.tsx`
- Replace the inline `categories` array with the catalog filtered to **enabled + custom** sources (from store/config).
- Add **Scope 3** to the scope filter (`all | 1 | 2 | 3`) and allow logging Scope 3 entries. tCO₂e math is unchanged.

### 7. `src/app/components/Settings.tsx`
- Add an **"Industry & Emission Sources"** Section: change industry (re-suggests sources), enable/disable sources grouped by scope, add/remove custom sources — all wired to the new store setters. Existing sections untouched.

### 8. Guard rails in existing pages
- `Reports.tsx` — no engine change; confirm Scope-3 entries stay excluded (already `total = s1+s2`). Leave the "Scope 1 & 2" framing as-is.
- `Emissions.tsx` — fix `Emissions.tsx:27` (the `else` branch currently lumps **any** non-Scope-1 entry into Scope 2, which would miscount Scope 3). Add explicit Scope 3 handling to the scope filter, KPI row, and trend chart so Scope 3 entries display correctly.

## Files
- **New:** `src/app/components/industry-config.ts`, `src/app/components/dashboard-insights.ts`
- **Modify:** `store.tsx`, `Onboarding.tsx`, `Dashboard.tsx`, `DataEntry.tsx`, `Settings.tsx`, `Emissions.tsx` (small Scope-3 guard in `Reports.tsx` only if needed)
- **No server/backend changes** — settings persist through the existing `/settings` KV route.

## Verification
Run the app (dev server is already running — use the preview surface, not localhost) and:
1. Sign up a new user → onboarding: pick **Agriculture**, confirm recommended sources are pre-checked and grouped by Scope 1/2/3, add a custom source (e.g. "Borehole pump diesel", Scope 1, litres, factor), finish.
2. Dashboard shows Agriculture-specific metric cards + a Scope 3 KPI; widgets for non-enabled sources are hidden.
3. Data Entry: only enabled + custom sources are selectable (incl. Scope 3); log a Scope 1, a Scope 2, and a Scope 3 entry; verify tCO₂e = units × factor ÷ 1000.
4. Settings → Industry & Emission Sources: switch industry, toggle a source off/on, add a custom source; confirm the dashboard updates.
5. Reports: with a Scope 3 entry present, confirm S1/S2 percentages and totals are unchanged (Scope 3 excluded).
6. Repeat onboarding as **Logistics** and **Technology & Offices** to confirm the dashboards differ.
7. Check mobile responsiveness (collapsing sidebar, stacked KPI/metric grids).
