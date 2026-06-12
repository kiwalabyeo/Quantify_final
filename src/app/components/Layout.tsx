import { Outlet, NavLink, useLocation, useNavigate } from "react-router";
import { useState, useRef, useEffect } from "react";
import { useAppState } from "./store";
import {
  LayoutDashboard, FolderInput, BarChart3, BrainCircuit, TrendingUp,
  FileText, Leaf, Settings, Bell, Menu, X, ChevronDown,
  LogOut, User, HelpCircle, Calendar, Cloud, CloudOff, Check, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const nav = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/dashboard/data-entry", icon: FolderInput, label: "Data Entry" },
  { to: "/dashboard/emissions", icon: BarChart3, label: "Emissions" },
  { to: "/dashboard/ai-insights", icon: BrainCircuit, label: "AI Insights" },
  { to: "/dashboard/forecasting", icon: TrendingUp, label: "Forecasting" },
  { to: "/dashboard/reports", icon: FileText, label: "Reports" },
  { to: "/dashboard/carbon-credits", icon: Leaf, label: "Carbon Credits" },
];

export function Layout() {
  const { notifications, markNotificationRead, companyName, reportingYear, reportingPeriod, setReportingPeriod, signOut, userName, userEmail, syncStatus, lastSynced, dataLoading } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const periodRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (periodRef.current && !periodRef.current.contains(e.target as Node)) setPeriodOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const pageTitle: Record<string, string> = {
    "/dashboard": "Dashboard", "/dashboard/data-entry": "Data Entry", "/dashboard/emissions": "Emissions",
    "/dashboard/ai-insights": "AI Insights", "/dashboard/forecasting": "Forecasting", "/dashboard/reports": "Reports",
    "/dashboard/carbon-credits": "Carbon Credits", "/dashboard/settings": "Settings",
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-40 lg:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar — light */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-[240px] bg-white border-r border-gray-200 flex flex-col
        transition-transform duration-300 ease-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
      `}>
        {/* Logo */}
        <div className="h-14 flex items-center px-5 gap-2.5 border-b border-gray-100">
          <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Leaf size={14} className="text-white" />
          </div>
          <span className="text-[15px] text-gray-900 tracking-tight" style={{ fontWeight: 700 }}>
            Quantify<span className="text-emerald-500">AI</span>
          </span>
          <button className="lg:hidden ml-auto text-gray-400 hover:text-gray-600" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/dashboard"}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all text-[13px] ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={16} className={isActive ? "text-emerald-600" : "text-gray-400"} />
                  <span style={{ fontWeight: isActive ? 600 : 400 }}>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-3 pb-2 border-t border-gray-100 pt-2">
          <NavLink
            to="/dashboard/settings"
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all text-[13px] ${
                isActive ? "bg-emerald-50 text-emerald-700" : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`
            }
          >
            <Settings size={16} className="text-gray-400" />
            <span style={{ fontWeight: 400 }}>Settings</span>
          </NavLink>
        </div>

        <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-[10px]" style={{ fontWeight: 600 }}>
            {userName ? userName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] text-gray-800 truncate" style={{ fontWeight: 500 }}>{userName || "User"}</p>
            <p className="text-[10px] text-gray-400 truncate">{companyName}</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 lg:px-6 gap-3 shrink-0">
          <button className="lg:hidden text-gray-500 hover:text-gray-700" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>

          <h1 className="text-[15px] text-gray-900 flex-1 flex items-center gap-2" style={{ fontWeight: 600 }}>
            {pageTitle[location.pathname] || "Quantify AI"}
            {/* Sync status indicator */}
            {syncStatus === "saving" && (
              <span className="flex items-center gap-1 text-[10px] text-gray-400" style={{ fontWeight: 400 }}>
                <Loader2 size={11} className="animate-spin" /> Saving...
              </span>
            )}
            {syncStatus === "saved" && (
              <span className="flex items-center gap-1 text-[10px] text-emerald-500" style={{ fontWeight: 400 }}>
                <Check size={11} /> Saved
              </span>
            )}
            {syncStatus === "error" && (
              <span className="flex items-center gap-1 text-[10px] text-red-500" style={{ fontWeight: 400 }}>
                <CloudOff size={11} /> Sync error
              </span>
            )}
            {dataLoading && (
              <span className="flex items-center gap-1 text-[10px] text-gray-400" style={{ fontWeight: 400 }}>
                <Loader2 size={11} className="animate-spin" /> Loading...
              </span>
            )}
          </h1>

          <div className="flex items-center gap-1">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Bell size={17} className="text-gray-400" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-emerald-500 text-white rounded-full text-[9px] flex items-center justify-center" style={{ fontWeight: 600 }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 top-full mt-1 w-[320px] bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <h4 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Notifications</h4>
                      <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full" style={{ fontWeight: 500 }}>{unreadCount} new</span>
                    </div>
                    <div className="max-h-[280px] overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${!n.read ? "bg-emerald-50/30" : ""}`}
                        >
                          <p className="text-[12px] text-gray-800" style={{ fontWeight: n.read ? 400 : 500 }}>{n.title}</p>
                          <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{n.message}</p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-[10px]" style={{ fontWeight: 600 }}>
                  {userName ? userName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "?"}
                </div>
                <ChevronDown size={13} className="text-gray-400 hidden sm:block" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 top-full mt-1 w-[180px] bg-white rounded-xl shadow-lg border border-gray-200 z-50 py-1"
                  >
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>{userName || "User"}</p>
                      <p className="text-[10px] text-gray-400">{userEmail || "—"}</p>
                    </div>
                    {[
                      { icon: User, label: "Profile" },
                      { icon: HelpCircle, label: "Help" },
                    ].map((item) => (
                      <button key={item.label} className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-600 hover:bg-gray-50 transition-colors">
                        <item.icon size={13} /> {item.label}
                      </button>
                    ))}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button onClick={() => { signOut(); navigate("/"); }} className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-red-500 hover:bg-red-50 transition-colors">
                        <LogOut size={13} /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Reporting Period */}
            <div className="relative" ref={periodRef}>
              <button
                onClick={() => setPeriodOpen(!periodOpen)}
                className="flex items-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Calendar size={13} className="text-gray-400" />
                <span className="text-[12px] text-gray-500" style={{ fontWeight: 400 }}>{reportingYear} {reportingPeriod}</span>
                <ChevronDown size={13} className="text-gray-400 hidden sm:block" />
              </button>

              <AnimatePresence>
                {periodOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 top-full mt-1 w-[180px] bg-white rounded-xl shadow-lg border border-gray-200 z-50 py-1"
                  >
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>Reporting Period</p>
                    </div>
                    {[
                      { label: "Q1" },
                      { label: "Q2" },
                      { label: "Q3" },
                      { label: "Q4" },
                    ].map((item) => (
                      <button key={item.label} className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-gray-600 hover:bg-gray-50 transition-colors" onClick={() => setReportingPeriod(item.label)}>
                        {item.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-6 max-w-[1200px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}