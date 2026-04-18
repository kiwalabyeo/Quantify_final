import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Building2, Gauge, Bell, Users, ChevronDown, ChevronUp, Plus, Pencil, Save, X, Calendar } from "lucide-react";

import { useAppState } from "./store";

interface SectionProps { icon: typeof Building2; title: string; desc: string; defaultOpen?: boolean; children: React.ReactNode; }

function Section({ icon: Icon, title, desc, defaultOpen = false, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 p-4 hover:bg-gray-50/50 transition-colors">
        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0"><Icon size={15} className="text-gray-500" /></div>
        <div className="flex-1 text-left">
          <p className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>{title}</p>
          <p className="text-[11px] text-gray-400">{desc}</p>
        </div>
        {open ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-4 pb-4 border-t border-gray-100 pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FieldRow({ label, value }: { label: string; value: string }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <div className="flex-1">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider" style={{ fontWeight: 500 }}>{label}</p>
        {editing ? (
          <div className="flex items-center gap-1.5 mt-0.5">
            <input value={val} onChange={(e) => setVal(e.target.value)} className="px-2 py-1 bg-gray-50 border border-gray-200 rounded text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            <button onClick={() => { setEditing(false); toast.success(`${label} updated`); }} className="text-emerald-600 p-0.5"><Save size={12} /></button>
            <button onClick={() => { setEditing(false); setVal(value); }} className="text-gray-400 p-0.5"><X size={12} /></button>
          </div>
        ) : (
          <p className="text-[13px] text-gray-800 mt-0.5" style={{ fontWeight: 500 }}>{val}</p>
        )}
      </div>
      {!editing && <button onClick={() => setEditing(true)} className="text-gray-300 hover:text-emerald-600 p-1"><Pencil size={12} /></button>}
    </div>
  );
}

function ToggleRow({ label, desc, defaultOn = false }: { label: string; desc?: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>{label}</p>
        {desc && <p className="text-[10px] text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <button onClick={() => { setOn(!on); toast.success(`${label} ${!on ? "enabled" : "disabled"}`); }}
        className={`w-8 h-[18px] rounded-full transition-colors relative shrink-0 ${on ? "bg-emerald-500" : "bg-gray-300"}`}>
        <span className={`absolute top-[2px] w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-all ${on ? "left-[16px]" : "left-[2px]"}`} />
      </button>
    </div>
  );
}

const teamMembers = [
  { name: "John Kato", email: "john@greentech.ug", role: "Admin", avatar: "JK" },
  { name: "Sarah Nambi", email: "sarah@greentech.ug", role: "Data Entry", avatar: "SN" },
  { name: "Peter Okello", email: "peter@greentech.ug", role: "Viewer", avatar: "PO" },
];

export function Settings() {
  const { reportingYear, reportingPeriod, setReportingPeriod, setCompanyInfo, companyName, sector, district } = useAppState();
  const [selectedYear, setSelectedYear] = useState(reportingYear);
  const [selectedPeriod, setSelectedPeriod] = useState(reportingPeriod);

  const handlePeriodSave = () => {
    setReportingPeriod(selectedPeriod);
    setCompanyInfo({ companyName, reportingYear: selectedYear, sector, district });
    toast.success(`Reporting period updated to ${selectedYear} ${selectedPeriod}`);
  };

  return (
    <div className="space-y-3 max-w-2xl">
      <Section icon={Calendar} title="Reporting Period" desc="Set your reporting year and cycle" defaultOpen>
        <div className="space-y-3">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5" style={{ fontWeight: 500 }}>Financial Year</p>
            <div className="flex gap-2">
              {["2023", "2024", "2025", "2026"].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] border transition-all ${selectedYear === yr ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                  style={{ fontWeight: selectedYear === yr ? 600 : 400 }}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5" style={{ fontWeight: 500 }}>Period</p>
            <div className="flex flex-wrap gap-2">
              {["Annual", "H1", "H2", "Q1", "Q2", "Q3", "Q4"].map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedPeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] border transition-all ${selectedPeriod === p ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                  style={{ fontWeight: selectedPeriod === p ? 600 : 400 }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handlePeriodSave}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-[12px] hover:bg-emerald-700"
            style={{ fontWeight: 500 }}
          >
            <Save size={12} /> Save Period
          </button>
        </div>
      </Section>

      <Section icon={Building2} title="Organisation" desc="Company details">
        <FieldRow label="Company Name" value="GreenTech Uganda Ltd" />
        <FieldRow label="District" value="Kampala" />
        <FieldRow label="Sector" value="Manufacturing" />
        <FieldRow label="Employees" value="194" />
      </Section>

      <Section icon={Gauge} title="Emission Factors" desc="Uganda-specific factors">
        <FieldRow label="Grid Factor (MEMD 2023)" value="0.288 kgCO₂/kWh" />
        <FieldRow label="Diesel" value="2.68 kgCO₂/litre" />
        <FieldRow label="LPG" value="2.98 kgCO₂/kg" />
        <FieldRow label="Vehicle" value="0.192 kgCO₂/km" />
      </Section>

      <Section icon={Bell} title="Notifications" desc="Alerts and reminders">
        <ToggleRow label="Monthly data reminder" defaultOn />
        <ToggleRow label="NEMA deadline alerts" defaultOn />
        <ToggleRow label="AI insight notifications" defaultOn />
      </Section>

      <Section icon={Users} title="Team" desc="Manage access">
        <div className="space-y-2">
          {teamMembers.map((m) => (
            <div key={m.email} className="flex items-center gap-2 py-2 border-b border-gray-100 last:border-0">
              <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-[9px]" style={{ fontWeight: 600 }}>{m.avatar}</div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>{m.name}</p>
                <p className="text-[10px] text-gray-400">{m.email}</p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${m.role === "Admin" ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-500"}`} style={{ fontWeight: 500 }}>{m.role}</span>
            </div>
          ))}
        </div>
        <button onClick={() => toast.success("Invitation sent!")} className="mt-3 flex items-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg text-[11px] hover:bg-gray-800" style={{ fontWeight: 500 }}>
          <Plus size={12} /> Invite Member
        </button>
      </Section>
    </div>
  );
}