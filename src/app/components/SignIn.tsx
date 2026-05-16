import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { useAppState } from "./store";
import { apiSignup, apiSignin, apiSignInWithOAuth } from "./supabase-client";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Leaf, Eye, EyeOff, ArrowRight, Mail, Lock, User, Building2, Check } from "lucide-react";

export function SignIn() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, onboarded, authLoading, dataLoading } = useAppState();
  const [tab, setTab] = useState<"signin" | "register">(
    searchParams.get("tab") === "register" ? "register" : "signin"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regCompany, setRegCompany] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  useEffect(() => {
    if (authLoading || dataLoading) return;
    if (isAuthenticated && onboarded) navigate("/dashboard");
    else if (isAuthenticated && !onboarded) navigate("/onboarding");
  }, [isAuthenticated, onboarded, authLoading, dataLoading, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Please fill in all fields"); return; }
    setLoading(true);
    try {
      await apiSignin(email, password);
      toast.success("Welcome back!");
      // Auth state change listener in store will handle the rest
    } catch (err: any) {
      console.error("Sign in error:", err.message);
      toast.error(err.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: "google" | "github") => {
    setOauthLoading(true);
    try {
      await apiSignInWithOAuth(provider);
      // Browser redirects to provider — no further action needed here
    } catch (err: any) {
      toast.error(err.message || "OAuth sign-in failed");
      setOauthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regCompany || !regPassword) { toast.error("Please fill in all fields"); return; }
    if (regPassword.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    if (!agreedTerms) { toast.error("Please agree to the Terms"); return; }
    setLoading(true);
    try {
      await apiSignup(regEmail, regPassword, regName, regCompany);
      // Now sign in automatically
      await apiSignin(regEmail, regPassword);
      toast.success("Account created!");
    } catch (err: any) {
      console.error("Registration error:", err.message);
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[400px]">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Leaf size={16} className="text-white" />
          </div>
          <span className="text-[17px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>
            Quantify<span className="text-emerald-500">AI</span>
          </span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-sm">
          {/* Tabs */}
          <div className="flex bg-gray-100 rounded-lg p-0.5 mb-6">
            <button
              onClick={() => setTab("signin")}
              className={`flex-1 py-2 rounded-md text-[13px] transition-all ${tab === "signin" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
              style={{ fontWeight: tab === "signin" ? 600 : 400 }}
            >Sign In</button>
            <button
              onClick={() => setTab("register")}
              className={`flex-1 py-2 rounded-md text-[13px] transition-all ${tab === "register" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
              style={{ fontWeight: tab === "register" ? 600 : 400 }}
            >Create Account</button>
          </div>

          <AnimatePresence mode="wait">
            {tab === "signin" ? (
              <motion.form key="signin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <h2 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Welcome back</h2>
                  <p className="text-[13px] text-gray-500 mt-0.5">Sign in to your account</p>
                </div>

                <div>
                  <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Email</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.ug" className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Password</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" className="w-full pl-9 pr-9 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link to="/forgot-password" className="text-[11px] text-emerald-600" style={{ fontWeight: 600 }}>
                    Forgot password?
                  </Link>
                </div>

                <button type="submit" disabled={loading || oauthLoading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-900 text-white rounded-lg text-[13px] hover:bg-gray-800 transition-colors disabled:opacity-60" style={{ fontWeight: 600 }}>
                  {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Sign In <ArrowRight size={14} /></>}
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-[11px] text-gray-400">or</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  disabled={loading || oauthLoading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 border border-gray-200 rounded-lg text-[13px] text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60"
                  style={{ fontWeight: 500 }}
                >
                  {oauthLoading ? (
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  )}
                  Continue with Google
                </button>

                <p className="text-center text-[11px] text-gray-500">
                  Don't have an account?{" "}
                  <button type="button" onClick={() => setTab("register")} className="text-emerald-600" style={{ fontWeight: 600 }}>Create one</button>
                </p>
              </motion.form>
            ) : (
              <motion.form key="register" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleRegister} className="space-y-3">
                <div>
                  <h2 className="text-[20px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>Create account</h2>
                  <p className="text-[13px] text-gray-500 mt-0.5">Start tracking for free</p>
                </div>

                <div>
                  <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Full Name</label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="John Kato" className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Work Email</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="john@company.ug" className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Company</label>
                  <div className="relative">
                    <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={regCompany} onChange={(e) => setRegCompany(e.target.value)} placeholder="GreenTech Uganda Ltd" className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Password</label>
                  <input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Min. 8 characters" className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
                </div>

                <label className="flex items-start gap-2 cursor-pointer py-1">
                  <div onClick={() => setAgreedTerms(!agreedTerms)} className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors shrink-0 mt-0.5 ${agreedTerms ? "bg-emerald-500 border-emerald-500" : "border-gray-300"}`}>
                    {agreedTerms && <Check size={10} className="text-white" />}
                  </div>
                  <span className="text-[11px] text-gray-500">I agree to the <span className="text-emerald-600 underline">Terms</span> and <span className="text-emerald-600 underline">Privacy Policy</span></span>
                </label>

                <button type="submit" disabled={loading || oauthLoading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-900 text-white rounded-lg text-[13px] hover:bg-gray-800 transition-colors disabled:opacity-60" style={{ fontWeight: 600 }}>
                  {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Create Account <ArrowRight size={14} /></>}
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-[11px] text-gray-400">or</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  disabled={loading || oauthLoading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 border border-gray-200 rounded-lg text-[13px] text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60"
                  style={{ fontWeight: 500 }}
                >
                  {oauthLoading ? (
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  )}
                  Sign up with Google
                </button>

                <p className="text-center text-[11px] text-gray-500">
                  Already have an account?{" "}
                  <button type="button" onClick={() => setTab("signin")} className="text-emerald-600" style={{ fontWeight: 600 }}>Sign in</button>
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-[11px] text-gray-400 mt-4">
          <Link to="/" className="hover:text-gray-600">&larr; Back to home</Link>
        </p>
      </div>
    </div>
  );
}
