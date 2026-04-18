import { useState } from "react";
import { useAppState } from "./store";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  FileText, Building2, BarChart3, TrendingDown, Download, Loader2, X,
  CheckCircle2, Eye, Leaf, Shield, Clock, Printer, Share2, ChevronRight,
  Sparkles, ArrowDownToLine
} from "lucide-react";

const reports = [
  { id: "ghg", icon: FileText, name: "GHG Inventory", desc: "Full Scope 1 & 2 inventory with GHG Protocol compliance.", status: "ready", color: "emerald", pages: 12 },
  { id: "nema", icon: Building2, name: "NEMA Submission", desc: "Pre-filled NEMA annual environmental report.", status: "draft", color: "amber", pages: 8 },
  { id: "exec", icon: BarChart3, name: "Executive Summary", desc: "One-page KPI summary for board presentations.", status: "ready", color: "blue", pages: 3 },
  { id: "reduction", icon: TrendingDown, name: "Reduction Plan", desc: "NDC-aligned scenarios with cost-benefit analysis.", status: "ready", color: "indigo", pages: 6 },
];

const colorMap: Record<string, { bg: string; border: string; text: string; iconBg: string; light: string }> = {
  emerald: { bg: "bg-emerald-500", border: "border-emerald-200", text: "text-emerald-700", iconBg: "bg-emerald-50", light: "bg-emerald-50/50" },
  amber: { bg: "bg-amber-500", border: "border-amber-200", text: "text-amber-700", iconBg: "bg-amber-50", light: "bg-amber-50/50" },
  blue: { bg: "bg-blue-500", border: "border-blue-200", text: "text-blue-700", iconBg: "bg-blue-50", light: "bg-blue-50/50" },
  indigo: { bg: "bg-indigo-500", border: "border-indigo-200", text: "text-indigo-700", iconBg: "bg-indigo-50", light: "bg-indigo-50/50" },
};

const history = [
  { name: "GHG Inventory — Q1 2024", date: "15 Apr 2024", format: "PDF", size: "2.4 MB" },
  { name: "Executive Summary — Q1 2024", date: "12 Apr 2024", format: "PDF", size: "840 KB" },
  { name: "NEMA Submission — FY 2023", date: "28 Mar 2024", format: "XLSX", size: "1.1 MB" },
];

