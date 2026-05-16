import { useState } from "react";
import { Link } from "react-router";
import { apiRequestPasswordReset } from "./supabase-client";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Leaf, Mail, ArrowRight, CheckCircle2 } from "lucide-react";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error("Please enter your email"); return; }
    setLoading(true);
    try {
      await apiRequestPasswordReset(email);
      setSent(true);
      toast.success("Reset link sent. Check your inbox.");
    } catch (err: any) {
      toast.error(err.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[400px]">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Leaf size={16} className="text-white" />
          </div>
          <span className="text-[17px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>
            Quantify<span className="text-emerald-500">AI</span>
          </span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-sm">
          {sent ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto">
                <CheckCircle2 size={22} className="text-emerald-500" />
              </div>
              <h2 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Check your email</h2>
              <p className="text-[13px] text-gray-500">
                We've sent a password reset link to <span className="text-gray-900" style={{ fontWeight: 600 }}>{email}</span>. Click the link to choose a new password.
              </p>
              <button
                onClick={() => { setSent(false); setEmail(""); }}
                className="text-[12px] text-emerald-600"
                style={{ fontWeight: 600 }}
              >
                Send to a different email
              </button>
            </motion.div>
          ) : (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h2 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Reset your password</h2>
                <p className="text-[13px] text-gray-500 mt-0.5">Enter your email and we'll send you a reset link</p>
              </div>

              <div>
                <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Email</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.ug"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-900 text-white rounded-lg text-[13px] hover:bg-gray-800 transition-colors disabled:opacity-60"
                style={{ fontWeight: 600 }}
              >
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Send reset link <ArrowRight size={14} /></>}
              </button>
            </motion.form>
          )}
        </div>

        <p className="text-center text-[11px] text-gray-400 mt-4">
          <Link to="/signin" className="hover:text-gray-600">&larr; Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
