import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import {
  supabase,
  setAccessToken,
  apiLoadUserData,
  apiSaveEntries,
  apiSaveSettings,
  apiSaveNotifications,
} from "./supabase-client";
import { BUILTIN_SOURCE_IDS, INDUSTRIES, getRecommendedSources, type SourceDef } from "./industry-config";

export interface EmissionEntry {
  id: string;
  category: string;
  categoryIcon: string;
  scope: 1 | 2 | 3;
  month: string;
  facility: string;
  units: number;
  unitLabel: string;
  reference: string;
  tco2e: number;
  status: "verified" | "pending" | "flagged";
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success";
  read: boolean;
  time: string;
}

interface AppState {
  companyName: string;
  reportingYear: string;
  reportingPeriod: string;
  sector: string;
  district: string;
  industry: string;
  enabledSources: string[];
  customSources: SourceDef[];
  entries: EmissionEntry[];
  notifications: Notification[];
  onboarded: boolean;
  isAuthenticated: boolean;
  userName: string;
  userEmail: string;
  userId: string | null;
  authLoading: boolean;
  dataLoading: boolean;
  lastSynced: Date | null;
  syncStatus: "idle" | "saving" | "saved" | "error";
  addEntry: (e: Omit<EmissionEntry, "id" | "createdAt">) => void;
  deleteEntry: (id: string) => void;
  updateEntryStatus: (id: string, status: EmissionEntry["status"]) => void;
  markNotificationRead: (id: string) => void;
  setOnboarded: (v: boolean) => void;
  setCompanyInfo: (info: { companyName: string; reportingYear: string; sector: string; district: string }) => void;
  setReportingPeriod: (period: string) => void;
  setIndustry: (industryId: string) => void;
  setEnabledSources: (ids: string[]) => void;
  toggleSource: (id: string) => void;
  addCustomSource: (def: SourceDef) => void;
  removeCustomSource: (id: string) => void;
  signIn: (email: string, name: string) => void;
  signOut: () => void;
  totalEmissions: number;
  scope1Total: number;
  scope2Total: number;
  scope3Total: number;
  employeeCount: number;
}

