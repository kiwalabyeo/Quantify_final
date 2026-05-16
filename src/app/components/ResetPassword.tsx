import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { supabase, apiUpdatePassword } from "./supabase-client";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Leaf, Lock, Eye, EyeOff, ArrowRight, CheckCircle2 } from "lucide-react";

export function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [done, setDone] = useState(false);

  // Rely solely on onAuthStateChange — getSession() races with the PKCE code exchange
  // and can return null before Supabase has finished processing the recovery link.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setHasSession(true);
      } else if (event === "INITIAL_SESSION") {
        // No recovery token present — mark the link as invalid
        if (!session) setHasSession(false);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    if (password !== confirm) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try {
      await apiUpdatePassword(password);
      setDone(true);
      toast.success("Password updated");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err: any) {
      toast.error(err.message || "Failed to update password");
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
          {done ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto">
                <CheckCircle2 size={22} className="text-emerald-500" />
              </div>
              <h2 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Password updated</h2>
              <p className="text-[13px] text-gray-500">Redirecting you to your dashboard…</p>
            </motion.div>
          ) : hasSession === false ? (
            <div className="text-center space-y-3">
              <h2 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Link expired</h2>
              <p className="text-[13px] text-gray-500">
                This reset link is invalid or has expired. Please request a new one.
              </p>
              <Link
                to="/forgot-password"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-900 text-white rounded-lg text-[13px] hover:bg-gray-800 transition-colors"
                style={{ fontWeight: 600 }}
              >
                Request new link
              </Link>
            </div>
          ) : (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h2 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Choose a new password</h2>
                <p className="text-[13px] text-gray-500 mt-0.5">Must be at least 8 characters</p>
              </div>

              <div>
                <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>New password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full pl-9 pr-9 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Confirm password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || hasSession === null}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-900 text-white rounded-lg text-[13px] hover:bg-gray-800 transition-colors disabled:opacity-60"
                style={{ fontWeight: 600 }}
              >
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Update password <ArrowRight size={14} /></>}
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
