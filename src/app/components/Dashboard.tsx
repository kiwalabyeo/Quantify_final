import { useState, useMemo } from "react";
import { useAppState } from "./store";
import { motion, AnimatePresence } from "motion/react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import { Globe, Flame, Zap, ArrowDownRight, ArrowUpRight, ChevronRight, Sparkles, Send, X, Shield, CheckCircle2, Clock, Cloud, Database, Loader2, Lightbulb, Layers } from "lucide-react";
import { Link } from "react-router";
import { getIndustry, resolveSources, iconFor } from "./industry-config";
import { METRIC_DEFS, metricValue, getRecommendations, type Recommendation } from "./dashboard-insights";
import { answerQuestion, reductionFor } from "./ai-engine";

const periods = ["Q1", "Q2", "H1"];

export function Dashboard() {
  const {
    entries, companyName, reportingYear, employeeCount, dataLoading, lastSynced,
    syncStatus, userName, industry, enabledSources, customSources,
  } = useAppState();
  const [period, setPeriod] = useState("H1");
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "ai"; text: string }[]>([]);

  const monthOrder = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthAbbr: Record<string, string> = { January: "Jan", February: "Feb", March: "Mar", April: "Apr", May: "May", June: "Jun", July: "Jul", August: "Aug", September: "Sep", October: "Oct", November: "Nov", December: "Dec" };

  const industryDef = getIndustry(industry);
  const enabledDefs = useMemo(() => resolveSources(enabledSources, customSources), [enabledSources, customSources]);
  const hasScope3 = enabledDefs.some((s) => s.scope === 3) || entries.some((e) => e.scope === 3);

  const filteredEntries = useMemo(() => {
    const monthFilter: Record<string, number[]> = {
      "Q1": [0, 1, 2], "Q2": [3, 4, 5], "H1": [0, 1, 2, 3, 4, 5],
    };
    const allowed = monthFilter[period] || monthFilter["H1"];
    return entries.filter((e) => allowed.includes(monthOrder.indexOf(e.month)));
  }, [entries, period]);

  const periodTotal = filteredEntries.reduce((s, e) => s + e.tco2e, 0);
  const periodScope1 = filteredEntries.filter((e) => e.scope === 1).reduce((s, e) => s + e.tco2e, 0);
  const periodScope2 = filteredEntries.filter((e) => e.scope === 2).reduce((s, e) => s + e.tco2e, 0);
  const periodScope3 = filteredEntries.filter((e) => e.scope === 3).reduce((s, e) => s + e.tco2e, 0);

  const trendData = useMemo(() => {
    const byMonth: Record<string, { scope1: number; scope2: number; scope3: number }> = {};
    filteredEntries.forEach((e) => {
      if (!byMonth[e.month]) byMonth[e.month] = { scope1: 0, scope2: 0, scope3: 0 };
      if (e.scope === 1) byMonth[e.month].scope1 += e.tco2e;
      else if (e.scope === 2) byMonth[e.month].scope2 += e.tco2e;
      else byMonth[e.month].scope3 += e.tco2e;
    });
    return monthOrder.filter((m) => byMonth[m]).map((m) => ({
      month: monthAbbr[m],
      scope1: +byMonth[m].scope1.toFixed(2),
      scope2: +byMonth[m].scope2.toFixed(2),
      scope3: +byMonth[m].scope3.toFixed(2),
    }));
  }, [filteredEntries]);

  const sourceData = useMemo(() => {
    const byCategory: Record<string, number> = {};
    filteredEntries.forEach((e) => { byCategory[e.category] = (byCategory[e.category] || 0) + e.tco2e; });
    return Object.entries(byCategory)
      .map(([name, value]) => ({ name: name.split(" ")[0], value: +value.toFixed(2) }))
      .sort((a, b) => b.value - a.value);
  }, [filteredEntries]);

  const COLORS = ["#10b981", "#f59e0b", "#6366f1", "#06b6d4", "#ec4899", "#8b5cf6"];

  const kpis = [
    { label: "Total Emissions", value: periodTotal.toFixed(1), unit: "tCO₂e", icon: Globe, change: "-8.3%", positive: true, bg: "bg-emerald-50", iconColor: "text-emerald-600" },
    { label: "Scope 1", value: periodScope1.toFixed(1), unit: "tCO₂e", icon: Flame, change: "+2.1%", positive: false, bg: "bg-amber-50", iconColor: "text-amber-600" },
    { label: "Scope 2", value: periodScope2.toFixed(1), unit: "tCO₂e", icon: Zap, change: "-14.6%", positive: true, bg: "bg-blue-50", iconColor: "text-blue-600" },
    ...(hasScope3 ? [{ label: "Scope 3", value: periodScope3.toFixed(1), unit: "tCO₂e", icon: Layers, change: "—", positive: true, bg: "bg-indigo-50", iconColor: "text-indigo-600" }] : []),
  ];

  // Industry-specific metric cards — only show metrics whose sources are enabled
  const metricCards = useMemo(() => {
    const keys = industryDef?.metrics ?? [];
    return keys
      .map((k) => METRIC_DEFS[k])
      .filter((m): m is NonNullable<typeof m> => !!m && m.sourceIds.some((id) => enabledSources.includes(id)))
      .map((m) => ({ ...m, value: metricValue(m, filteredEntries) }));
  }, [industryDef, enabledSources, filteredEntries]);

  // Data-driven reduction opportunities: derive from the user's actual top
  // sources; fall back to industry best-practice templates when there's no data.
  const recommendations: Recommendation[] = useMemo(() => {
    const byCategory: Record<string, number> = {};
    entries.forEach((e) => { byCategory[e.category] = (byCategory[e.category] || 0) + e.tco2e; });
    const ranked = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const grandTotal = ranked.reduce((s, [, v]) => s + v, 0);
    if (ranked.length === 0) return getRecommendations(industry);
    return ranked.slice(0, 3).map(([cat, val]) => {
      const share = grandTotal > 0 ? Math.round((val / grandTotal) * 100) : 0;
      return {
        title: cat,
        detail: `${val.toFixed(1)} tCO₂e (${share}% of total). ${reductionFor(cat)}`,
        impact: share >= 40 ? "High impact" : share >= 15 ? "Medium impact" : "Quick win",
      };
    });
  }, [entries, industry]);

  // Carbon readiness score
  const verifiedCount = entries.filter((e) => e.status === "verified").length;
  const totalEntries = entries.length;
  const dataCompleteness = Math.min(100, Math.round((totalEntries / 24) * 100));
  const verificationRate = totalEntries > 0 ? Math.round((verifiedCount / totalEntries) * 100) : 0;
  const monthsCovered = new Set(entries.map((e) => e.month)).size;
  const monthsCoveredPct = Math.round((monthsCovered / 12) * 100);
  const readinessScore = Math.round((dataCompleteness * 0.3 + verificationRate * 0.4 + monthsCoveredPct * 0.3));

  const readinessItems = [
    { label: "Data completeness", value: dataCompleteness, icon: CheckCircle2, color: dataCompleteness >= 70 ? "text-emerald-600" : "text-amber-600", barColor: dataCompleteness >= 70 ? "bg-emerald-500" : "bg-amber-500" },
    { label: "Verification rate", value: verificationRate, icon: Shield, color: verificationRate >= 70 ? "text-emerald-600" : "text-amber-600", barColor: verificationRate >= 70 ? "bg-emerald-500" : "bg-amber-500" },
    { label: "Months covered", value: monthsCoveredPct, icon: Clock, color: monthsCoveredPct >= 70 ? "text-emerald-600" : "text-amber-600", barColor: monthsCoveredPct >= 70 ? "bg-emerald-500" : "bg-amber-500" },
  ];

  const handleAiSend = () => {
    if (!aiInput.trim()) return;
    const response = answerQuestion(aiInput, entries, { employeeCount, companyName, reportingYear });
    setAiMessages((prev) => [...prev, { role: "user", text: aiInput }, { role: "ai", text: response }]);
    setAiInput("");
  };

  const impactColor = (impact: string) =>
    impact.includes("High") ? "bg-emerald-50 text-emerald-600"
      : impact.includes("Medium") ? "bg-amber-50 text-amber-600"
        : impact.includes("Quick") ? "bg-blue-50 text-blue-600"
          : "bg-gray-100 text-gray-500";

  return (
    <div className="space-y-5">
      {/* Data loading overlay */}
      {dataLoading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-center gap-3">
          <Loader2 size={18} className="animate-spin text-emerald-500" />
          <span className="text-[13px] text-gray-500">Loading your data from the cloud...</span>
        </motion.div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] text-gray-900 mb-0.5" style={{ fontWeight: 600 }}>
            Welcome back{userName ? `, ${userName.split(" ")[0]}` : ""}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[12px] text-gray-400">{companyName} · {reportingYear}</p>
            {industryDef && (
              <span className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full" style={{ fontWeight: 500 }}>{industryDef.icon} {industryDef.name}</span>
            )}
            {lastSynced && (
              <span className="flex items-center gap-1 text-[10px] text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded-full" style={{ fontWeight: 500 }}>
                <Cloud size={9} /> Synced
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setAiOpen(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-lg text-[12px] hover:bg-indigo-100 transition-colors" style={{ fontWeight: 500 }}>
            <Sparkles size={13} /> Ask AI
          </button>
          <div className="flex bg-white rounded-lg border border-gray-200 p-0.5">
            {periods.map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1 rounded-md text-[12px] transition-all ${period === p ? "bg-gray-900 text-white" : "text-gray-500 hover:text-gray-700"}`} style={{ fontWeight: period === p ? 600 : 400 }}>{p}</button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Chat Panel */}
      <AnimatePresence>
        {aiOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-white rounded-xl border border-indigo-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-indigo-100 flex items-center justify-between bg-indigo-50/50">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-indigo-500" />
                  <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Ask AI about your emissions</h3>
                </div>
                <button onClick={() => setAiOpen(false)} className="p-1 rounded hover:bg-indigo-100 text-gray-400"><X size={14} /></button>
              </div>
              {aiMessages.length > 0 && (
                <div className="max-h-[200px] overflow-y-auto p-4 space-y-2">
                  {aiMessages.map((msg, i) => (
                    <div key={`ai-msg-${i}`} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] px-3 py-2 rounded-xl text-[12px] leading-relaxed whitespace-pre-line ${msg.role === "user" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"}`}>{msg.text}</div>
                    </div>
                  ))}
                </div>
              )}
              <div className="p-3 border-t border-indigo-100">
                <div className="flex gap-2">
                  <input value={aiInput} onChange={(e) => setAiInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAiSend()} placeholder="e.g. What's my biggest emission source?" className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
                  <button onClick={handleAiSend} className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"><Send size={13} /></button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {["What's my biggest source?", "How to reduce?", "NEMA deadline?"].map((q) => (
                    <button key={q} onClick={() => setAiInput(q)} className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors">{q}</button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Carbon Footprint Overview ── */}
      <div>
        <p className="text-[11px] text-gray-400 uppercase tracking-wider mb-2" style={{ fontWeight: 600 }}>Carbon Footprint Overview</p>
        <div className={`grid grid-cols-1 sm:grid-cols-3 ${hasScope3 ? "lg:grid-cols-4" : ""} gap-3`}>
          {kpis.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                  <kpi.icon size={16} className={kpi.iconColor} />
                </div>
                {kpi.change !== "—" && (
                  <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${kpi.positive ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`} style={{ fontWeight: 500 }}>
                    {kpi.positive ? <ArrowDownRight size={10} className="inline mr-0.5" /> : <ArrowUpRight size={10} className="inline mr-0.5" />}
                    {kpi.change}
                  </span>
                )}
              </div>
              <p className="text-[24px] text-gray-900 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>{kpi.value}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{kpi.unit} · {kpi.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Industry-Specific Metrics ── */}
      {metricCards.length > 0 && (
        <div>
          <p className="text-[11px] text-gray-400 uppercase tracking-wider mb-2" style={{ fontWeight: 600 }}>
            {industryDef ? `${industryDef.name} Metrics` : "Key Metrics"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {metricCards.map((m, i) => {
              const Icon = iconFor(m.icon);
              return (
                <motion.div key={m.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="bg-white rounded-xl border border-gray-200 p-3.5">
                  <div className={`w-7 h-7 rounded-lg ${m.bg} flex items-center justify-center mb-2`}>
                    <Icon size={14} className={m.iconColor} />
                  </div>
                  <p className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>{m.value.toFixed(1)}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">tCO₂e · {m.label}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Emission Trends + Carbon Readiness ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Emission Trends</h3>
            <div className="flex gap-3 flex-wrap">
              <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-2 h-2 rounded-full bg-emerald-500" />Scope 2</span>
              <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-2 h-2 rounded-full bg-amber-500" />Scope 1</span>
              {hasScope3 && <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-2 h-2 rounded-full bg-indigo-500" />Scope 3</span>}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="dashG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.1} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                <linearGradient id="dashG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f59e0b" stopOpacity={0.08} /><stop offset="100%" stopColor="#f59e0b" stopOpacity={0} /></linearGradient>
                <linearGradient id="dashG3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.08} /><stop offset="100%" stopColor="#6366f1" stopOpacity={0} /></linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Area type="monotone" dataKey="scope2" stroke="#10b981" strokeWidth={2} fill="url(#dashG2)" isAnimationActive={false} />
              <Area type="monotone" dataKey="scope1" stroke="#f59e0b" strokeWidth={2} fill="url(#dashG1)" isAnimationActive={false} />
              {hasScope3 && <Area type="monotone" dataKey="scope3" stroke="#6366f1" strokeWidth={2} fill="url(#dashG3)" isAnimationActive={false} />}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Carbon Readiness */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-[13px] text-gray-900 mb-3" style={{ fontWeight: 600 }}>Carbon Readiness</h3>
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" stroke="#f3f4f6" strokeWidth="8" />
                <circle cx="48" cy="48" r="40" fill="none" stroke={readinessScore >= 70 ? "#10b981" : readinessScore >= 40 ? "#f59e0b" : "#ef4444"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${readinessScore * 2.51} 251`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[22px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>{readinessScore}</span>
                <span className="text-[9px] text-gray-400" style={{ fontWeight: 500 }}>/ 100</span>
              </div>
            </div>
          </div>
          <p className="text-center text-[11px] text-gray-500 mb-4">
            {readinessScore >= 70 ? "NEMA report ready" : readinessScore >= 40 ? "Almost there — verify pending entries" : "More data needed"}
          </p>
          <div className="space-y-3">
            {readinessItems.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-gray-500">{item.label}</span>
                  <span className={`text-[11px] ${item.color}`} style={{ fontWeight: 600 }}>{item.value}%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${item.barColor} rounded-full transition-all`} style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Source breakdown + Recommendations ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-[13px] text-gray-900 mb-3" style={{ fontWeight: 600 }}>By Source</h3>
          {sourceData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={sourceData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value" stroke="none" isAnimationActive={false}>
                    {sourceData.map((entry, i) => <Cell key={`dash-cell-${i}`} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-2">
                {sourceData.slice(0, 4).map((s, i) => (
                  <div key={`src-legend-${i}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-[11px] text-gray-500">{s.name}</span>
                    </div>
                    <span className="text-[11px] text-gray-800" style={{ fontWeight: 500, fontFeatureSettings: "'tnum'" }}>{s.value}t</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-center">
              <p className="text-[12px] text-gray-400">No data yet — log entries to see your breakdown.</p>
            </div>
          )}
        </div>

        {/* Reduction Opportunities / AI Recommendations */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 flex items-center gap-2 border-b border-gray-100">
            <Lightbulb size={14} className="text-emerald-500" />
            <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>AI Recommendations · Reduction Opportunities</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recommendations.map((r, i) => (
              <div key={`rec-${i}`} className="px-4 py-3 flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[11px] text-emerald-600" style={{ fontWeight: 700 }}>{i + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[12px] text-gray-800" style={{ fontWeight: 600 }}>{r.title}</p>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${impactColor(r.impact)}`} style={{ fontWeight: 500 }}>{r.impact}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{r.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between border-b border-gray-100">
          <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Recent Activity</h3>
          <Link to="/dashboard/data-entry" className="text-[11px] text-emerald-600 flex items-center gap-0.5" style={{ fontWeight: 500 }}>
            View all <ChevronRight size={12} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                {["Source", "Scope", "Data", "tCO₂e"].map((h) => (
                  <th key={h} className={`${h === "tCO₂e" ? "text-right" : "text-left"} px-4 py-2 text-[10px] text-gray-400 uppercase tracking-wider`} style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map((e) => (
                <tr key={e.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-2.5">
                    <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>{e.category}</p>
                    <p className="text-[10px] text-gray-400">{e.month}</p>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${e.scope === 1 ? "bg-amber-50 text-amber-600" : e.scope === 2 ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"}`} style={{ fontWeight: 500 }}>
                      S{e.scope}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-[12px] text-gray-500">{e.units.toLocaleString()} {e.unitLabel}</td>
                  <td className="px-4 py-2.5 text-right text-[12px] text-gray-800" style={{ fontWeight: 600, fontFeatureSettings: "'tnum'" }}>{e.tco2e.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {entries.length === 0 && (
            <div className="py-8 text-center"><p className="text-[12px] text-gray-400">No entries yet. <Link to="/dashboard/data-entry" className="text-emerald-600">Log your first emission</Link>.</p></div>
          )}
        </div>
      </div>

      {/* Backend status bar */}
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Connected to Supabase</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Database size={11} className="text-gray-400" />
            <span className="text-[11px] text-gray-400">{entries.length} entries across {new Set(entries.map(e => e.category)).size} categories</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastSynced && (
            <span className="text-[10px] text-gray-400">Last synced: {lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          )}
          {syncStatus === "saving" && (
            <span className="flex items-center gap-1 text-[10px] text-amber-500"><Loader2 size={10} className="animate-spin" /> Syncing...</span>
          )}
        </div>
      </div>
    </div>
  );
}