const defaultEntries: EmissionEntry[] = [
  { id: "1", category: "Electricity (Umeme)", categoryIcon: "zap", scope: 2, month: "January", facility: "Main Office Meter", units: 42350, unitLabel: "kWh", reference: "INV-2024-001", tco2e: 12.2, status: "verified", createdAt: "2024-01-31" },
  { id: "2", category: "Electricity (Umeme)", categoryIcon: "zap", scope: 2, month: "February", facility: "Main Office Meter", units: 38900, unitLabel: "kWh", reference: "INV-2024-014", tco2e: 11.2, status: "verified", createdAt: "2024-02-28" },
  { id: "3", category: "Electricity (Umeme)", categoryIcon: "zap", scope: 2, month: "March", facility: "Main Office Meter", units: 45100, unitLabel: "kWh", reference: "INV-2024-028", tco2e: 13.0, status: "verified", createdAt: "2024-03-31" },
  { id: "4", category: "Diesel / Petrol", categoryIcon: "fuel", scope: 1, month: "January", facility: "Backup Generator A", units: 1200, unitLabel: "litres", reference: "PO-2024-003", tco2e: 3.22, status: "verified", createdAt: "2024-01-31" },
  { id: "5", category: "Diesel / Petrol", categoryIcon: "fuel", scope: 1, month: "February", facility: "Backup Generator A", units: 980, unitLabel: "litres", reference: "PO-2024-011", tco2e: 2.63, status: "verified", createdAt: "2024-02-28" },
  { id: "6", category: "Diesel / Petrol", categoryIcon: "fuel", scope: 1, month: "March", facility: "Backup Generator A", units: 2400, unitLabel: "litres", reference: "PO-2024-022", tco2e: 6.43, status: "flagged", createdAt: "2024-03-31" },
  { id: "7", category: "Company Vehicles", categoryIcon: "car", scope: 1, month: "January", facility: "Fleet — 5 vehicles", units: 4200, unitLabel: "km", reference: "FL-2024-001", tco2e: 0.81, status: "verified", createdAt: "2024-01-31" },
  { id: "8", category: "Company Vehicles", categoryIcon: "car", scope: 1, month: "February", facility: "Fleet — 5 vehicles", units: 3800, unitLabel: "km", reference: "FL-2024-008", tco2e: 0.73, status: "verified", createdAt: "2024-02-28" },
  { id: "9", category: "Company Vehicles", categoryIcon: "car", scope: 1, month: "March", facility: "Fleet — 5 vehicles", units: 8200, unitLabel: "km", reference: "FL-2024-015", tco2e: 1.57, status: "pending", createdAt: "2024-03-31" },
  { id: "10", category: "LPG / Cooking Gas", categoryIcon: "flame", scope: 1, month: "January", facility: "Staff Canteen", units: 120, unitLabel: "kg", reference: "LPG-2024-001", tco2e: 0.36, status: "verified", createdAt: "2024-01-31" },
  { id: "11", category: "LPG / Cooking Gas", categoryIcon: "flame", scope: 1, month: "February", facility: "Staff Canteen", units: 110, unitLabel: "kg", reference: "LPG-2024-005", tco2e: 0.33, status: "verified", createdAt: "2024-02-28" },
  { id: "12", category: "LPG / Cooking Gas", categoryIcon: "flame", scope: 1, month: "March", facility: "Staff Canteen", units: 340, unitLabel: "kg", reference: "LPG-2024-009", tco2e: 1.01, status: "pending", createdAt: "2024-03-31" },
  { id: "13", category: "Charcoal / Biomass", categoryIcon: "trees", scope: 1, month: "February", facility: "Canteen Backup", units: 80, unitLabel: "kg", reference: "BIO-2024-002", tco2e: 0.13, status: "verified", createdAt: "2024-02-28" },
  { id: "14", category: "Charcoal / Biomass", categoryIcon: "trees", scope: 1, month: "March", facility: "Canteen Backup", units: 180, unitLabel: "kg", reference: "BIO-2024-005", tco2e: 0.29, status: "pending", createdAt: "2024-03-31" },
  { id: "15", category: "Waste Generated", categoryIcon: "trash", scope: 1, month: "January", facility: "Main Premises", units: 450, unitLabel: "kg", reference: "WST-2024-001", tco2e: 0.26, status: "verified", createdAt: "2024-01-31" },
  { id: "16", category: "Waste Generated", categoryIcon: "trash", scope: 1, month: "March", facility: "Main Premises", units: 520, unitLabel: "kg", reference: "WST-2024-006", tco2e: 0.30, status: "pending", createdAt: "2024-03-31" },
  { id: "17", category: "Electricity (Umeme)", categoryIcon: "zap", scope: 2, month: "April", facility: "Main Office Meter", units: 39200, unitLabel: "kWh", reference: "INV-2024-042", tco2e: 11.29, status: "verified", createdAt: "2024-04-30" },
  { id: "18", category: "Diesel / Petrol", categoryIcon: "fuel", scope: 1, month: "April", facility: "Backup Generator A", units: 870, unitLabel: "litres", reference: "PO-2024-035", tco2e: 2.33, status: "verified", createdAt: "2024-04-30" },
  { id: "19", category: "Company Vehicles", categoryIcon: "car", scope: 1, month: "April", facility: "Fleet — 5 vehicles", units: 5100, unitLabel: "km", reference: "FL-2024-022", tco2e: 0.98, status: "verified", createdAt: "2024-04-30" },
  { id: "20", category: "Electricity (Umeme)", categoryIcon: "zap", scope: 2, month: "May", facility: "Main Office Meter", units: 37500, unitLabel: "kWh", reference: "INV-2024-056", tco2e: 10.80, status: "verified", createdAt: "2024-05-31" },
  { id: "21", category: "Diesel / Petrol", categoryIcon: "fuel", scope: 1, month: "May", facility: "Backup Generator A", units: 750, unitLabel: "litres", reference: "PO-2024-048", tco2e: 2.01, status: "verified", createdAt: "2024-05-31" },
  { id: "22", category: "Electricity (Umeme)", categoryIcon: "zap", scope: 2, month: "June", facility: "Main Office Meter", units: 35800, unitLabel: "kWh", reference: "INV-2024-070", tco2e: 10.31, status: "pending", createdAt: "2024-06-30" },
];

