import { createContext, useContext, useState, type ReactNode } from "react";

export interface EmissionEntry {
  id: string;
  category: string;
  categoryIcon: string;
  scope: 1 | 2;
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
  entries: EmissionEntry[];
  notifications: Notification[];
  onboarded: boolean;
  isAuthenticated: boolean;
  userName: string;
  userEmail: string;
  addEntry: (e: Omit<EmissionEntry, "id" | "createdAt">) => void;
  deleteEntry: (id: string) => void;
  updateEntryStatus: (id: string, status: EmissionEntry["status"]) => void;
  markNotificationRead: (id: string) => void;
  setOnboarded: (v: boolean) => void;
  setCompanyInfo: (info: { companyName: string; reportingYear: string; sector: string; district: string }) => void;
  setReportingPeriod: (period: string) => void;
  signIn: (email: string, name: string) => void;
  signOut: () => void;
  totalEmissions: number;
  scope1Total: number;
  scope2Total: number;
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<EmissionEntry[]>(defaultEntries);
  const [notifications, setNotifications] = useState<Notification[]>(defaultNotifications);
  const [onboarded, setOnboarded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [companyName, setCompanyName] = useState("GreenTech Uganda Ltd");
  const [reportingYear, setReportingYear] = useState("2024");
  const [reportingPeriod, setReportingPeriod] = useState("Annual");
  const [sector, setSector] = useState("Manufacturing");
  const [district, setDistrict] = useState("Kampala");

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

  const setCompanyInfo = (info: { companyName: string; reportingYear: string; sector: string; district: string }) => {
    setCompanyName(info.companyName);
    setReportingYear(info.reportingYear);
    setSector(info.sector);
    setDistrict(info.district);
  };

  const signIn = (email: string, name: string) => {
    setIsAuthenticated(true);
    setUserName(name);
    setUserEmail(email);
  };

  const signOut = () => {
    setIsAuthenticated(false);
    setUserName("");
    setUserEmail("");
    setOnboarded(false);
  };

  const totalEmissions = entries.reduce((sum, e) => sum + e.tco2e, 0);
  const scope1Total = entries.filter((e) => e.scope === 1).reduce((sum, e) => sum + e.tco2e, 0);
  const scope2Total = entries.filter((e) => e.scope === 2).reduce((sum, e) => sum + e.tco2e, 0);

  return (
    <AppContext.Provider
      value={{
        companyName, reportingYear, reportingPeriod, sector, district,
        entries, notifications, onboarded, isAuthenticated, userName, userEmail,
        addEntry, deleteEntry, updateEntryStatus,
        markNotificationRead, setOnboarded, setCompanyInfo,
        setReportingPeriod,
        signIn, signOut,
        totalEmissions, scope1Total, scope2Total, employeeCount: 194,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState must be used within AppProvider");
  return ctx;
}