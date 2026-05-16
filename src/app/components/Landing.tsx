import { Link } from "react-router";
import { useState } from "react";
import { motion } from "motion/react";
import {
  Leaf, ArrowRight, BarChart3, BrainCircuit, FileText,
  TrendingDown, Check, Star, Menu, X
} from "lucide-react";

const features = [
  { icon: BarChart3, title: "Track & Measure", desc: "Log Scope 1 & 2 emissions with Uganda-specific MEMD emission factors." },
  { icon: BrainCircuit, title: "AI Insights", desc: "Get anomaly detection and reduction recommendations from your data." },
  { icon: TrendingDown, title: "Forecast & Reduce", desc: "Model reduction scenarios aligned with Uganda's NDC targets." },
  { icon: FileText, title: "Auto Reports", desc: "One-click GHG inventory and NEMA-compliant reports." },
];

const testimonials = [
  { quote: "Quantify AI transformed our environmental compliance. Reports are now auto-generated months ahead.", name: "Sarah Namukasa", role: "Sustainability Lead, Roofings Group", rating: 5 },
  { quote: "The AI found a diesel anomaly costing us UGX 8M/month. Paid for itself in a week.", name: "Peter Okello", role: "Operations Director, Mukwano Industries", rating: 5 },
];

const plans = [
  { name: "Starter", price: "Free", desc: "For small businesses", features: ["50 entries/month", "Basic dashboard", "CSV export"], cta: "Start Free", popular: false },
  { name: "Professional", price: "UGX 350K", period: "/mo", desc: "For growing companies", features: ["Unlimited entries", "AI insights", "NEMA reports", "Carbon credits", "10 users"], cta: "Start Trial", popular: true },
  { name: "Enterprise", price: "Custom", desc: "For large organisations", features: ["Everything in Pro", "Multi-site", "Scope 3", "API access"], cta: "Contact Sales", popular: false },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

export function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
                <Leaf size={14} className="text-white" />
              </div>
              <span className="text-[15px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>
                Quantify<span className="text-emerald-500">AI</span>
              </span>
            </div>

            <div className="hidden md:flex items-center gap-6">
              {["Features", "Pricing"].map((item) => (
                <a key={item} href={`#${item.toLowerCase()}`} className="text-[13px] text-gray-500 hover:text-gray-800 transition-colors" style={{ fontWeight: 500 }}>{item}</a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-2">
              <Link to="/signin" className="px-4 py-2 text-[13px] text-gray-600 hover:text-gray-900 transition-colors" style={{ fontWeight: 500 }}>Sign In</Link>
              <Link to="/signin?tab=register" className="px-4 py-2 bg-gray-900 text-white rounded-lg text-[13px] hover:bg-gray-800 transition-colors" style={{ fontWeight: 500 }}>Get Started</Link>
            </div>

            <button className="md:hidden text-gray-500" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="md:hidden border-t border-gray-100 bg-white">
            <div className="px-4 py-3 space-y-2">
              {["Features", "Pricing"].map((item) => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="block text-[13px] text-gray-600 py-2" style={{ fontWeight: 500 }}>{item}</a>
              ))}
              <div className="pt-2 border-t border-gray-100 space-y-2">
                <Link to="/signin" className="block w-full text-center px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-[13px]" style={{ fontWeight: 500 }}>Sign In</Link>
                <Link to="/signin?tab=register" className="block w-full text-center px-4 py-2.5 bg-gray-900 text-white rounded-lg text-[13px]" style={{ fontWeight: 500 }}>Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] text-emerald-700" style={{ fontWeight: 500 }}>Built for Ugandan businesses</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-[32px] sm:text-[44px] text-gray-900 tracking-tight leading-[1.1]"
              style={{ fontWeight: 800, letterSpacing: "-0.03em" }}
            >
              Track and reduce your{" "}
              <span className="text-emerald-500">carbon footprint</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-[15px] sm:text-[16px] text-gray-500 mt-4 leading-relaxed max-w-lg mx-auto"
            >
              The GHG emissions platform for Ugandan companies. Auto-calculate with local MEMD factors and generate NEMA-compliant reports.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-7"
            >
              <Link
                to="/signin?tab=register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg text-[14px] hover:bg-gray-800 transition-all"
                style={{ fontWeight: 600 }}
              >
                Start Free Trial <ArrowRight size={15} />
              </Link>
              <Link
                to="/signin"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-200 text-gray-600 rounded-lg text-[14px] hover:bg-gray-50 transition-colors"
                style={{ fontWeight: 500 }}
              >
                Sign In
              </Link>
            </motion.div>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-[11px] text-gray-400 mt-3">
              No credit card required. 14-day free trial.
            </motion.p>
          </div>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto"
          >
            {[
              { value: "240+", label: "Companies" },
              { value: "45K", label: "tCO₂e tracked" },
              { value: "98%", label: "NEMA compliance" },
              { value: "32%", label: "Avg. reduction" },
            ].map((stat) => (
              <div key={stat.label} className="text-center py-3">
                <p className="text-[24px] sm:text-[28px] text-gray-900 tracking-tight" style={{ fontWeight: 800 }}>{stat.value}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-lg mx-auto mb-10">
            <h2 className="text-[24px] sm:text-[30px] text-gray-900 tracking-tight" style={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              Everything you need
            </h2>
            <p className="text-[14px] text-gray-500 mt-2">From data entry to NEMA compliance, with Uganda-specific data.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center mb-3">
                  <f.icon size={18} className="text-emerald-600" />
                </div>
                <h3 className="text-[14px] text-gray-900 mb-1" style={{ fontWeight: 600 }}>{f.title}</h3>
                <p className="text-[12px] text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-[24px] sm:text-[30px] text-gray-900 tracking-tight" style={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              Trusted by teams across Uganda
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                className="bg-white rounded-xl border border-gray-200 p-5"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={`star-${t.name}-${j}`} size={12} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-[13px] text-gray-600 leading-relaxed mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-2.5 pt-3 border-t border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-[10px]" style={{ fontWeight: 600 }}>
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-[12px] text-gray-800" style={{ fontWeight: 600 }}>{t.name}</p>
                    <p className="text-[10px] text-gray-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 sm:py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-[24px] sm:text-[30px] text-gray-900 tracking-tight" style={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              Simple pricing
            </h2>
            <p className="text-[14px] text-gray-500 mt-2">Start free. Upgrade when ready.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                className={`rounded-xl p-5 flex flex-col ${
                  plan.popular
                    ? "bg-gray-900 text-white relative"
                    : "bg-white border border-gray-200"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-emerald-500 text-white text-[10px] rounded-full" style={{ fontWeight: 600 }}>Popular</span>
                )}
                <h3 className={`text-[14px] ${plan.popular ? "text-white" : "text-gray-900"}`} style={{ fontWeight: 600 }}>{plan.name}</h3>
                <div className="flex items-baseline gap-0.5 mt-2">
                  <span className="text-[26px] tracking-tight" style={{ fontWeight: 800 }}>{plan.price}</span>
                  {plan.period && <span className={`text-[12px] ${plan.popular ? "text-gray-400" : "text-gray-400"}`}>{plan.period}</span>}
                </div>
                <p className={`text-[11px] mt-1 ${plan.popular ? "text-gray-400" : "text-gray-400"}`}>{plan.desc}</p>
                <ul className="mt-4 space-y-2 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check size={12} className={plan.popular ? "text-emerald-400" : "text-emerald-500"} />
                      <span className={`text-[12px] ${plan.popular ? "text-gray-300" : "text-gray-600"}`}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/signin?tab=register"
                  className={`mt-5 block w-full text-center py-2.5 rounded-lg text-[13px] transition-colors ${
                    plan.popular ? "bg-emerald-500 text-white hover:bg-emerald-400" : "bg-gray-900 text-white hover:bg-gray-800"
                  }`}
                  style={{ fontWeight: 600 }}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="bg-gray-900 rounded-2xl p-8 sm:p-12 text-center">
            <h2 className="text-[24px] sm:text-[32px] text-white tracking-tight" style={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              Ready to start?
            </h2>
            <p className="text-[14px] text-gray-400 mt-2 max-w-md mx-auto">
              Join 240+ Ugandan companies already tracking their carbon footprint.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
              <Link to="/signin?tab=register" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-lg text-[14px] hover:bg-emerald-400 transition-colors" style={{ fontWeight: 600 }}>
                Get Started Free <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center">
                <Leaf size={12} className="text-white" />
              </div>
              <span className="text-[13px] text-gray-900" style={{ fontWeight: 700 }}>Quantify<span className="text-emerald-500">AI</span></span>
            </div>
            <p className="text-[11px] text-gray-400">&copy; 2024 Quantify AI. Built in Kampala, Uganda.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
