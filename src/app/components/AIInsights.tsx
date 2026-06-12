import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { useAppState } from "./store";
import { computeInsights, answerQuestion, type Insight } from "./ai-engine";
import { Send, Sparkles, AlertCircle, TrendingDown, TrendingUp, BarChart3, Clock, Leaf, ThumbsUp, ThumbsDown } from "lucide-react";

interface Message { id: string; role: "user" | "ai"; content: string; }

const ICON_MAP: Record<string, typeof AlertCircle> = {
  alert: AlertCircle,
  "trend-down": TrendingDown,
  "trend-up": TrendingUp,
  bar: BarChart3,
  check: ThumbsUp,
  clock: Clock,
  leaf: Leaf,
};

const SEVERITY: Record<Insight["severity"], { bg: string; iconColor: string; badge: string; label: string }> = {
  high: { bg: "bg-red-50", iconColor: "text-red-500", badge: "bg-red-50 text-red-600", label: "High" },
  positive: { bg: "bg-emerald-50", iconColor: "text-emerald-500", badge: "bg-emerald-50 text-emerald-600", label: "Positive" },
  warning: { bg: "bg-amber-50", iconColor: "text-amber-500", badge: "bg-amber-50 text-amber-600", label: "Action" },
  info: { bg: "bg-indigo-50", iconColor: "text-indigo-500", badge: "bg-blue-50 text-blue-600", label: "Info" },
};

export function AIInsights() {
  const { entries, employeeCount, companyName, reportingYear } = useAppState();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, "up" | "down">>({});

  const insights = useMemo(
    () => computeInsights(entries, { employeeCount, companyName, reportingYear }),
    [entries, employeeCount, companyName, reportingYear],
  );

  const handleSend = () => {
    if (!input.trim()) return;
    const response = answerQuestion(input, entries, { employeeCount, companyName, reportingYear });
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), role: "user", content: input },
      { id: (Date.now() + 1).toString(), role: "ai", content: response },
    ]);
    setInput("");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <p className="text-[12px] text-gray-400">Computed from your {entries.length} {entries.length === 1 ? "entry" : "entries"}</p>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full text-[10px]" style={{ fontWeight: 500 }}>
          <Sparkles size={10} /> Data-driven
        </span>
      </div>

      <div className="space-y-2">
        {insights.map((insight, i) => {
          const Icon = ICON_MAP[insight.icon] ?? BarChart3;
          const sev = SEVERITY[insight.severity];
          return (
            <motion.div key={insight.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg ${sev.bg} flex items-center justify-center shrink-0`}>
                  <Icon size={15} className={sev.iconColor} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>{insight.title}</h4>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${sev.badge}`} style={{ fontWeight: 500 }}>{sev.label}</span>
                  </div>
                  <p className="text-[12px] text-gray-500 leading-relaxed whitespace-pre-line">{insight.text}</p>
                  {insight.id !== "empty" && (
                    <div className="flex items-center gap-1 mt-2">
                      <button onClick={() => setFeedbackGiven((p) => ({ ...p, [insight.id]: "up" }))} className={`p-1 rounded transition-colors ${feedbackGiven[insight.id] === "up" ? "bg-emerald-100 text-emerald-600" : "hover:bg-gray-100 text-gray-300"}`}><ThumbsUp size={11} /></button>
                      <button onClick={() => setFeedbackGiven((p) => ({ ...p, [insight.id]: "down" }))} className={`p-1 rounded transition-colors ${feedbackGiven[insight.id] === "down" ? "bg-red-100 text-red-500" : "hover:bg-gray-100 text-gray-300"}`}><ThumbsDown size={11} /></button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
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
                <div className={`max-w-[80%] px-3 py-2 rounded-xl text-[12px] leading-relaxed whitespace-pre-line ${msg.role === "user" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"}`}>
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
            {["What's my biggest source?", "How can I reduce?", "Scope breakdown?", "Any anomalies?", "Am I NEMA-ready?"].map((qq) => (
              <button key={qq} onClick={() => setInput(qq)} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200">{qq}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
