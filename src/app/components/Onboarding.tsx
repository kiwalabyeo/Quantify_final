import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppState } from "./store";
import { motion } from "motion/react";
import { Check, Leaf, ArrowRight, ArrowLeft, Plus, X } from "lucide-react";
import {
  INDUSTRIES, getRecommendedSources, resolveSources, groupByScope,
  iconFor, type SourceDef, type Scope,
} from "./industry-config";

const steps = [
  { num: 1, label: "Company" },
  { num: 2, label: "Industry" },
  { num: 3, label: "Sources" },
  { num: 4, label: "Confirm" },
];

const employeeRanges = ["1-50", "51-200", "201-500", "500+"];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const { reportingYear, setCompanyInfo, setIndustry, setEnabledSources, addCustomSource, setOnboarded } = useAppState();

  // Company
  const [companyName, setCompanyName] = useState("");
  const [district, setDistrict] = useState("");
  const [employees, setEmployees] = useState("");

  // Industry + sources
  const [industryId, setIndustryId] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [customSources, setCustomSourcesLocal] = useState<SourceDef[]>([]);

  // Custom source form
  const [showCustom, setShowCustom] = useState(false);
  const [cLabel, setCLabel] = useState("");
  const [cScope, setCScope] = useState<Scope>(1);
  const [cUnit, setCUnit] = useState("");
  const [cFactor, setCFactor] = useState("");

  const chooseIndustry = (id: string) => {
    setIndustryId(id);
    setSelected(getRecommendedSources(id));
  };

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const addCustom = () => {
    if (!cLabel.trim() || !cUnit.trim() || !cFactor) return;
    const factor = parseFloat(cFactor);
    const def: SourceDef = {
      id: `custom_${Date.now()}`,
      label: cLabel.trim(),
      scope: cScope,
      unit: cUnit.trim(),
      factor,
      factorLabel: `${factor} kgCO₂/${cUnit.trim()}`,
      icon: "box",
      custom: true,
    };
    setCustomSourcesLocal((prev) => [...prev, def]);
    setSelected((prev) => [...prev, def.id]);
    setCLabel(""); setCUnit(""); setCFactor(""); setCScope(1); setShowCustom(false);
  };

  // Sources to display in step 3 = recommended catalog sources + any custom added
  const recommendedDefs = resolveSources(getRecommendedSources(industryId), customSources);
  const displaySources = [...recommendedDefs, ...customSources.filter((c) => !recommendedDefs.some((r) => r.id === c.id))];
  const grouped = groupByScope(displaySources);

  const industryName = INDUSTRIES.find((i) => i.id === industryId)?.name ?? "";
  const selectedDefs = resolveSources(selected, customSources);
  const countByScope = (scope: Scope) => selectedDefs.filter((s) => s.scope === scope).length;

  const canContinue = () => {
    if (step === 1) return !!industryId;
    return true;
  };

  const complete = () => {
    // Register custom sources, then lock in the exact enabled set
    customSources.forEach((c) => addCustomSource(c));
    setIndustry(industryId);
    setEnabledSources(selected);
    setCompanyInfo({
      companyName: companyName.trim() || "My Company",
      reportingYear,
      sector: industryName,
      district: district.trim() || "Kampala",
    });
    setDone(true);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl p-8 max-w-sm w-full text-center border border-gray-200 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mx-auto mb-4">
            <Check size={24} className="text-white" />
          </div>
          <h1 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>You're all set!</h1>
          <p className="text-[13px] text-gray-500 mt-2">Your {industryName || "company"} workspace is ready. Start logging emissions to generate your first report.</p>
          <div className="flex flex-col gap-2 mt-6">
            <button onClick={() => { setOnboarded(true); navigate("/dashboard/data-entry"); }} className="px-4 py-2.5 bg-gray-900 text-white rounded-lg text-[13px] hover:bg-gray-800 flex items-center justify-center gap-2" style={{ fontWeight: 500 }}>
              Log First Emissions <ArrowRight size={14} />
            </button>
            <button onClick={() => { setOnboarded(true); navigate("/dashboard"); }} className="px-4 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-[13px] hover:bg-gray-50" style={{ fontWeight: 500 }}>
              Go to Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[560px]">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Leaf size={14} className="text-white" />
          </div>
          <span className="text-[15px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Quantify<span className="text-emerald-500">AI</span></span>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-1 mb-6">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center gap-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] transition-all ${i < step ? "bg-emerald-500 text-white" : i === step ? "bg-gray-900 text-white" : "bg-gray-200 text-gray-400"}`} style={{ fontWeight: 600 }}>
                {i < step ? <Check size={11} /> : s.num}
              </div>
              <span className={`text-[10px] hidden sm:inline ${i <= step ? "text-gray-800" : "text-gray-400"}`} style={{ fontWeight: i === step ? 600 : 400 }}>{s.label}</span>
              {i < steps.length - 1 && <div className={`w-6 sm:w-8 h-px ${i < step ? "bg-emerald-400" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-sm">

          {/* Step 1 — Company */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Company Info</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">Tell us about your organisation</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Company Name</label>
                  <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="GreenTech Uganda Ltd" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>District</label>
                  <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Kampala" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Employees</label>
                  <select value={employees} onChange={(e) => setEmployees(e.target.value)} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none">
                    <option value="">Select range</option>
                    {employeeRanges.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2 — Industry */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Select Industry</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">We'll tailor your sources and dashboard to your sector</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {INDUSTRIES.map((ind) => (
                  <button key={ind.id} onClick={() => chooseIndustry(ind.id)}
                    className={`text-left p-3 rounded-lg border transition-all ${industryId === ind.id ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500/20" : "border-gray-200 hover:border-gray-300"}`}>
                    <span className="text-base">{ind.icon}</span>
                    <p className="text-[11px] text-gray-800 mt-1 leading-tight" style={{ fontWeight: 500 }}>{ind.name}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3 — Sources */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Emission Sources</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">Recommended for {industryName} — toggle what's relevant</p>
              </div>

              {grouped.map((group) => (
                <div key={group.scope}>
                  <p className="text-[11px] text-gray-800 mb-2" style={{ fontWeight: 600 }}>{group.label}</p>
                  <div className="space-y-1.5">
                    {group.sources.map((src) => {
                      const Icon = iconFor(src.icon);
                      const on = selected.includes(src.id);
                      return (
                        <label key={src.id} className="flex items-center gap-2.5 p-2.5 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors shrink-0 ${on ? "bg-emerald-500 border-emerald-500" : "border-gray-300"}`}>
                            {on && <Check size={10} className="text-white" />}
                          </div>
                          <input type="checkbox" checked={on} onChange={() => toggle(src.id)} className="sr-only" />
                          <Icon size={14} className="text-gray-400 shrink-0" />
                          <span className="flex-1 text-[12px] text-gray-700">{src.label}</span>
                          <span className="text-[10px] text-gray-400 hidden sm:inline">{src.factorLabel}</span>
                          {src.custom && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-500" style={{ fontWeight: 500 }}>Custom</span>}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Add custom source */}
              {showCustom ? (
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-gray-700" style={{ fontWeight: 600 }}>Add custom source</p>
                    <button onClick={() => setShowCustom(false)} className="text-gray-400 hover:text-gray-600"><X size={13} /></button>
                  </div>
                  <input value={cLabel} onChange={(e) => setCLabel(e.target.value)} placeholder="Source name (e.g. Borehole pump diesel)" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                  <div className="grid grid-cols-3 gap-2">
                    <select value={cScope} onChange={(e) => setCScope(parseInt(e.target.value) as Scope)} className="px-2 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none">
                      <option value={1}>Scope 1</option><option value={2}>Scope 2</option><option value={3}>Scope 3</option>
                    </select>
                    <input value={cUnit} onChange={(e) => setCUnit(e.target.value)} placeholder="Unit (litres)" className="px-2 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                    <input value={cFactor} onChange={(e) => setCFactor(e.target.value)} type="number" placeholder="kgCO₂/unit" className="px-2 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                  </div>
                  <button onClick={addCustom} className="w-full py-2 bg-gray-900 text-white rounded-lg text-[12px] hover:bg-gray-800" style={{ fontWeight: 500 }}>Add Source</button>
                </div>
              ) : (
                <button onClick={() => setShowCustom(true)} className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-lg text-[12px] text-gray-500 hover:border-emerald-400 hover:text-emerald-600 transition-all flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
                  <Plus size={14} /> Add custom source
                </button>
              )}
            </div>
          )}

          {/* Step 4 — Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>All Done</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">Review and confirm your setup</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                <p className="text-[11px] text-gray-500">Company: <span className="text-gray-800" style={{ fontWeight: 500 }}>{companyName || "My Company"}</span></p>
                <p className="text-[11px] text-gray-500">Industry: <span className="text-gray-800" style={{ fontWeight: 500 }}>{industryName || "Not selected"}</span></p>
                <p className="text-[11px] text-gray-500">Sources enabled: <span className="text-gray-800" style={{ fontWeight: 500 }}>{selected.length}</span> ({countByScope(1)} Scope 1 · {countByScope(2)} Scope 2 · {countByScope(3)} Scope 3)</p>
              </div>
              <p className="text-[11px] text-gray-400">You can change your industry and sources anytime in Settings.</p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            {step > 0 ? (
              <button onClick={() => setStep(step - 1)} className="flex items-center gap-1.5 px-3 py-2 text-[12px] text-gray-500 hover:text-gray-700" style={{ fontWeight: 500 }}>
                <ArrowLeft size={13} /> Back
              </button>
            ) : <div />}
            <button onClick={() => { if (step < 3) { if (canContinue()) setStep(step + 1); } else complete(); }}
              disabled={!canContinue()}
              className={`flex items-center gap-1.5 px-5 py-2 rounded-lg text-[12px] ${canContinue() ? "bg-gray-900 text-white hover:bg-gray-800" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`} style={{ fontWeight: 500 }}>
              {step < 3 ? <>Continue <ArrowRight size={13} /></> : <>Complete <Check size={13} /></>}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
