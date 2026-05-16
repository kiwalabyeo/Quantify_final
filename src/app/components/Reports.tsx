import { useState, useMemo } from "react";
import { useAppState, type EmissionEntry } from "./store";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import jsPDF from "jspdf";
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
  const { reportingYear, reportingPeriod, companyName, entries, district, sector, employeeCount } = useAppState();
  const [generating, setGenerating] = useState<string | null>(null);
  const [viewingReport, setViewingReport] = useState<string | null>(null);
  const [generatedReports, setGeneratedReports] = useState<Set<string>>(new Set());

  // Build reports dynamically from user's actual entries
  const dynamicReports = useMemo(
    () => buildReports(entries, companyName, reportingYear, reportingPeriod, district, sector, employeeCount),
    [entries, companyName, reportingYear, reportingPeriod, district, sector, employeeCount]
  );

  function buildReports(
    entries: EmissionEntry[],
    companyName: string,
    reportingYear: string,
    reportingPeriod: string,
    district: string,
    sector: string,
    employeeCount: number,
  ): typeof dummyReports {
    const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });
    const scope1 = entries.filter((e) => e.scope === 1);
    const scope2 = entries.filter((e) => e.scope === 2);
    const s1Total = scope1.reduce((s, e) => s + e.tco2e, 0);
    const s2Total = scope2.reduce((s, e) => s + e.tco2e, 0);
    const total = s1Total + s2Total;
    const s1Pct = total ? Math.round((s1Total / total) * 100) : 0;
    const s2Pct = total ? 100 - s1Pct : 0;
    const intensity = employeeCount ? total / employeeCount : 0;
    const verified = entries.filter((e) => e.status === "verified").length;
    const pending = entries.filter((e) => e.status === "pending").length;
    const flagged = entries.filter((e) => e.status === "flagged").length;
    const verifiedPct = entries.length ? Math.round((verified / entries.length) * 100) : 0;

    const byCategory = (list: EmissionEntry[]) => {
      const map = new Map<string, { units: number; unitLabel: string; tco2e: number }>();
      list.forEach((e) => {
        const cur = map.get(e.category) ?? { units: 0, unitLabel: e.unitLabel, tco2e: 0 };
        cur.units += e.units;
        cur.tco2e += e.tco2e;
        map.set(e.category, cur);
      });
      return Array.from(map.entries()).map(([cat, v]) => [
        cat,
        `${fmt(v.units)} ${v.unitLabel}`,
        "—",
        fmt(v.tco2e),
      ]);
    };

    const periodLabel = `${reportingPeriod} ${reportingYear}`;
    const annualProjected = total * (reportingPeriod.toLowerCase().includes("annual") ? 1 : 2);

    return {
      ghg: {
        title: "GHG Inventory Report",
        subtitle: `Scope 1 & 2 Emissions — ${companyName}`,
        date: periodLabel,
        badge: "GHG Protocol Compliant",
        kpis: [
          { label: "Total Emissions", value: fmt(total), sub: "tCO₂e" },
          { label: "Scope 1", value: fmt(s1Total), sub: `tCO₂e (${s1Pct}%)` },
          { label: "Scope 2", value: fmt(s2Total), sub: `tCO₂e (${s2Pct}%)` },
          { label: "Intensity", value: fmt(intensity), sub: "tCO₂e/employee" },
        ],
        sections: [
          {
            heading: "Executive Overview",
            content: `Total greenhouse gas emissions for ${periodLabel} were ${fmt(total)} tCO₂e, comprising ${fmt(s1Total)} tCO₂e (Scope 1) and ${fmt(s2Total)} tCO₂e (Scope 2).\n\nThe methodology follows the GHG Protocol Corporate Standard using operational control boundaries. Uganda-specific emission factors from MEMD 2023 guidelines were applied throughout.`,
          },
          {
            heading: "Scope 1 — Direct Emissions",
            content: `Scope 1 emissions totalled ${fmt(s1Total)} tCO₂e across ${scope1.length} entries.`,
            table: { headers: ["Source", "Activity Data", "Emission Factor", "tCO₂e"], rows: byCategory(scope1) },
          },
          {
            heading: "Scope 2 — Purchased Electricity",
            content: `Scope 2 emissions totalled ${fmt(s2Total)} tCO₂e from grid electricity.`,
            table: { headers: ["Source", "Activity Data", "Emission Factor", "tCO₂e"], rows: byCategory(scope2) },
          },
          {
            heading: "Data Quality & Verification",
            content: `${verifiedPct}% of entries have been independently verified. ${pending} entries remain pending review, and ${flagged} entries have been flagged for anomaly investigation.`,
          },
        ],
      },
      nema: {
        title: "NEMA Annual Environmental Report",
        subtitle: "National Environment Management Authority — Uganda",
        date: `Financial Year ${reportingYear}`,
        badge: "NEMA Format",
        kpis: [
          { label: "Annual Emissions", value: fmt(annualProjected), sub: "tCO₂e (projected)" },
          { label: "Scope Split", value: `${s1Pct}/${s2Pct}`, sub: "S1/S2 %" },
          { label: "Employees", value: String(employeeCount), sub: "headcount" },
          { label: "Intensity", value: fmt(employeeCount ? annualProjected / employeeCount : 0), sub: "tCO₂e/employee" },
        ],
        sections: [
          { heading: "1. Organisation Details", content: `Company: ${companyName}\nDistrict: ${district}\nSector: ${sector}\nEmployees: ${employeeCount}\nReporting Period: ${periodLabel}` },
          { heading: "2. Environmental Management System", content: `${companyName} tracks carbon emissions using Quantify AI with Uganda-specific emission factors from MEMD 2023.` },
          { heading: "3. Emissions Summary", content: `Total annual emissions (projected): ${fmt(annualProjected)} tCO₂e\nScope 1: ${fmt(s1Total)} tCO₂e (${s1Pct}%)\nScope 2: ${fmt(s2Total)} tCO₂e (${s2Pct}%)\nEmission intensity: ${fmt(employeeCount ? annualProjected / employeeCount : 0)} tCO₂e per employee` },
          { heading: "4. Reduction Measures", content: "Planned interventions include solar PV deployment, LED lighting retrofit, and generator schedule optimisation." },
        ],
      },
      exec: {
        title: "Executive Summary",
        subtitle: `Board Presentation — ${companyName}`,
        date: periodLabel,
        badge: "Board Ready",
        kpis: [
          { label: "Emissions", value: fmt(total), sub: "tCO₂e" },
          { label: "NEMA Status", value: "On Track", sub: "annual filing" },
          { label: "Readiness", value: String(Math.min(100, 40 + verifiedPct / 2)), sub: "/ 100 score" },
          { label: "Verified", value: `${verifiedPct}%`, sub: "of entries" },
        ],
        sections: [
          { heading: "Key Highlights", content: `• Total emissions tracked: ${fmt(total)} tCO₂e across ${entries.length} entries\n• ${verified} entries verified, ${pending} pending, ${flagged} flagged\n• Scope split: ${s1Pct}% Scope 1, ${s2Pct}% Scope 2` },
          { heading: "Recommended Actions", content: "1. Complete remaining data entry for full-period reporting\n2. Resolve flagged anomalies\n3. Submit NEMA report by annual deadline\n4. Set reduction target aligned with Uganda NDC" },
        ],
      },
      reduction: {
        title: "Emission Reduction Pathway",
        subtitle: `NDC-Aligned Scenarios — ${companyName}`,
        date: `${reportingYear}–2030 Projection`,
        badge: "NDC Aligned",
        kpis: [
          { label: "Baseline", value: fmt(annualProjected), sub: "tCO₂e/yr" },
          { label: "NDC Target", value: "-22%", sub: "by 2030" },
          { label: "Best Scenario", value: "-34.7%", sub: "reduction" },
          { label: "Investment", value: "270M", sub: "UGX" },
        ],
        sections: [
          { heading: "Current Baseline", content: `Annual emissions (projected): ${fmt(annualProjected)} tCO₂e\nUganda NDC target: 22% reduction by 2030\nRequired reduction: ${fmt(annualProjected * 0.22)} tCO₂e by 2030` },
          {
            heading: "Reduction Levers",
            content: "Four key interventions have been modelled with cost-benefit analysis.",
            table: {
              headers: ["Intervention", "Savings (tCO₂e/yr)", "Cost (UGX)", "Payback"],
              rows: [
                ["Solar PV (50 kW)", fmt(annualProjected * 0.25), "220M", "3.5 yrs"],
                ["Reduce generator 30%", fmt(s1Total * 0.3), "15M", "0.8 yrs"],
                ["Hybrid fleet upgrade", fmt(s1Total * 0.2), "480M", "5.0 yrs"],
                ["LED lighting retrofit", fmt(s2Total * 0.05), "35M", "1.5 yrs"],
              ],
            },
          },
          { heading: "Recommended Scenario", content: "Implementing solar PV + generator optimisation + LED retrofit achieves the strongest reduction at the lowest combined cost, delivering full payback within 3 years." },
        ],
      },
    };
  }

  const handleGenerate = (id: string, name: string) => {
    setGenerating(id);
    setTimeout(() => {
      setGenerating(null);
      setGeneratedReports((prev) => new Set(prev).add(id));
      toast.success(`${name} generated successfully`);
      setViewingReport(id);
    }, 2000);
  };

  const downloadReport = (reportId: string, reportName: string) => {
    const r = dynamicReports[reportId];
    if (!r) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;
    let y = 20;

    const checkPage = (needed: number) => {
      if (y + needed > 270) { doc.addPage(); y = 20; }
    };

    // Title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text(r.title, margin, y);
    y += 8;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(r.subtitle, margin, y);
    y += 6;
    doc.text(r.date, margin, y);
    y += 4;
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;
    doc.setTextColor(0);

    // Badge
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(r.badge.toUpperCase(), margin, y);
    y += 10;

    // KPIs
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    r.kpis.forEach((k, i) => {
      const xPos = margin + (i % 4) * 42;
      if (i === 0) { /* first row */ }
      doc.text(`${k.value} ${k.sub}`, xPos, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(k.label, xPos, y + 4);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
    });
    y += 14;

    // Sections
    r.sections.forEach(s => {
      checkPage(30);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0);
      doc.text(s.heading, margin, y);
      y += 7;

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(60);
      const lines = doc.splitTextToSize(s.content, maxWidth);
      lines.forEach((line: string) => {
        checkPage(6);
        doc.text(line, margin, y);
        y += 5;
      });
      y += 3;

      if (s.table) {
        checkPage(10 + s.table.rows.length * 7);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0);
        const colW = maxWidth / s.table.headers.length;
        s.table.headers.forEach((h, i) => {
          doc.text(h, margin + i * colW, y);
        });
        y += 2;
        doc.setDrawColor(200);
        doc.line(margin, y, pageWidth - margin, y);
        y += 4;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        s.table.rows.forEach(row => {
          checkPage(7);
          row.forEach((cell, i) => {
            doc.text(cell, margin + i * colW, y);
          });
          y += 6;
        });
        y += 4;
      }
    });

    // Footer
    checkPage(20);
    y += 5;
    doc.setDrawColor(200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(`Generated by Quantify AI on ${new Date().toLocaleDateString("en-UG", { day: "numeric", month: "long", year: "numeric" })}`, margin, y);
    y += 4;
    doc.text("Emission factors: MEMD 2023 · IPCC AR6 Tier 1 · GHG Protocol Corporate Standard", margin, y);

    doc.save(`${reportName.replace(/\s+/g, "_")}_${reportingYear}.pdf`);
    toast.success(`${reportName} downloaded as PDF`);
  };

  const downloadHistoryItem = (name: string, format: string) => {
    const doc = new jsPDF();
    const margin = 20;
    let y = 30;
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(name, margin, y);
    y += 10;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80);
    doc.text(`Generated by Quantify AI for ${companyName}`, margin, y);
    y += 7;
    doc.text(`Reporting Period: ${reportingYear} ${reportingPeriod}`, margin, y);
    y += 10;
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Total Emissions: ${entries.reduce((s, e) => s + e.tco2e, 0).toFixed(1)} tCO₂e`, margin, y);
    doc.save(`${name.replace(/\s+/g, "_")}.pdf`);
    toast.success(`Downloaded ${name}`);
  };

  const report = viewingReport ? dynamicReports[viewingReport] : null;
  const viewingMeta = viewingReport ? reports.find((r) => r.id === viewingReport) : null;

  const handleShare = async (reportTitle: string, reportDate: string) => {
    const shareData = {
      title: reportTitle,
      text: `${reportTitle} — ${companyName}\n${reportDate}\nGenerated by Quantify AI`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success("Report shared");
      } catch (e: any) {
        if (e.name !== "AbortError") {
          // Fallback to clipboard
          await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
          toast.success("Report link copied to clipboard");
        }
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
        toast.success("Report link copied to clipboard");
      } catch {
        toast.error("Unable to share — please copy the URL manually");
      }
    }
  };

  const handlePrint = () => {
    if (!viewingReport || !report) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) { toast.error("Pop-up blocked — please allow pop-ups to print"); return; }

    const tableHtml = (table: { headers: string[]; rows: string[][] }) => `
      <table style="width:100%;border-collapse:collapse;margin:12px 0 20px;font-size:12px;">
        <thead><tr>${table.headers.map(h => `<th style="text-align:left;padding:8px 12px;background:#f9fafb;border-bottom:2px solid #e5e7eb;font-weight:600;color:#6b7280;text-transform:uppercase;font-size:10px;letter-spacing:0.05em;">${h}</th>`).join("")}</tr></thead>
        <tbody>${table.rows.map(row => `<tr>${row.map((c, i) => `<td style="padding:8px 12px;border-bottom:1px solid #f3f4f6;color:${i === 0 ? "#1f2937" : "#6b7280"};font-weight:${i === 0 ? "500" : "400"}">${c}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>`;

    printWindow.document.write(`<!DOCTYPE html><html><head><title>${report.title}</title>
      <style>
        body { font-family: 'Inter', system-ui, sans-serif; max-width: 700px; margin: 0 auto; padding: 40px; color: #111827; }
        h1 { font-size: 24px; margin: 0; font-weight: 700; }
        h2 { font-size: 16px; margin: 24px 0 8px; font-weight: 600; border-left: 3px solid #10b981; padding-left: 10px; }
        .subtitle { color: #6b7280; font-size: 13px; margin: 4px 0; }
        .badge { display: inline-block; background: #ecfdf5; color: #059669; padding: 2px 10px; border-radius: 12px; font-size: 11px; font-weight: 500; margin: 8px 0 20px; }
        .kpis { display: flex; gap: 0; border: 1px solid #e5e7eb; border-radius: 12px; margin: 20px 0; overflow: hidden; }
        .kpi { flex: 1; padding: 16px; text-align: center; border-right: 1px solid #e5e7eb; }
        .kpi:last-child { border-right: none; }
        .kpi-value { font-size: 22px; font-weight: 700; color: #111827; }
        .kpi-sub { font-size: 10px; color: #9ca3af; margin-top: 2px; }
        .kpi-label { font-size: 10px; color: #6b7280; margin-top: 4px; font-weight: 500; }
        .section-content { font-size: 13px; color: #4b5563; line-height: 1.7; white-space: pre-line; padding-left: 13px; }
        .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 10px; color: #9ca3af; }
        @media print { body { padding: 20px; } }
      </style>
    </head><body>
      <h1>${report.title}</h1>
      <p class="subtitle">${report.subtitle}</p>
      <p class="subtitle">${report.date}</p>
      <span class="badge">${report.badge}</span>
      <div class="kpis">${report.kpis.map(k => `<div class="kpi"><div class="kpi-value">${k.value}</div><div class="kpi-sub">${k.sub}</div><div class="kpi-label">${k.label}</div></div>`).join("")}</div>
      ${report.sections.map(s => `<h2>${s.heading}</h2><div class="section-content">${s.content}</div>${s.table ? tableHtml(s.table) : ""}`).join("")}
      <div class="footer">
        <p>Generated by Quantify AI on ${new Date().toLocaleDateString("en-UG", { day: "numeric", month: "long", year: "numeric" })}</p>
        <p>Emission factors: MEMD 2023 · IPCC AR6 Tier 1 · GHG Protocol Corporate Standard</p>
      </div>
    </body></html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 500);
  };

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
                    onClick={() => handleShare(report.title, report.date)}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
                    title="Share"
                  >
                    <Share2 size={15} />
                  </button>
                  <button
                    onClick={() => handlePrint()}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
                    title="Print"
                  >
                    <Printer size={15} />
                  </button>
                  <button
                    onClick={() => downloadReport(viewingReport, report.title)}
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
                onClick={() => downloadHistoryItem(row.name, row.format)}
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