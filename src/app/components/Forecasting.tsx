import { useState, useMemo } from "react";
import { motion } from "motion/react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { TrendingDown, Globe, Sparkles, Plus, X, Leaf } from "lucide-react";
import { useAppState } from "./store";
import { SOURCE_CATALOG, resolveSources, iconFor } from "./industry-config";
import {
  SCENARIOS, analyzeForecast, buildMonthlySeries, buildAnnualOutlook,
  autoLevers, customLeverSavings, type Lever,
} from "./forecast";

interface CustomLever { id: string; name: string; sourceCategory: string; pct: number; }

export function Forecasting() {
  const { entries, reportingYear, enabledSources, customSources } = useAppState();

  const [selectedScenario, setSelectedScenario] = useState("moderate");
  const [leverOn, setLeverOn] = useState<Record<string, boolean>>({});
  const [customLevers, setCustomLevers] = useState<CustomLever[]>([]);

  // Custom lever form
  const [showForm, setShowForm] = useState(false);
  const [clName, setClName] = useState("");
  const [clPct, setClPct] = useState("30");
  const [clSource, setClSource] = useState("");

  const analysis = useMemo(() => analyzeForecast(entries), [entries]);

  // Source options for custom levers (enabled + custom), by label
  const sourceOptions = useMemo(() => resolveSources(enabledSources, customSources), [enabledSources, customSources]);
  const iconForLabel = (label: string) =>
    iconFor([...SOURCE_CATALOG, ...customSources].find((s) => s.label === label)?.icon ?? "leaf");

  // Build the full lever list (auto + custom), recomputing savings live from data
  const levers: Lever[] = useMemo(() => {
    const auto = autoLevers(analysis);
    const custom: Lever[] = customLevers.map((cl) => ({
      id: cl.id,
      name: cl.name,
      sourceCategory: cl.sourceCategory,
      pct: cl.pct,
      savings: customLeverSavings(analysis, cl.sourceCategory, cl.pct),
      detail: `Targets ${cl.sourceCategory} · ${Math.round(cl.pct * 100)}% reduction`,
      custom: true,
    }));
    return [...auto, ...custom];
  }, [analysis, customLevers]);

  const activeLeverSavings = levers.reduce((s, l) => s + (leverOn[l.id] ? l.savings : 0), 0);

  const baseYear = parseInt(reportingYear) || new Date().getFullYear();
  const monthlySeries = useMemo(() => buildMonthlySeries(analysis, selectedScenario, activeLeverSavings), [analysis, selectedScenario, activeLeverSavings]);
  const outlook = useMemo(() => buildAnnualOutlook(analysis, selectedScenario, activeLeverSavings, baseYear), [analysis, selectedScenario, activeLeverSavings, baseYear]);

  const projectedWithLevers = Math.max(0, analysis.annualizedTotal - activeLeverSavings);
  const endOfHorizon = outlook[outlook.length - 1]?.scenario ?? 0;
  const reductionVsBau = analysis.annualizedTotal > 0 ? Math.round(((analysis.annualizedTotal - endOfHorizon) / analysis.annualizedTotal) * 100) : 0;

  const toggleLever = (id: string) => setLeverOn((p) => ({ ...p, [id]: !p[id] }));

  const addCustomLever = () => {
    const pct = parseFloat(clPct);
    if (!clName.trim() || !clSource || isNaN(pct) || pct <= 0) return;
    const id = `custom_${Date.now()}`;
    setCustomLevers((prev) => [...prev, { id, name: clName.trim(), sourceCategory: clSource, pct: pct / 100 }]);
    setLeverOn((p) => ({ ...p, [id]: true }));
    setClName(""); setClPct("30"); setClSource(""); setShowForm(false);
  };

  const removeCustomLever = (id: string) => {
    setCustomLevers((prev) => prev.filter((l) => l.id !== id));
    setLeverOn((p) => { const n = { ...p }; delete n[id]; return n; });
  };

  const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 1 });

  // ── Empty state ──
  if (analysis.monthsLogged === 0) {
    return (
      <div className="space-y-5">
        <p className="text-[12px] text-gray-400">Project your trajectory and model reductions</p>
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
            <TrendingDown size={22} className="text-emerald-500" />
          </div>
          <h3 className="text-[15px] text-gray-900" style={{ fontWeight: 600 }}>No data to forecast yet</h3>
          <p className="text-[12px] text-gray-500 mt-1.5 max-w-sm mx-auto">Log a few months of emissions in Data Entry and we'll project your year-end footprint and model reduction scenarios from your real run-rate.</p>
        </div>
      </div>
    );
  }

  const summaryCards = [
    { label: "Projected this year", value: fmt(analysis.annualizedTotal), unit: "tCO₂e", hint: `Run-rate from ${analysis.monthsLogged} mo`, color: "text-gray-900" },
    { label: "With selected levers", value: fmt(projectedWithLevers), unit: "tCO₂e", hint: `${levers.filter((l) => leverOn[l.id]).length} active`, color: "text-emerald-700" },
    { label: "Lever savings", value: `−${fmt(activeLeverSavings)}`, unit: "tCO₂e/yr", hint: "annual", color: "text-emerald-700" },
    { label: `By ${baseYear + 3}`, value: fmt(endOfHorizon), unit: "tCO₂e", hint: `${reductionVsBau}% vs BAU`, color: "text-indigo-700" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <p className="text-[12px] text-gray-400">Projected from your {analysis.monthsLogged}-month run-rate</p>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full text-[10px]" style={{ fontWeight: 500 }}>
          <Sparkles size={10} /> Data-driven
        </span>
        {analysis.monthsLogged === 1 && (
          <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full" style={{ fontWeight: 500 }}>Low confidence — 1 month</span>
        )}
      </div>

      {/* Scenario selector */}
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button key={s.id} onClick={() => setSelectedScenario(s.id)}
            className={`px-3 py-2 rounded-lg text-[12px] border transition-all ${selectedScenario === s.id ? "border-gray-900 bg-white shadow-sm" : "border-gray-200 bg-white hover:border-gray-300"}`}
            style={{ fontWeight: selectedScenario === s.id ? 600 : 400 }}>
            <span className="w-2 h-2 rounded-full inline-block mr-1.5" style={{ backgroundColor: s.color }} />
            {s.name}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summaryCards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider" style={{ fontWeight: 500 }}>{c.label}</p>
            <p className={`text-[22px] tracking-tight mt-1 ${c.color}`} style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>{c.value}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{c.unit} · {c.hint}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Current-year monthly projection */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>{baseYear} Monthly Projection</h3>
            <div className="flex gap-3">
              <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-2 h-2 rounded-full bg-gray-900" />Actual</span>
              <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-2 h-2 rounded-full bg-emerald-500" />Projected</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Line type="monotone" dataKey="actual" name="Actual" stroke="#111827" strokeWidth={2} dot={{ r: 3 }} connectNulls={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="projected" name="Projected" stroke="#10b981" strokeWidth={1.5} strokeDasharray="5 3" dot={false} connectNulls isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Reduction levers */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-[13px] text-gray-900 mb-3" style={{ fontWeight: 600 }}>Reduction Levers</h3>
          <div className="space-y-2">
            {levers.length === 0 && (
              <p className="text-[11px] text-gray-400">Log more sources to unlock reduction levers.</p>
            )}
            {levers.map((lever) => {
              const Icon = lever.custom ? Leaf : iconForLabel(lever.sourceCategory);
              const on = !!leverOn[lever.id];
              return (
                <div key={lever.id} className={`p-3 rounded-lg border transition-all ${on ? "border-emerald-200 bg-emerald-50/50" : "border-gray-200"}`}>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleLever(lever.id)}
                      className={`w-8 h-[18px] rounded-full transition-colors relative shrink-0 ${on ? "bg-emerald-500" : "bg-gray-300"}`}>
                      <span className={`absolute top-[2px] w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-all ${on ? "left-[16px]" : "left-[2px]"}`} />
                    </button>
                    <Icon size={13} className="text-gray-400 shrink-0" />
                    <p className="text-[11px] text-gray-800 flex-1 leading-tight" style={{ fontWeight: 500 }}>{lever.name}</p>
                    {lever.custom && (
                      <button onClick={() => removeCustomLever(lever.id)} className="text-gray-300 hover:text-red-500 shrink-0"><X size={12} /></button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 ml-10">
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded" style={{ fontWeight: 500 }}>−{fmt(lever.savings)} tCO₂e/yr</span>
                    <span className="text-[9px] text-gray-400">{Math.round(lever.pct * 100)}% cut</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 ml-10 leading-relaxed">{lever.detail}</p>
                </div>
              );
            })}
          </div>

          {/* Add custom lever */}
          {showForm ? (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-gray-700" style={{ fontWeight: 600 }}>Add custom lever</p>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={13} /></button>
              </div>
              <input value={clName} onChange={(e) => setClName(e.target.value)} placeholder="Lever name (e.g. Switch to solar)" className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
              <select value={clSource} onChange={(e) => setClSource(e.target.value)} className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] focus:outline-none">
                <option value="">Target source…</option>
                {sourceOptions.map((s) => <option key={s.id} value={s.label}>{s.label}</option>)}
              </select>
              <div className="flex items-center gap-2">
                <input value={clPct} onChange={(e) => setClPct(e.target.value)} type="number" placeholder="% reduction" className="flex-1 px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                <span className="text-[11px] text-gray-400">% cut</span>
              </div>
              <button onClick={addCustomLever} className="w-full py-1.5 bg-gray-900 text-white rounded-lg text-[11px] hover:bg-gray-800" style={{ fontWeight: 500 }}>Add Lever</button>
            </div>
          ) : (
            <button onClick={() => setShowForm(true)} className="mt-3 w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-[11px] text-gray-500 hover:border-emerald-400 hover:text-emerald-600 transition-all flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
              <Plus size={13} /> Add custom lever
            </button>
          )}

          {activeLeverSavings > 0 && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
              <p className="text-[10px] text-emerald-600 uppercase tracking-wider" style={{ fontWeight: 600 }}>Total Savings</p>
              <p className="text-[18px] text-emerald-700 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>
                −{fmt(activeLeverSavings)} <span className="text-[10px]" style={{ fontWeight: 500 }}>tCO₂e/yr</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3-year annual outlook */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>3-Year Outlook</h3>
          <div className="flex gap-3">
            <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-2 h-2 rounded-full bg-gray-300" />BAU</span>
            <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-2 h-2 rounded-full bg-emerald-500" />{SCENARIOS.find((s) => s.id === selectedScenario)?.name.split(" ")[0]} + levers</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={outlook} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="bau" name="BAU" fill="#d1d5db" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="scenario" name="Scenario + levers" fill="#10b981" radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-3 flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
          <Globe size={14} className="text-gray-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-gray-500 leading-relaxed">
            Under the <strong>{SCENARIOS.find((s) => s.id === selectedScenario)?.name}</strong> scenario{activeLeverSavings > 0 ? " with your selected levers" : ""}, projected emissions reach <strong>{fmt(endOfHorizon)} tCO₂e</strong> by {baseYear + 3} — a {reductionVsBau}% reduction versus business-as-usual ({fmt(analysis.annualizedTotal)} tCO₂e/yr).
          </p>
        </div>
      </div>
    </div>
  );
}