const defaultNotifications: Notification[] = [
  { id: "1", title: "NEMA Deadline Approaching", message: "Your annual NEMA environmental report is due in 47 days. You have 9 of 12 months of data.", type: "warning", read: false, time: "2 hours ago" },
  { id: "2", title: "March Diesel Anomaly", message: "Diesel consumption for March is 34% above your 3-month average. Please review.", type: "warning", read: false, time: "1 day ago" },
  { id: "3", title: "Q1 Report Ready", message: "Your Q1 2024 GHG Inventory Report has been auto-generated and is ready for download.", type: "success", read: false, time: "2 days ago" },
  { id: "4", title: "Scope 2 Reduction Milestone", message: "Congratulations! Your Scope 2 emissions dropped 14.6% this quarter.", type: "success", read: true, time: "3 days ago" },
  { id: "5", title: "New Emission Factor Update", message: "Uganda grid emission factor updated to 0.288 kgCO2/kWh per MEMD 2023 guidelines.", type: "info", read: true, time: "1 week ago" },
];

const AppContext = createContext<AppState | null>(null);

const fallbackState: AppState = {
  companyName: "GreenTech Uganda Ltd",
  reportingYear: "2024",
  reportingPeriod: "Annual",
  sector: "Manufacturing",
  district: "Kampala",
  industry: "",
  enabledSources: [],
  customSources: [],
  entries: [],
  notifications: [],
  onboarded: false,
  isAuthenticated: false,
  userName: "",
  userEmail: "",
  userId: null,
  authLoading: false,
  dataLoading: false,
  lastSynced: null,
  syncStatus: "idle",
  addEntry: () => {},
  deleteEntry: () => {},
  updateEntryStatus: () => {},
  markNotificationRead: () => {},
  setOnboarded: () => {},
  setCompanyInfo: () => {},
  setReportingPeriod: () => {},
  setIndustry: () => {},
  setEnabledSources: () => {},
  toggleSource: () => {},
  addCustomSource: () => {},
  removeCustomSource: () => {},
  signIn: () => {},
  signOut: () => {},
  totalEmissions: 0,
  scope1Total: 0,
  scope2Total: 0,
  scope3Total: 0,
  employeeCount: 194,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<EmissionEntry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>(defaultNotifications);
  const [onboarded, setOnboardedState] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [syncStatus, setSyncStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState("GreenTech Uganda Ltd");
  const [reportingYear, setReportingYear] = useState("2024");
  const [reportingPeriod, setReportingPeriodState] = useState("Annual");
  const [sector, setSector] = useState("Manufacturing");
  const [district, setDistrict] = useState("Kampala");
  const [industry, setIndustryState] = useState("");
  const [enabledSources, setEnabledSourcesState] = useState<string[]>([]);
  const [customSources, setCustomSources] = useState<SourceDef[]>([]);

  // Track if data has been loaded from backend to avoid overwriting with defaults
  const dataLoaded = useRef(false);
  // Debounce save timers
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  // Background retry timer for the initial data load
  const loadRetryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Loads all user data from the backend. On success it hydrates state and marks
  // data as loaded (which enables auto-save). On failure it leaves auto-save
  // disabled and schedules a retry so a cold/paused backend recovers on its own.
  const loadUserData = useCallback(async (localKey: string, attempt = 0) => {
    try {
      const userData = await apiLoadUserData();
      dataLoaded.current = true;
      setLastSynced(new Date());
      setSyncStatus("idle");

      if (userData.entries && Array.isArray(userData.entries) && userData.entries.length > 0) {
        setEntries(userData.entries);
      }
      if (userData.settings) {
        const s = userData.settings;
        if (s.companyName) setCompanyName(s.companyName);
        if (s.reportingYear) setReportingYear(s.reportingYear);
        if (s.reportingPeriod) setReportingPeriodState(s.reportingPeriod);
        if (s.sector) setSector(s.sector);
        if (s.district) setDistrict(s.district);
        if (s.industry) setIndustryState(s.industry);
        if (Array.isArray(s.enabledSources)) setEnabledSourcesState(s.enabledSources);
        if (Array.isArray(s.customSources)) setCustomSources(s.customSources);
        if (s.onboarded) setOnboardedState(true);
        try { localStorage.setItem(localKey, JSON.stringify(s)); } catch {}
      }
      if (userData.notifications && Array.isArray(userData.notifications)) {
        setNotifications(userData.notifications);
      }
    } catch (err) {
      // The app is still usable from the localStorage hydration above; surface
      // the sync state and retry quietly in the background (max ~5 attempts).
      console.error(`Failed to load user data (attempt ${attempt + 1}):`, err);
      setSyncStatus("error");
      if (attempt < 4) {
        if (loadRetryTimer.current) clearTimeout(loadRetryTimer.current);
        loadRetryTimer.current = setTimeout(() => {
          loadUserData(localKey, attempt + 1);
        }, Math.min(15000, 3000 * 2 ** attempt));
      }
    }
  }, []);

  const debouncedSave = useCallback((key: string, saveFn: () => Promise<void> | void) => {
    if (!dataLoaded.current) return;
    if (saveTimers.current[key]) clearTimeout(saveTimers.current[key]);
    saveTimers.current[key] = setTimeout(async () => {
      setSyncStatus("saving");
      try {
        await saveFn();
        setSyncStatus("saved");
        setLastSynced(new Date());
        setTimeout(() => setSyncStatus("idle"), 2000);
      } catch (e) {
        console.error("Sync error:", e);
        setSyncStatus("error");
      }
    }, 800);
  }, []);

  // Listen for auth state changes (session restore on refresh)
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        // Set the token BEFORE any API calls so authHeaders() uses it
        setAccessToken(session.access_token);

        setIsAuthenticated(true);
        setUserId(session.user.id);
        setUserEmail(session.user.email ?? "");
        setUserName(session.user.user_metadata?.name ?? session.user.email?.split("@")[0] ?? "");

        // Hydrate from localStorage first so onboarded state survives backend failures
        const localKey = `qai_settings_${session.user.id}`;
        try {
          const cached = localStorage.getItem(localKey);
          if (cached) {
            const s = JSON.parse(cached);
            if (s.companyName) setCompanyName(s.companyName);
            if (s.reportingYear) setReportingYear(s.reportingYear);
            if (s.reportingPeriod) setReportingPeriodState(s.reportingPeriod);
            if (s.sector) setSector(s.sector);
            if (s.district) setDistrict(s.district);
            if (s.industry) setIndustryState(s.industry);
            if (Array.isArray(s.enabledSources)) setEnabledSourcesState(s.enabledSources);
            if (Array.isArray(s.customSources)) setCustomSources(s.customSources);
            if (s.onboarded) setOnboardedState(true);
          }
        } catch {}

        // Load user data from backend. apiLoadUserData already retries through
        // edge-function cold starts; if it still fails we keep dataLoaded.current
        // false so auto-save won't clobber remote data with local fallbacks, and
        // we schedule a background retry so data lands once the backend wakes.
        setDataLoading(true);
        await loadUserData(localKey);
        setDataLoading(false);
      } else {
        setAccessToken(null);
        setIsAuthenticated(false);
        setUserId(null);
        setUserEmail("");
        setUserName("");
        dataLoaded.current = false;
        if (loadRetryTimer.current) clearTimeout(loadRetryTimer.current);
      }
      setAuthLoading(false);
    });

    return () => {
      subscription.unsubscribe();
      if (loadRetryTimer.current) clearTimeout(loadRetryTimer.current);
    };
  }, [loadUserData]);

  // Auto-save entries when they change
  useEffect(() => {
    if (!userId) return;
    debouncedSave("entries", () => apiSaveEntries(entries));
  }, [entries, userId, debouncedSave]);

  // Auto-save notifications when they change
  useEffect(() => {
    if (!userId) return;
    debouncedSave("notifications", () => apiSaveNotifications(notifications));
  }, [notifications, userId, debouncedSave]);

  const saveSettings = useCallback(() => {
    if (!userId) return;
    const s = { companyName, reportingYear, reportingPeriod, sector, district, industry, enabledSources, customSources, onboarded };
    try { localStorage.setItem(`qai_settings_${userId}`, JSON.stringify(s)); } catch {}
    apiSaveSettings(s);
  }, [userId, companyName, reportingYear, reportingPeriod, sector, district, industry, enabledSources, customSources, onboarded]);

  // Auto-save settings when they change
  useEffect(() => {
    if (!userId) return;
    debouncedSave("settings", saveSettings);
  }, [companyName, reportingYear, reportingPeriod, sector, district, industry, enabledSources, customSources, onboarded, userId, debouncedSave, saveSettings]);

  const addEntry = (e: Omit<EmissionEntry, "id" | "createdAt">) => {
    const newEntry: EmissionEntry = {
      ...e,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split("T")[0],
    };
    setEntries((prev) => [newEntry, ...prev]);
  };

  const deleteEntry = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id));

  const updateEntryStatus = (id: string, status: EmissionEntry["status"]) =>
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));

  const markNotificationRead = (id: string) =>
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const setOnboarded = (v: boolean) => setOnboardedState(v);

  const setCompanyInfo = (info: { companyName: string; reportingYear: string; sector: string; district: string }) => {
    setCompanyName(info.companyName);
    setReportingYear(info.reportingYear);
    setSector(info.sector);
    setDistrict(info.district);
  };

  const setReportingPeriod = (period: string) => setReportingPeriodState(period);

  // Selecting an industry also pre-fills the recommended sources (only if the
  // company hasn't curated its own list yet) and keeps `sector` in sync for
  // backward compat with Reports/Settings.
  const setIndustry = (industryId: string) => {
    setIndustryState(industryId);
    const ind = INDUSTRIES.find((i) => i.id === industryId);
    if (ind) setSector(ind.name);
    setEnabledSourcesState((prev) => (prev.length === 0 ? getRecommendedSources(industryId) : prev));
  };

  const setEnabledSources = (ids: string[]) => setEnabledSourcesState(ids);

  const toggleSource = (id: string) =>
    setEnabledSourcesState((prev) => {
      // When still on the built-in fallback (empty list), seed from it first so
      // toggling a built-in source OFF actually removes it instead of inverting.
      const base = prev.length > 0 ? prev : BUILTIN_SOURCE_IDS;
      return base.includes(id) ? base.filter((s) => s !== id) : [...base, id];
    });

  const addCustomSource = (def: SourceDef) => {
    setCustomSources((prev) => (prev.some((s) => s.id === def.id) ? prev : [...prev, { ...def, custom: true }]));
    setEnabledSourcesState((prev) => (prev.includes(def.id) ? prev : [...prev, def.id]));
  };

  const removeCustomSource = (id: string) => {
    setCustomSources((prev) => prev.filter((s) => s.id !== id));
    setEnabledSourcesState((prev) => prev.filter((s) => s !== id));
  };

  const signIn = (email: string, name: string) => {
    // This is now mainly called after Supabase auth succeeds
    setIsAuthenticated(true);
    setUserName(name);
    setUserEmail(email);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUserName("");
    setUserEmail("");
    setUserId(null);
    setOnboardedState(false);
    dataLoaded.current = false;
    // Reset to empty
    setEntries([]);
    setNotifications(defaultNotifications);
    setCompanyName("GreenTech Uganda Ltd");
    setReportingYear("2024");
    setReportingPeriodState("Annual");
    setSector("Manufacturing");
    setDistrict("Kampala");
    setIndustryState("");
    setEnabledSourcesState([]);
    setCustomSources([]);
  };

  const totalEmissions = entries.reduce((sum, e) => sum + e.tco2e, 0);
  const scope1Total = entries.filter((e) => e.scope === 1).reduce((sum, e) => sum + e.tco2e, 0);
  const scope2Total = entries.filter((e) => e.scope === 2).reduce((sum, e) => sum + e.tco2e, 0);
  const scope3Total = entries.filter((e) => e.scope === 3).reduce((sum, e) => sum + e.tco2e, 0);

  // When a company hasn't curated sources yet, fall back to the built-in set so
  // Data Entry / Dashboard are never empty.
  const effectiveEnabledSources = enabledSources.length > 0 ? enabledSources : BUILTIN_SOURCE_IDS;

  return (
    <AppContext.Provider
      value={{
        companyName, reportingYear, reportingPeriod, sector, district,
        industry, enabledSources: effectiveEnabledSources, customSources,
        entries, notifications, onboarded, isAuthenticated, userName, userEmail,
        userId, authLoading,
        dataLoading,
        lastSynced,
        syncStatus,
        addEntry, deleteEntry, updateEntryStatus,
        markNotificationRead, setOnboarded, setCompanyInfo,
        setReportingPeriod,
        setIndustry, setEnabledSources, toggleSource, addCustomSource, removeCustomSource,
        signIn, signOut,
        totalEmissions, scope1Total, scope2Total, scope3Total, employeeCount: 194,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) return fallbackState;
  return ctx;
}