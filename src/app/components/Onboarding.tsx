import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppState } from "./store";
import { motion } from "motion/react";
import { Check, Leaf, ArrowRight, ArrowLeft } from "lucide-react";

const steps = [
  { num: 1, label: "Company" },
  { num: 2, label: "Sector" },
  { num: 3, label: "Boundaries" },
  { num: 4, label: "Confirm" },
];

const districts = ["Kampala", "Wakiso", "Mukono", "Jinja", "Mbarara", "Gulu", "Mbale", "Fort Portal"];
const sectors = [
  { icon: "🏭", name: "Manufacturing" }, { icon: "🏨", name: "Hospitality" },
  { icon: "🚛", name: "Transport" }, { icon: "🌾", name: "Agriculture" },
  { icon: "💼", name: "Services" }, { icon: "💻", name: "ICT" },
];

const scope1Sources = ["Diesel generator", "Company vehicles", "LPG / cooking gas"];
const scope2Sources = ["Umeme grid electricity"];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [selectedSector, setSelectedSector] = useState("");
  const [s1, setS1] = useState<string[]>([]);
  const [s2, setS2] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const { setOnboarded } = useAppState();

  const toggle = (list: string[], set: (v: string[]) => void, item: string) =>
    set(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);

  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl p-8 max-w-sm w-full text-center border border-gray-200 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mx-auto mb-4">
            <Check size={24} className="text-white" />
          </div>
          <h1 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>You're all set!</h1>
          <p className="text-[13px] text-gray-500 mt-2">Start logging emissions to generate your first report.</p>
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
      <div className="w-full max-w-[520px]">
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
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Company Info</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">Tell us about your organisation</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[{ label: "Company Name", placeholder: "GreenTech Uganda Ltd" }, { label: "District", placeholder: "Kampala" }].map((f) => (
                  <div key={f.label}>
                    <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>{f.label}</label>
                    <input placeholder={f.placeholder} className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                  </div>
                ))}
                <div>
                  <label className="block mb-1 text-[11px] text-gray-500" style={{ fontWeight: 500 }}>Employees</label>
                  <select className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none">
                    <option>Select range</option>
                    {["1-50", "51-200", "201-500", "500+"].map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Industry Sector</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">Select your primary sector</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {sectors.map((s) => (
                  <button key={s.name} onClick={() => setSelectedSector(s.name)}
                    className={`text-left p-3 rounded-lg border transition-all ${selectedSector === s.name ? "border-gray-900 bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <span className="text-base">{s.icon}</span>
                    <p className="text-[11px] text-gray-800 mt-1" style={{ fontWeight: 500 }}>{s.name}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Emission Sources</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">Select what's relevant to your operations</p>
              </div>
              <div>
                <p className="text-[11px] text-gray-800 mb-2" style={{ fontWeight: 600 }}>Scope 1 — Direct</p>
                <div className="space-y-1.5">
                  {scope1Sources.map((s) => (
                    <label key={s} className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${s1.includes(s) ? "bg-emerald-500 border-emerald-500" : "border-gray-300"}`}>
                        {s1.includes(s) && <Check size={10} className="text-white" />}
                      </div>
                      <input type="checkbox" checked={s1.includes(s)} onChange={() => toggle(s1, setS1, s)} className="sr-only" />
                      <span className="text-[12px] text-gray-600">{s}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[11px] text-gray-800 mb-2" style={{ fontWeight: 600 }}>Scope 2 — Electricity</p>
                <div className="space-y-1.5">
                  {scope2Sources.map((s) => (
                    <label key={s} className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${s2.includes(s) ? "bg-emerald-500 border-emerald-500" : "border-gray-300"}`}>
                        {s2.includes(s) && <Check size={10} className="text-white" />}
                      </div>
                      <input type="checkbox" checked={s2.includes(s)} onChange={() => toggle(s2, setS2, s)} className="sr-only" />
                      <span className="text-[12px] text-gray-600">{s}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>All Done</h2>
                <p className="text-[12px] text-gray-400 mt-0.5">Review and confirm your setup</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                <p className="text-[11px] text-gray-500">Sector: <span className="text-gray-800" style={{ fontWeight: 500 }}>{selectedSector || "Not selected"}</span></p>
                <p className="text-[11px] text-gray-500">Scope 1 sources: <span className="text-gray-800" style={{ fontWeight: 500 }}>{s1.length > 0 ? s1.join(", ") : "None"}</span></p>
                <p className="text-[11px] text-gray-500">Scope 2 sources: <span className="text-gray-800" style={{ fontWeight: 500 }}>{s2.length > 0 ? s2.join(", ") : "None"}</span></p>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            {step > 0 ? (
              <button onClick={() => setStep(step - 1)} className="flex items-center gap-1.5 px-3 py-2 text-[12px] text-gray-500 hover:text-gray-700" style={{ fontWeight: 500 }}>
                <ArrowLeft size={13} /> Back
              </button>
            ) : <div />}
            <button onClick={() => { if (step < 3) setStep(step + 1); else setDone(true); }}
              className="flex items-center gap-1.5 px-5 py-2 bg-gray-900 text-white rounded-lg text-[12px] hover:bg-gray-800" style={{ fontWeight: 500 }}>
              {step < 3 ? <>Continue <ArrowRight size={13} /></> : <>Complete <Check size={13} /></>}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
