import { useState, useMemo, useRef } from "react";
import { useAppState } from "./store";
import { motion, AnimatePresence } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Download, Globe, Flame, Zap, Lightbulb, FileSpreadsheet, FileText, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";

const monthOrder = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthAbbr: Record<string, string> = { January: "Jan", February: "Feb", March: "Mar", April: "Apr", May: "May", June: "Jun", July: "Jul", August: "Aug", September: "Sep", October: "Oct", November: "Nov", December: "Dec" };

export function Emissions() {
  const { entries, companyName, reportingYear, reportingPeriod } = useAppState();
  const [scopeFilter, setScopeFilter] = useState<"all" | "1" | "2" | "3">("all");
  const [showExportMenu, setShowExportMenu] = useState(false);

  const filtered = useMemo(() => entries.filter((e) => scopeFilter === "all" || e.scope === parseInt(scopeFilter)), [entries, scopeFilter]);

  const totalEmissions = filtered.reduce((s, e) => s + e.tco2e, 0);
  const scope1Total = filtered.filter((e) => e.scope === 1).reduce((s, e) => s + e.tco2e, 0);
  const scope2Total = filtered.filter((e) => e.scope === 2).reduce((s, e) => s + e.tco2e, 0);
  const scope3Total = filtered.filter((e) => e.scope === 3).reduce((s, e) => s + e.tco2e, 0);
  const hasScope3 = entries.some((e) => e.scope === 3);

  const monthlyData = useMemo(() => {
    const byMonth: Record<string, { scope1: number; scope2: number; scope3: number }> = {};
    filtered.forEach((e) => {
      if (!byMonth[e.month]) byMonth[e.month] = { scope1: 0, scope2: 0, scope3: 0 };
      if (e.scope === 1) byMonth[e.month].scope1 += e.tco2e;
      else if (e.scope === 2) byMonth[e.month].scope2 += e.tco2e;
      else byMonth[e.month].scope3 += e.tco2e;
    });
    return monthOrder.filter((m) => byMonth[m]).map((m) => ({
      month: monthAbbr[m], "Scope 1": +byMonth[m].scope1.toFixed(2), "Scope 2": +byMonth[m].scope2.toFixed(2), "Scope 3": +byMonth[m].scope3.toFixed(2),
    }));
  }, [filtered]);

  const sourceRanking = useMemo(() => {
    const byCategory: Record<string, number> = {};
    filtered.forEach((e) => { byCategory[e.category] = (byCategory[e.category] || 0) + e.tco2e; });
    return Object.entries(byCategory).map(([source, value], idx) => ({ source, value: +value.toFixed(2), id: `src-${idx}` })).sort((a, b) => b.value - a.value);
  }, [filtered]);

  const topSource = sourceRanking[0];
  const topPct = topSource ? Math.round((topSource.value / totalEmissions) * 100) : 0;

  const kpis = [
    { label: "Total", value: totalEmissions.toFixed(1), icon: Globe, bg: "bg-emerald-50", iconColor: "text-emerald-600" },
    { label: "Scope 1", value: scope1Total.toFixed(1), icon: Flame, bg: "bg-amber-50", iconColor: "text-amber-600" },
    { label: "Scope 2", value: scope2Total.toFixed(1), icon: Zap, bg: "bg-blue-50", iconColor: "text-blue-600" },
    ...(hasScope3 ? [{ label: "Scope 3", value: scope3Total.toFixed(1), icon: Globe, bg: "bg-indigo-50", iconColor: "text-indigo-600" }] : []),
  ];

  const exportCSV = () => {
    const headers = ["Category", "Scope", "Month", "Facility", "Units", "Unit Label", "Reference", "tCO₂e", "Status"];
    const rows = filtered.map(e => [e.category, `Scope ${e.scope}`, e.month, e.facility, e.units, e.unitLabel, e.reference, e.tco2e, e.status]);
    const csv = [headers.join(","), ...rows.map(r => r.map(c => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `emissions_${companyName.replace(/\s+/g, "_")}_${reportingYear}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
    toast.success("Exported as CSV");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const margin = 20;
    const pageW = doc.internal.pageSize.getWidth();
    let y = 20;

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Emissions Data Export", margin, y); y += 8;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(`${companyName} · ${reportingYear} ${reportingPeriod}`, margin, y); y += 5;
    doc.text(`Exported ${new Date().toLocaleDateString("en-UG", { day: "numeric", month: "long", year: "numeric" })}`, margin, y); y += 4;
    doc.setDrawColor(16, 185, 129); doc.setLineWidth(0.5);
    doc.line(margin, y, pageW - margin, y); y += 10;
    doc.setTextColor(0);

    // KPIs
    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    doc.text(`Total: ${totalEmissions.toFixed(1)} tCO₂e`, margin, y);
    doc.text(`Scope 1: ${scope1Total.toFixed(1)} tCO₂e`, margin + 55, y);
    doc.text(`Scope 2: ${scope2Total.toFixed(1)} tCO₂e`, margin + 110, y);
    y += 12;

    // Table header
    const cols = ["Category", "Scope", "Month", "Facility", "tCO₂e"];
    const colW = [50, 18, 22, 50, 20];
    doc.setFontSize(9); doc.setFont("helvetica", "bold");
    cols.forEach((h, i) => { doc.text(h, margin + colW.slice(0, i).reduce((a, b) => a + b, 0), y); });
    y += 2; doc.setDrawColor(200); doc.line(margin, y, pageW - margin, y); y += 5;

    doc.setFont("helvetica", "normal"); doc.setFontSize(9);
    filtered.forEach(e => {
      if (y > 270) { doc.addPage(); y = 20; }
      const row = [e.category, `${e.scope}`, e.month, e.facility, e.tco2e.toFixed(2)];
      row.forEach((cell, i) => { doc.text(cell.substring(0, colW[i] / 2.5 | 0 + 10), margin + colW.slice(0, i).reduce((a, b) => a + b, 0), y); });
      y += 6;
    });

    doc.save(`emissions_${companyName.replace(/\s+/g, "_")}_${reportingYear}.pdf`);
    setShowExportMenu(false);
    toast.success("Exported as PDF");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <select value={scopeFilter} onChange={(e) => setScopeFilter(e.target.value as "all" | "1" | "2" | "3")} className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none">
          <option value="all">All Scopes</option><option value="1">Scope 1</option><option value="2">Scope 2</option>{hasScope3 && <option value="3">Scope 3</option>}
        </select>
        <div className="ml-auto relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg text-[12px] hover:bg-gray-800"
            style={{ fontWeight: 500 }}
          >
            <Download size={13} /> Export <ChevronDown size={11} />
          </button>
          <AnimatePresence>
            {showExportMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowExportMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute right-0 top-11 bg-white border border-gray-200 rounded-xl shadow-lg z-20 overflow-hidden w-40"
                >
                  <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2.5 text-[12px] text-gray-700 hover:bg-gray-50 w-full text-left transition-colors">
                    <FileSpreadsheet size={14} className="text-emerald-500" /> CSV Spreadsheet
                  </button>
                  <button onClick={exportPDF} className="flex items-center gap-2 px-4 py-2.5 text-[12px] text-gray-700 hover:bg-gray-50 w-full text-left transition-colors border-t border-gray-100">
                    <FileText size={14} className="text-red-500" /> PDF Document
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-3 ${hasScope3 ? "lg:grid-cols-4" : ""} gap-3`}>
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-7 h-7 rounded-lg ${kpi.bg} flex items-center justify-center`}><kpi.icon size={14} className={kpi.iconColor} /></div>
              <p className="text-[11px] text-gray-400">{kpi.label}</p>
            </div>
            <p className="text-[22px] text-gray-900 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>{kpi.value} <span className="text-[11px] text-gray-400" style={{ fontWeight: 400 }}>tCO₂e</span></p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="text-[13px] text-gray-900 mb-4" style={{ fontWeight: 600 }}>Monthly Emissions</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Scope 1" fill="#f59e0b" stackId="stack" isAnimationActive={false} />
            <Bar dataKey="Scope 2" fill="#10b981" radius={hasScope3 ? undefined : [3, 3, 0, 0]} stackId="stack" isAnimationActive={false} />
            {hasScope3 && <Bar dataKey="Scope 3" fill="#6366f1" radius={[3, 3, 0, 0]} stackId="stack" isAnimationActive={false} />}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Source ranking */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="text-[13px] text-gray-900 mb-3" style={{ fontWeight: 600 }}>Top Sources</h3>
        <div className="space-y-2">
          {sourceRanking.map((s, i) => (
            <div key={`rank-${i}`} className="flex items-center gap-3">
              <p className="text-[12px] text-gray-600 w-40 truncate">{s.source}</p>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(s.value / (sourceRanking[0]?.value || 1)) * 100}%` }} />
              </div>
              <span className="text-[11px] text-gray-800 w-12 text-right" style={{ fontWeight: 600, fontFeatureSettings: "'tnum'" }}>{s.value}t</span>
            </div>
          ))}
        </div>
      </div>

      {topSource && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-start gap-3">
          <Lightbulb size={15} className="text-emerald-600 mt-0.5 shrink-0" />
          <p className="text-[12px] text-emerald-800 leading-relaxed">
            <strong>{topSource.source}</strong> is your top source ({topPct}% of total).
            {topSource.source.includes("Electricity") ? " Consider solar PV to reduce this." : " Review for efficiency opportunities."}
          </p>
        </div>
      )}
    </div>
  );
}