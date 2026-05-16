import { useState } from "react";
import { motion } from "motion/react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingDown, Leaf, Rocket, Sun, Car, Lightbulb, Clock } from "lucide-react";

const scenarios = [
  { id: "bau", name: "Business as Usual", color: "#9ca3af" },
  { id: "moderate", name: "Moderate (-10%/yr)", color: "#10b981" },
  { id: "aggressive", name: "Aggressive (-30%)", color: "#6366f1" },
];

const projectionData = [
  { period: "Q1'23", actual: 85 },
  { period: "Q2'23", actual: 78 },
  { period: "Q3'23", actual: 82 },
  { period: "Q4'23", actual: 76 },
  { period: "Q1'24", actual: 73, bau: 73, moderate: 73, aggressive: 73 },
  { period: "Q2'24", actual: 68, bau: 68, moderate: 68, aggressive: 68 },
  { period: "Q3'24", bau: 72, moderate: 61, aggressive: 50 },
  { period: "Q4'24", bau: 74, moderate: 57, aggressive: 42 },
  { period: "Q1'25", bau: 76, moderate: 53, aggressive: 36 },
  { period: "Q2'25", bau: 78, moderate: 50, aggressive: 31 },
];

const levers = [
  { icon: Sun, name: "Solar PV (50 kW)", savings: 340, cost: "UGX 220M", payback: "3.5 yrs" },
  { icon: Car, name: "Hybrid fleet", savings: 85, cost: "UGX 480M", payback: "5 yrs" },
  { icon: Lightbulb, name: "LED retrofit", savings: 42, cost: "UGX 35M", payback: "1.5 yrs" },
  { icon: Clock, name: "Reduce generator 30%", savings: 95, cost: "UGX 15M", payback: "0.8 yrs" },
];

export function Forecasting() {
  const [selectedScenario, setSelectedScenario] = useState("moderate");
  const [leverStates, setLeverStates] = useState(levers.map(() => false));
  const totalSavings = levers.reduce((s, l, i) => s + (leverStates[i] ? l.savings : 0), 0);

  return (
    <div className="space-y-5">
      <p className="text-[12px] text-gray-400">Project your trajectory and model reductions</p>

      {/* Scenarios */}
      <div className="flex flex-wrap gap-2">
        {scenarios.map((s) => (
          <button key={s.id} onClick={() => setSelectedScenario(s.id)}
            className={`px-3 py-2 rounded-lg text-[12px] border transition-all ${selectedScenario === s.id ? "border-gray-900 bg-white shadow-sm" : "border-gray-200 bg-white hover:border-gray-300"}`}
            style={{ fontWeight: selectedScenario === s.id ? 600 : 400 }}>
            <span className="w-2 h-2 rounded-full inline-block mr-1.5" style={{ backgroundColor: s.color }} />
            {s.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-[13px] text-gray-900 mb-4" style={{ fontWeight: 600 }}>Projection</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="actual" name="Actual" stroke="#111827" strokeWidth={2} dot={{ r: 3 }} connectNulls={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="bau" name="BAU" stroke="#9ca3af" strokeWidth={1.5} strokeDasharray="5 3" dot={false} connectNulls isAnimationActive={false} />
              <Line type="monotone" dataKey="moderate" name="Moderate" stroke="#10b981" strokeWidth={1.5} strokeDasharray="5 3" dot={false} connectNulls isAnimationActive={false} />
              <Line type="monotone" dataKey="aggressive" name="Aggressive" stroke="#6366f1" strokeWidth={1.5} strokeDasharray="5 3" dot={false} connectNulls isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Levers */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-[13px] text-gray-900 mb-3" style={{ fontWeight: 600 }}>Reduction Levers</h3>
          <div className="space-y-2">
            {levers.map((lever, i) => (
              <div key={i} className={`p-3 rounded-lg border transition-all ${leverStates[i] ? "border-emerald-200 bg-emerald-50/50" : "border-gray-200"}`}>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { const ns = [...leverStates]; ns[i] = !ns[i]; setLeverStates(ns); }}
                    className={`w-8 h-[18px] rounded-full transition-colors relative shrink-0 ${leverStates[i] ? "bg-emerald-500" : "bg-gray-300"}`}>
                    <span className={`absolute top-[2px] w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-all ${leverStates[i] ? "left-[16px]" : "left-[2px]"}`} />
                  </button>
                  <p className="text-[11px] text-gray-800 flex-1" style={{ fontWeight: 500 }}>{lever.name}</p>
                </div>
                <div className="flex items-center gap-2 mt-1.5 ml-10">
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded" style={{ fontWeight: 500 }}>-{lever.savings} tCO₂e/yr</span>
                  <span className="text-[9px] text-gray-400">{lever.cost} · {lever.payback}</span>
                </div>
              </div>
            ))}
          </div>
          {totalSavings > 0 && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
              <p className="text-[10px] text-emerald-600 uppercase tracking-wider" style={{ fontWeight: 600 }}>Total Savings</p>
              <p className="text-[18px] text-emerald-700 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>
                -{totalSavings} <span className="text-[10px]" style={{ fontWeight: 500 }}>tCO₂e/yr</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}