const dummyReports: Record<string, {
  title: string; subtitle: string; date: string; badge: string;
  kpis: { label: string; value: string; sub: string; trend?: string; positive?: boolean }[];
  sections: { heading: string; content: string; table?: { headers: string[]; rows: string[][] } }[];
}> = {
  ghg: {
    title: "GHG Inventory Report",
    subtitle: "Scope 1 & 2 Emissions — GreenTech Uganda Ltd",
    date: "H1 2024 (January – June)",
    badge: "GHG Protocol Compliant",
    kpis: [
      { label: "Total Emissions", value: "68.8", sub: "tCO₂e", trend: "-8.3%", positive: true },
      { label: "Scope 1", value: "24.4", sub: "tCO₂e (35%)", trend: "+2.1%", positive: false },
      { label: "Scope 2", value: "44.4", sub: "tCO₂e (65%)", trend: "-14.6%", positive: true },
      { label: "Intensity", value: "0.36", sub: "tCO₂e/employee" },
    ],
    sections: [
      {
        heading: "Executive Overview",
        content: "Total greenhouse gas emissions for H1 2024 were 68.8 tCO₂e, comprising 24.4 tCO₂e (Scope 1) and 44.4 tCO₂e (Scope 2). This represents an 8.3% decrease from H1 2023.\n\nThe methodology follows the GHG Protocol Corporate Standard using operational control boundaries. Uganda-specific emission factors from MEMD 2023 guidelines were applied throughout.",
      },
      {
        heading: "Scope 1 — Direct Emissions",
        content: "Scope 1 emissions totalled 24.4 tCO₂e from diesel generators, company fleet, LPG, charcoal, and waste disposal.",
        table: {
          headers: ["Source", "Activity Data", "Emission Factor", "tCO₂e"],
          rows: [
            ["Diesel / Petrol", "6,200 litres", "2.68 kgCO₂/l", "16.62"],
            ["Company Vehicles", "21,300 km", "0.192 kgCO₂/km", "4.09"],
            ["LPG / Cooking Gas", "570 kg", "2.98 kgCO₂/kg", "1.70"],
            ["Charcoal / Biomass", "260 kg", "1.63 kgCO₂/kg", "0.42"],
            ["Waste Generated", "970 kg", "0.58 kgCO₂/kg", "0.56"],
          ],
        },
      },
      {
        heading: "Scope 2 — Purchased Electricity",
        content: "Scope 2 emissions totalled 44.4 tCO₂e from Umeme grid electricity. The Uganda grid emission factor of 0.288 kgCO₂/kWh (MEMD 2023) was applied.",
        table: {
          headers: ["Meter", "Consumption (kWh)", "Emission Factor", "tCO₂e"],
          rows: [
            ["Main Office Meter", "238,850", "0.288 kgCO₂/kWh", "68.83"],
          ],
        },
      },
      {
        heading: "Data Quality & Verification",
        content: "73% of entries have been independently verified. 5 entries remain pending review, and 1 entry (March diesel) has been flagged for anomaly investigation.\n\nRecommendation: Complete verification of all Q2 entries before NEMA submission deadline.",
      },
    ],
  },
  nema: {
    title: "NEMA Annual Environmental Report",
    subtitle: "National Environment Management Authority — Uganda",
    date: "Financial Year 2024",
    badge: "NEMA Format",
    kpis: [
      { label: "Annual Emissions", value: "137.6", sub: "tCO₂e (projected)" },
      { label: "Scope Split", value: "35/65", sub: "S1/S2 %" },
      { label: "Employees", value: "194", sub: "headcount" },
      { label: "Intensity", value: "0.71", sub: "tCO₂e/employee" },
    ],
    sections: [
      { heading: "1. Organisation Details", content: "Company: GreenTech Uganda Ltd\nTIN: 1001234567\nDistrict: Kampala\nSector: Manufacturing\nEmployees: 194\nReporting Period: January – December 2024" },
      { heading: "2. Environmental Management System", content: "GreenTech Uganda Ltd operates under an ISO 14001-aligned environmental management framework. Carbon emissions are tracked using Quantify AI with Uganda-specific emission factors from MEMD 2023." },
      { heading: "3. Emissions Summary", content: "Total annual emissions (projected): 137.6 tCO₂e\nScope 1: 48.8 tCO₂e (35.5%)\nScope 2: 88.8 tCO₂e (64.5%)\nEmission intensity: 0.71 tCO₂e per employee" },
      { heading: "4. Reduction Measures", content: "Planned: Solar PV installation (50 kW) to offset 35% of grid consumption. LED lighting retrofit across all facilities. Generator schedule optimisation to reduce diesel usage by 30%." },
    ],
  },
  exec: {
    title: "Executive Summary",
    subtitle: "Board Presentation — GreenTech Uganda Ltd",
    date: "H1 2024",
    badge: "Board Ready",
    kpis: [
      { label: "Emissions", value: "68.8", sub: "tCO₂e", trend: "-8.3%", positive: true },
      { label: "NEMA Status", value: "On Track", sub: "due June 30" },
      { label: "Readiness", value: "72", sub: "/ 100 score" },
      { label: "Savings Potential", value: "47.7", sub: "tCO₂e/yr" },
    ],
    sections: [
      { heading: "Key Highlights", content: "• Scope 2 emissions dropped 14.6% driven by reduced weekend operations\n• March diesel anomaly flagged — under investigation (potential UGX 8M/month saving)\n• Carbon readiness score: 72/100 — improving\n• On track for NEMA submission by June 30 deadline" },
      { heading: "Recommended Actions", content: "1. Complete Q3/Q4 data entry for full-year reporting\n2. Evaluate solar PV proposal (UGX 220M, 3.5yr payback)\n3. Submit NEMA report by June 30 deadline\n4. Set 2025 reduction target aligned with Uganda NDC" },
    ],
  },
  reduction: {
    title: "Emission Reduction Pathway",
    subtitle: "NDC-Aligned Scenarios — GreenTech Uganda Ltd",
    date: "2024–2030 Projection",
    badge: "NDC Aligned",
    kpis: [
      { label: "Baseline", value: "137.6", sub: "tCO₂e/yr" },
      { label: "NDC Target", value: "-22%", sub: "by 2030" },
      { label: "Best Scenario", value: "-34.7%", sub: "reduction" },
      { label: "Investment", value: "270M", sub: "UGX" },
    ],
    sections: [
      { heading: "Current Baseline", content: "Annual emissions (projected 2024): 137.6 tCO₂e\nUganda NDC target: 22% reduction by 2030\nRequired reduction: 30.3 tCO₂e by 2030" },
      {
        heading: "Reduction Levers",
        content: "Four key interventions have been modelled with cost-benefit analysis.",
        table: {
          headers: ["Intervention", "Savings (tCO₂e/yr)", "Cost (UGX)", "Payback"],
          rows: [
            ["Solar PV (50 kW)", "34.0", "220M", "3.5 yrs"],
            ["Reduce generator 30%", "9.5", "15M", "0.8 yrs"],
            ["Hybrid fleet upgrade", "8.5", "480M", "5.0 yrs"],
            ["LED lighting retrofit", "4.2", "35M", "1.5 yrs"],
          ],
        },
      },
      { heading: "Recommended Scenario", content: "Implementing solar PV + generator optimisation + LED retrofit achieves a 34.7% reduction (47.7 tCO₂e/yr) at a combined cost of UGX 270M. This exceeds the NDC target and delivers full payback within 3 years." },
    ],
  },
};

