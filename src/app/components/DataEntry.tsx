import { useState, useMemo, useEffect } from "react";
import { useAppState } from "./store";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Plus, X, Search, Check, AlertTriangle, Clock, Trash2 } from "lucide-react";
import { resolveSources, iconFor } from "./industry-config";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const scopeBadge = (scope: number) =>
  scope === 1 ? "bg-amber-50 text-amber-600" : scope === 2 ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600";

export function DataEntry() {
  const { entries, addEntry, deleteEntry, updateEntryStatus, enabledSources, customSources } = useAppState();

  // Available categories = the company's enabled + custom sources
  const categories = useMemo(() => resolveSources(enabledSources, customSources), [enabledSources, customSources]);

  const [selected, setSelected] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [month, setMonth] = useState("");
  const [facility, setFacility] = useState("");
  const [units, setUnits] = useState("");
  const [reference, setReference] = useState("");
  const [search, setSearch] = useState("");
  const [filterScope, setFilterScope] = useState<"all" | "1" | "2" | "3">("all");

  // Keep a valid selection as the catalog changes
  useEffect(() => {
    if (categories.length && !categories.some((c) => c.id === selected)) {
      setSelected(categories[0].id);
    }
  }, [categories, selected]);

  const cat = categories.find((c) => c.id === selected);
  const estimated = cat && units ? (parseFloat(units) * cat.factor) / 1000 : 0;

  const handleSubmit = () => {
    if (!cat) return;
    if (!month || !facility || !units) { toast.error("Please fill all required fields"); return; }
    addEntry({ category: cat.label, categoryIcon: cat.id, scope: cat.scope, month, facility, units: parseFloat(units), unitLabel: cat.unit, reference, tco2e: +estimated.toFixed(4), status: "pending" });
    toast.success(`${cat.label} entry added — ${estimated.toFixed(3)} tCO₂e`);
    setMonth(""); setFacility(""); setUnits(""); setReference(""); setShowForm(false);
  };

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filterScope !== "all" && e.scope !== parseInt(filterScope)) return false;
      if (search && !e.category.toLowerCase().includes(search.toLowerCase()) && !e.facility.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [entries, filterScope, search]);

  return (
    <div className="space-y-5">
      {/* Categories */}
      {categories.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <p className="text-[13px] text-gray-500">No emission sources enabled yet.</p>
          <p className="text-[11px] text-gray-400 mt-1">Enable sources in Settings → Industry & Emission Sources.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {categories.map((c) => {
            const Icon = iconFor(c.icon);
            const isActive = selected === c.id;
            return (
              <button key={c.id} onClick={() => setSelected(c.id)}
                className={`text-left rounded-lg p-3 border transition-all ${isActive ? "border-emerald-300 bg-emerald-50" : "border-gray-200 bg-white hover:border-gray-300"}`}>
                <div className="flex items-center justify-between">
                  <Icon size={15} className={isActive ? "text-emerald-600" : "text-gray-400"} />
                  <span className={`text-[8px] px-1 py-0.5 rounded-full ${scopeBadge(c.scope)}`} style={{ fontWeight: 600 }}>S{c.scope}</span>
                </div>
                <p className="text-[11px] text-gray-800 mt-1.5 leading-tight line-clamp-2" style={{ fontWeight: 500 }}>{c.label}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Add form */}
      <AnimatePresence>
        {showForm && cat ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-[14px] text-gray-900" style={{ fontWeight: 600 }}>Log {cat.label}</h3>
                  <p className="text-[11px] text-gray-400">Scope {cat.scope} · {cat.factorLabel}</p>
                </div>
                <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={15} /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Month *</label>
                  <select value={month} onChange={(e) => setMonth(e.target.value)} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                    <option value="">Select</option>
                    {months.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Facility *</label>
                  <input value={facility} onChange={(e) => setFacility(e.target.value)} placeholder="e.g. Main Office" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Units ({cat.unit}) *</label>
                  <input type="number" value={units} onChange={(e) => setUnits(e.target.value)} placeholder={`Enter ${cat.unit}`} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Reference</label>
                  <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="INV-2024-001" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
              </div>

              {estimated > 0 && (
                <div className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200/60">
                  <p className="text-[10px] text-emerald-600 uppercase tracking-wider" style={{ fontWeight: 600 }}>Estimated</p>
                  <p className="text-[22px] text-emerald-700 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>
                    {estimated.toFixed(3)} <span className="text-[12px]" style={{ fontWeight: 500 }}>tCO₂e</span>
                  </p>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-[12px] hover:bg-gray-50" style={{ fontWeight: 500 }}>Cancel</button>
                <button onClick={handleSubmit} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-[12px] hover:bg-gray-800" style={{ fontWeight: 500 }}>Save Entry</button>
              </div>
            </div>
          </motion.div>
        ) : categories.length > 0 ? (
          <button onClick={() => setShowForm(true)} className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-lg text-[12px] text-gray-500 hover:border-emerald-400 hover:text-emerald-600 transition-all flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
            <Plus size={14} /> Add Entry
          </button>
        ) : null}
      </AnimatePresence>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2 border-b border-gray-100">
          <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Entries ({filtered.length})</h3>
          <div className="flex items-center gap-2 sm:ml-auto">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="pl-7 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] w-32 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            </div>
            <select value={filterScope} onChange={(e) => setFilterScope(e.target.value as "all" | "1" | "2" | "3")} className="px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] focus:outline-none">
              <option value="all">All Scopes</option><option value="1">Scope 1</option><option value="2">Scope 2</option><option value="3">Scope 3</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                {["Source", "Month", "Scope", "Data", "tCO₂e", "Status", ""].map((h) => (
                  <th key={h} className={`${h === "tCO₂e" || h === "" ? "text-right" : "text-left"} px-4 py-2 text-[10px] text-gray-400 uppercase tracking-wider`} style={{ fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-2.5">
                    <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>{e.category}</p>
                    <p className="text-[10px] text-gray-400">{e.facility}</p>
                  </td>
                  <td className="px-4 py-2.5 text-[12px] text-gray-500">{e.month}</td>
                  <td className="px-4 py-2.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${scopeBadge(e.scope)}`} style={{ fontWeight: 500 }}>S{e.scope}</span>
                  </td>
                  <td className="px-4 py-2.5 text-[12px] text-gray-500" style={{ fontFeatureSettings: "'tnum'" }}>{e.units.toLocaleString()} {e.unitLabel}</td>
                  <td className="px-4 py-2.5 text-right text-[12px] text-gray-800" style={{ fontWeight: 600, fontFeatureSettings: "'tnum'" }}>{e.tco2e.toFixed(2)}</td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => { const next = e.status === "pending" ? "verified" : e.status === "flagged" ? "pending" : "verified"; updateEntryStatus(e.id, next); toast.success(`Marked as ${next}`); }}
                      className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full ${e.status === "verified" ? "bg-emerald-50 text-emerald-600" : e.status === "pending" ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-500"}`} style={{ fontWeight: 500 }}
                    >
                      {e.status === "verified" ? <Check size={9} /> : e.status === "pending" ? <Clock size={9} /> : <AlertTriangle size={9} />}
                      {e.status.charAt(0).toUpperCase() + e.status.slice(1)}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button onClick={() => { deleteEntry(e.id); toast.success("Deleted"); }} className="text-gray-300 hover:text-red-500 p-1"><Trash2 size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="py-8 text-center"><p className="text-[12px] text-gray-400">No entries found</p></div>}
      </div>
    </div>
  );
}
