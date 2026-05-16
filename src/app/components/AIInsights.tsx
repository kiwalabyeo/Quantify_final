import { useState } from "react";
import { motion } from "motion/react";
import { Send, Sparkles, AlertCircle, TrendingDown, BarChart3, ThumbsUp, ThumbsDown } from "lucide-react";

interface Message { id: string; role: "user" | "ai"; content: string; }

const insights = [
  { icon: AlertCircle, iconColor: "text-red-500", bg: "bg-red-50", title: "Diesel Surge in March", text: "Diesel consumption was 34% above average. Likely from power outages — verify the data.", severity: "High" },
  { icon: TrendingDown, iconColor: "text-emerald-500", bg: "bg-emerald-50", title: "Scope 2 Dropping", text: "Your Scope 2 emissions dropped 14.6% this quarter. Great progress!", severity: "Positive" },
  { icon: BarChart3, iconColor: "text-indigo-500", bg: "bg-indigo-50", title: "Below Industry Average", text: "Your intensity (0.36 tCO₂e/employee) is 12% below the median for Ugandan manufacturing.", severity: "Info" },
];

const aiResponses: Record<string, string> = {
  "default": "Your total H1 2024 emissions are ~69 tCO₂e, with Scope 2 (electricity) as the dominant contributor. The March diesel anomaly is worth investigating.",
  "biggest": "Your biggest source is Electricity (Umeme) at ~36.4 tCO₂e, accounting for 67% of Q1 emissions.",
  "reduce": "Top actions: 1) Solar PV — offset 30-40% of grid consumption. 2) Optimize generator schedules. 3) Switch canteen from LPG to biogas.",
  "cost": "A 50kW solar system costs ~UGX 180-250M with 3-4 year payback. You'd save ~UGX 8-12M/month and cut Scope 2 by 35%.",
};

export function AIInsights() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [feedbackGiven, setFeedbackGiven] = useState<Record<number, "up" | "down">>({});

  const handleSend = () => {
    if (!input.trim()) return;
    const lower = input.toLowerCase();
    let response = aiResponses.default;
    if (lower.includes("biggest") || lower.includes("largest")) response = aiResponses.biggest;
    if (lower.includes("reduce") || lower.includes("lower")) response = aiResponses.reduce;
    if (lower.includes("cost") || lower.includes("solar")) response = aiResponses.cost;
    setMessages((prev) => [...prev, { id: Date.now().toString(), role: "user", content: input }, { id: (Date.now() + 1).toString(), role: "ai", content: response }]);
    setInput("");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <p className="text-[12px] text-gray-400">Powered by your data</p>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full text-[10px]" style={{ fontWeight: 500 }}>
          <Sparkles size={10} /> Experimental
        </span>
      </div>

      <div className="space-y-2">
        {insights.map((insight, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-lg ${insight.bg} flex items-center justify-center shrink-0`}>
                <insight.icon size={15} className={insight.iconColor} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>{insight.title}</h4>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                    insight.severity === "High" ? "bg-red-50 text-red-600" : insight.severity === "Positive" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                  }`} style={{ fontWeight: 500 }}>{insight.severity}</span>
                </div>
                <p className="text-[12px] text-gray-500 leading-relaxed">{insight.text}</p>
                <div className="flex items-center gap-1 mt-2 ml-auto">
                  <button onClick={() => setFeedbackGiven((p) => ({ ...p, [i]: "up" }))} className={`p-1 rounded transition-colors ${feedbackGiven[i] === "up" ? "bg-emerald-100 text-emerald-600" : "hover:bg-gray-100 text-gray-300"}`}><ThumbsUp size={11} /></button>
                  <button onClick={() => setFeedbackGiven((p) => ({ ...p, [i]: "down" }))} className={`p-1 rounded transition-colors ${feedbackGiven[i] === "down" ? "bg-red-100 text-red-500" : "hover:bg-gray-100 text-gray-300"}`}><ThumbsDown size={11} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chat */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <Sparkles size={13} className="text-indigo-500" />
          <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Ask a Question</h3>
        </div>

        {messages.length > 0 && (
          <div className="max-h-[250px] overflow-y-auto p-4 space-y-3">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] px-3 py-2 rounded-xl text-[12px] leading-relaxed ${msg.role === "user" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"}`}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="p-3 border-t border-gray-100">
          <div className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder="e.g. What's my biggest source?"
              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            <button onClick={handleSend} className="px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"><Send size={14} /></button>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {["What's my biggest source?", "How to reduce?", "Solar cost?"].map((q) => (
              <button key={q} onClick={() => setInput(q)} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200">{q}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