export function Reports() {
  const { reportingYear, reportingPeriod, companyName } = useAppState();
  const [generating, setGenerating] = useState<string | null>(null);
  const [viewingReport, setViewingReport] = useState<string | null>(null);
  const [generatedReports, setGeneratedReports] = useState<Set<string>>(new Set());

  const handleGenerate = (id: string, name: string) => {
    setGenerating(id);
    setTimeout(() => {
      setGenerating(null);
      setGeneratedReports((prev) => new Set(prev).add(id));
      toast.success(`${name} generated successfully`);
      setViewingReport(id);
    }, 2000);
  };

  const report = viewingReport ? dummyReports[viewingReport] : null;
  const viewingMeta = viewingReport ? reports.find((r) => r.id === viewingReport) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-[12px] text-gray-400">{companyName} · {reportingYear} {reportingPeriod}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[11px] text-gray-400">
            <Sparkles size={12} className="text-emerald-500" />
            AI-powered report generation
          </span>
        </div>
      </div>

      {/* Report viewer (full-page modal style) */}
      <AnimatePresence>
        {viewingReport && report && viewingMeta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-8 overflow-y-auto"
            onClick={() => setViewingReport(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden mb-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Report toolbar */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl ${colorMap[viewingMeta.color].iconBg} flex items-center justify-center`}>
                    <viewingMeta.icon size={16} className={colorMap[viewingMeta.color].text} />
                  </div>
                  <div>
                    <h3 className="text-[14px] text-gray-900" style={{ fontWeight: 600 }}>{report.title}</h3>
                    <p className="text-[11px] text-gray-400">{report.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toast.success("Report shared via email")}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
                    title="Share"
                  >
                    <Share2 size={15} />
                  </button>
                  <button
                    onClick={() => toast.success("Sent to printer")}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
                    title="Print"
                  >
                    <Printer size={15} />
                  </button>
                  <button
                    onClick={() => toast.success("Report downloaded as PDF")}
                    className="flex items-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg text-[12px] hover:bg-gray-800 transition-colors"
                    style={{ fontWeight: 500 }}
                  >
                    <ArrowDownToLine size={12} /> Download
                  </button>
                  <button onClick={() => setViewingReport(null)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 ml-1">
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Report cover */}
              <div className={`px-8 py-10 ${colorMap[viewingMeta.color].light} border-b border-gray-100`}>
                <div className="max-w-xl mx-auto text-center">
                  <div className={`w-14 h-14 rounded-2xl ${colorMap[viewingMeta.color].bg} flex items-center justify-center mx-auto mb-5 shadow-lg`}>
                    <viewingMeta.icon size={24} className="text-white" />
                  </div>
                  <h2 className="text-[24px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>{report.title}</h2>
                  <p className="text-[13px] text-gray-500 mt-2">{report.subtitle}</p>
                  <p className="text-[12px] text-gray-400 mt-1">{report.date}</p>
                  <div className="flex items-center justify-center gap-3 mt-4">
                    <span className={`text-[10px] ${colorMap[viewingMeta.color].text} ${colorMap[viewingMeta.color].iconBg} px-3 py-1 rounded-full flex items-center gap-1`} style={{ fontWeight: 500 }}>
                      <Shield size={10} /> {report.badge}
                    </span>
                    <span className="text-[10px] text-gray-500 bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1" style={{ fontWeight: 500 }}>
                      <Leaf size={10} /> Quantify AI
                    </span>
                  </div>
                </div>
              </div>

              {/* KPI strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-gray-100">
                {report.kpis.map((kpi, i) => (
                  <div key={`kpi-${i}`} className={`px-5 py-4 ${i < report.kpis.length - 1 ? "border-r border-gray-100" : ""} text-center`}>
                    <p className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>{kpi.value}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{kpi.sub}</p>
                    <p className="text-[10px] text-gray-500 mt-1" style={{ fontWeight: 500 }}>{kpi.label}</p>
                    {kpi.trend && (
                      <span className={`inline-block text-[9px] mt-1 px-1.5 py-0.5 rounded-full ${kpi.positive ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`} style={{ fontWeight: 500 }}>
                        {kpi.trend}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Sections */}
              <div className="px-8 py-8 space-y-8">
                {report.sections.map((section, i) => (
                  <motion.div
                    key={`section-${i}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-1 h-5 rounded-full ${colorMap[viewingMeta.color].bg}`} />
                      <h4 className="text-[15px] text-gray-900" style={{ fontWeight: 600 }}>{section.heading}</h4>
                    </div>
                    <div className="text-[13px] text-gray-600 leading-[1.7] whitespace-pre-line pl-3">{section.content}</div>

                    {section.table && (
                      <div className="mt-4 ml-3 border border-gray-200 rounded-xl overflow-hidden">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gray-50/80">
                              {section.table.headers.map((h, hi) => (
                                <th key={`h-${hi}`} className={`${hi === section.table!.headers.length - 1 ? "text-right" : "text-left"} px-4 py-2.5 text-[10px] text-gray-400 uppercase tracking-wider`} style={{ fontWeight: 600 }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {section.table.rows.map((row, ri) => (
                              <tr key={`row-${ri}`} className="border-t border-gray-100 hover:bg-gray-50/50 transition-colors">
                                {row.map((cell, ci) => (
                                  <td
                                    key={`cell-${ri}-${ci}`}
                                    className={`px-4 py-2.5 text-[12px] ${ci === row.length - 1 ? "text-right text-gray-900" : ci === 0 ? "text-gray-800" : "text-gray-500"}`}
                                    style={{ fontWeight: ci === 0 || ci === row.length - 1 ? 500 : 400, fontFeatureSettings: ci > 0 ? "'tnum'" : undefined }}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-8 py-5 bg-gray-50 border-t border-gray-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] text-gray-400">Generated by Quantify AI on {new Date().toLocaleDateString("en-UG", { day: "numeric", month: "long", year: "numeric" })}</p>
                    <p className="text-[10px] text-gray-400">Emission factors: MEMD 2023 · IPCC AR6 Tier 1 · GHG Protocol Corporate Standard</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-5 h-5 rounded bg-emerald-500 flex items-center justify-center">
                      <Leaf size={10} className="text-white" />
                    </div>
                    <span className="text-[11px] text-gray-500" style={{ fontWeight: 600 }}>Quantify<span className="text-emerald-500">AI</span></span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report cards — redesigned */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {reports.map((r, i) => {
          const c = colorMap[r.color];
          const isGenerated = generatedReports.has(r.id);
          const isGenerating = generating === r.id;
          return (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, type: "spring", damping: 20 }}
              className={`bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow group`}
            >
              {/* Color accent bar */}
              <div className={`h-1 ${c.bg}`} />

              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${c.iconBg} flex items-center justify-center`}>
                    <r.icon size={18} className={c.text} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isGenerated && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 flex items-center gap-0.5" style={{ fontWeight: 500 }}>
                        <CheckCircle2 size={9} /> Ready
                      </span>
                    )}
                    <span className={`text-[9px] px-2 py-0.5 rounded-full ${r.status === "ready" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`} style={{ fontWeight: 500 }}>
                      {r.status === "ready" ? "Data Ready" : "Draft"}
                    </span>
                  </div>
                </div>

                <h4 className="text-[14px] text-gray-900 mb-1" style={{ fontWeight: 600 }}>{r.name}</h4>
                <p className="text-[12px] text-gray-400 leading-relaxed mb-1">{r.desc}</p>
                <p className="text-[10px] text-gray-300 mb-4">~{r.pages} pages · PDF</p>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleGenerate(r.id, r.name)}
                    disabled={isGenerating}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] transition-all disabled:opacity-60 ${
                      isGenerated
                        ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        : "bg-gray-900 text-white hover:bg-gray-800"
                    }`}
                    style={{ fontWeight: 500 }}
                  >
                    {isGenerating ? (
                      <><Loader2 size={13} className="animate-spin" /> Generating...</>
                    ) : isGenerated ? (
                      <><Download size={13} /> Regenerate</>
                    ) : (
                      <><Sparkles size={13} /> Generate Report</>
                    )}
                  </button>
                  {isGenerated && (
                    <button
                      onClick={() => setViewingReport(r.id)}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] border transition-all ${c.border} ${c.text} hover:${c.light}`}
                      style={{ fontWeight: 500 }}
                    >
                      <Eye size={13} /> View
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Download history — redesigned */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-gray-400" />
            <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Recent Downloads</h3>
          </div>
          <span className="text-[10px] text-gray-400">{history.length} reports</span>
        </div>
        <div>
          {history.map((row, i) => (
            <div key={`hist-${i}`} className="flex items-center gap-4 px-5 py-3.5 border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors group/row">
              <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                <FileText size={15} className="text-gray-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] text-gray-800 truncate" style={{ fontWeight: 500 }}>{row.name}</p>
                <p className="text-[10px] text-gray-400">{row.date} · {row.format} · {row.size}</p>
              </div>
              <button
                onClick={() => toast.success(`Downloading ${row.name}`)}
                className="p-2 rounded-lg text-gray-300 hover:text-emerald-600 hover:bg-emerald-50 transition-all opacity-0 group-hover/row:opacity-100"
              >
                <Download size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
