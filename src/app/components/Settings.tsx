import { useAppState } from "./store";
import { apiInviteMember, apiLoadTeam, apiRemoveMember, apiUpdateMemberRole } from "./supabase-client";
import React from "react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Building2, Gauge, Bell, Users, ChevronDown, ChevronUp, Plus, Pencil, Save, X, Calendar, Trash2, Mail, Shield, Eye, Edit3, Loader2, Factory, Check } from "lucide-react";
import {
  INDUSTRIES, SOURCE_CATALOG, groupByScope, iconFor, type SourceDef, type Scope,
} from "./industry-config";

interface FieldDef { label: string; stateKey: string; }

interface SectionProps { icon: typeof Building2; title: string; desc: string; defaultOpen?: boolean; children: React.ReactNode; }

function Section({ icon: Icon, title, desc, defaultOpen = false, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 p-4 hover:bg-gray-50/50 transition-colors cursor-pointer">
        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0"><Icon size={15} className="text-gray-500" /></div>
        <div className="flex-1 text-left">
          <p className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>{title}</p>
          <p className="text-[11px] text-gray-400">{desc}</p>
        </div>
        {open ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-4 pb-4 border-t border-gray-100 pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FieldRow({ label, value, onSave }: { label: string; value: string; onSave?: (val: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);

  // Sync with external value changes
  useEffect(() => { setVal(value); }, [value]);

  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <div className="flex-1">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider" style={{ fontWeight: 500 }}>{label}</p>
        {editing ? (
          <div className="flex items-center gap-1.5 mt-0.5">
            <input value={val} onChange={(e) => setVal(e.target.value)} className="px-2 py-1 bg-gray-50 border border-gray-200 rounded text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            <button onClick={() => { setEditing(false); onSave?.(val); toast.success(`${label} updated`); }} className="text-emerald-600 p-0.5 cursor-pointer"><Save size={12} /></button>
            <button onClick={() => { setEditing(false); setVal(value); }} className="text-gray-400 p-0.5 cursor-pointer"><X size={12} /></button>
          </div>
        ) : (
          <p className="text-[13px] text-gray-800 mt-0.5" style={{ fontWeight: 500 }}>{val}</p>
        )}
      </div>
      {!editing && <button onClick={() => setEditing(true)} className="text-gray-300 hover:text-emerald-600 p-1 cursor-pointer"><Pencil size={12} /></button>}
    </div>
  );
}

function ToggleRow({ label, desc, defaultOn = false, onToggle }: { label: string; desc?: string; defaultOn?: boolean; onToggle?: (on: boolean) => void }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>{label}</p>
        {desc && <p className="text-[10px] text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <button onClick={() => { const next = !on; setOn(next); onToggle?.(next); toast.success(`${label} ${next ? "enabled" : "disabled"}`); }}
        className={`w-8 h-[18px] rounded-full transition-colors relative shrink-0 cursor-pointer ${on ? "bg-emerald-500" : "bg-gray-300"}`}>
        <span className={`absolute top-[2px] w-3.5 h-3.5 bg-white rounded-full shadow-sm transition-all ${on ? "left-[16px]" : "left-[2px]"}`} />
      </button>
    </div>
  );
}

function IndustrySourcesSection() {
  const { industry, enabledSources, customSources, setIndustry, toggleSource, addCustomSource, removeCustomSource } = useAppState();

  const [showCustom, setShowCustom] = useState(false);
  const [cLabel, setCLabel] = useState("");
  const [cScope, setCScope] = useState<Scope>(1);
  const [cUnit, setCUnit] = useState("");
  const [cFactor, setCFactor] = useState("");

  // All catalog sources + custom sources, grouped by scope
  const allSources: SourceDef[] = [...SOURCE_CATALOG, ...customSources];
  const grouped = groupByScope(allSources);

  const handleAddCustom = () => {
    if (!cLabel.trim() || !cUnit.trim() || !cFactor) { toast.error("Fill in name, unit and factor"); return; }
    const factor = parseFloat(cFactor);
    addCustomSource({
      id: `custom_${Date.now()}`,
      label: cLabel.trim(),
      scope: cScope,
      unit: cUnit.trim(),
      factor,
      factorLabel: `${factor} kgCO₂/${cUnit.trim()}`,
      icon: "box",
      custom: true,
    });
    setCLabel(""); setCUnit(""); setCFactor(""); setCScope(1); setShowCustom(false);
    toast.success("Custom source added");
  };

  return (
    <div className="space-y-4">
      {/* Industry */}
      <div>
        <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5" style={{ fontWeight: 500 }}>Industry</p>
        <select
          value={industry}
          onChange={(e) => { setIndustry(e.target.value); toast.success("Industry updated — recommended sources refreshed"); }}
          className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          <option value="">Select industry</option>
          {INDUSTRIES.map((ind) => <option key={ind.id} value={ind.id}>{ind.icon} {ind.name}</option>)}
        </select>
      </div>

      {/* Sources by scope */}
      {grouped.map((group) => (
        <div key={group.scope}>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5" style={{ fontWeight: 500 }}>{group.label}</p>
          <div className="space-y-1">
            {group.sources.map((src) => {
              const Icon = iconFor(src.icon);
              const on = enabledSources.includes(src.id);
              return (
                <div key={src.id} className="flex items-center gap-2.5 py-1.5">
                  <button
                    onClick={() => toggleSource(src.id)}
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors shrink-0 ${on ? "bg-emerald-500 border-emerald-500" : "border-gray-300"}`}
                  >
                    {on && <Check size={10} className="text-white" />}
                  </button>
                  <Icon size={14} className="text-gray-400 shrink-0" />
                  <span className="flex-1 text-[12px] text-gray-700">{src.label}</span>
                  <span className="text-[10px] text-gray-400 hidden sm:inline">{src.factorLabel}</span>
                  {src.custom && (
                    <button onClick={() => removeCustomSource(src.id)} className="text-gray-300 hover:text-red-500 p-0.5"><Trash2 size={12} /></button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Add custom */}
      {showCustom ? (
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-gray-700" style={{ fontWeight: 600 }}>Add custom source</p>
            <button onClick={() => setShowCustom(false)} className="text-gray-400 hover:text-gray-600"><X size={13} /></button>
          </div>
          <input value={cLabel} onChange={(e) => setCLabel(e.target.value)} placeholder="Source name" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
          <div className="grid grid-cols-3 gap-2">
            <select value={cScope} onChange={(e) => setCScope(parseInt(e.target.value) as Scope)} className="px-2 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none">
              <option value={1}>Scope 1</option><option value={2}>Scope 2</option><option value={3}>Scope 3</option>
            </select>
            <input value={cUnit} onChange={(e) => setCUnit(e.target.value)} placeholder="Unit" className="px-2 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            <input value={cFactor} onChange={(e) => setCFactor(e.target.value)} type="number" placeholder="kgCO₂/unit" className="px-2 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <button onClick={handleAddCustom} className="w-full py-2 bg-gray-900 text-white rounded-lg text-[12px] hover:bg-gray-800" style={{ fontWeight: 500 }}>Add Source</button>
        </div>
      ) : (
        <button onClick={() => setShowCustom(true)} className="flex items-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg text-[11px] hover:bg-gray-800" style={{ fontWeight: 500 }}>
          <Plus size={12} /> Add custom source
        </button>
      )}
    </div>
  );
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Data Entry" | "Viewer";
  avatar: string;
  status: "active" | "pending";
  addedAt: string;
}

const roleColors: Record<string, string> = {
  Admin: "bg-emerald-50 text-emerald-600",
  Editor: "bg-blue-50 text-blue-600",
  "Data Entry": "bg-amber-50 text-amber-600",
  Viewer: "bg-gray-100 text-gray-500",
};

const roleIcons: Record<string, typeof Shield> = {
  Admin: Shield,
  Editor: Edit3,
  "Data Entry": Pencil,
  Viewer: Eye,
};

const roles: TeamMember["role"][] = ["Admin", "Editor", "Data Entry", "Viewer"];

export function Settings() {
  const { reportingYear, reportingPeriod, setReportingPeriod, setCompanyInfo, companyName, sector, district, userName, userEmail } = useAppState();
  const [selectedYear, setSelectedYear] = useState(reportingYear);
  const [selectedPeriod, setSelectedPeriod] = useState(reportingPeriod);
  const [employees, setEmployees] = useState("194");

  // Team management state
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { id: "owner", name: userName || "You", email: userEmail || "you@company.ug", role: "Admin", avatar: (userName || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2), status: "active", addedAt: "Owner" },
  ]);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("Viewer");
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [inviteSending, setInviteSending] = useState(false);
  const [teamLoading, setTeamLoading] = useState(false);

  // Load team from backend on mount
  useEffect(() => {
    (async () => {
      try {
        setTeamLoading(true);
        const backendTeam = await apiLoadTeam();
        if (Array.isArray(backendTeam) && backendTeam.length > 0) {
          const mapped: TeamMember[] = backendTeam.map((m: any) => ({
            id: m.id || m.email,
            name: m.name || m.email?.split("@")[0] || "",
            email: m.email,
            role: m.role || "Viewer",
            avatar: (m.name || m.email || "?").split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2),
            status: m.status || "pending",
            addedAt: m.invitedAt ? new Date(m.invitedAt).toLocaleDateString("en-UG", { day: "numeric", month: "short", year: "numeric" }) : "Invited",
          }));
          setTeamMembers(prev => [prev[0], ...mapped]);
        }
      } catch (e) {
        console.error("Failed to load team:", e);
      } finally {
        setTeamLoading(false);
      }
    })();
  }, []);

  // Sync owner info
  useEffect(() => {
    setTeamMembers(prev => prev.map(m => m.id === "owner" ? {
      ...m,
      name: userName || "You",
      email: userEmail || "you@company.ug",
      avatar: (userName || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2),
    } : m));
  }, [userName, userEmail]);

  // Sync local state with store when store values change (e.g. after backend load)
  useEffect(() => { setSelectedYear(reportingYear); }, [reportingYear]);
  useEffect(() => { setSelectedPeriod(reportingPeriod); }, [reportingPeriod]);

  const handlePeriodSave = () => {
    setReportingPeriod(selectedPeriod);
    setCompanyInfo({ companyName, reportingYear: selectedYear, sector, district });
    toast.success(`Reporting period updated to ${selectedYear} ${selectedPeriod}`);
  };

  const updateCompanyField = (field: string, value: string) => {
    const info = { companyName, reportingYear: selectedYear, sector, district };
    if (field === "companyName") info.companyName = value;
    if (field === "sector") info.sector = value;
    if (field === "district") info.district = value;
    setCompanyInfo(info);
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) { toast.error("Email is required"); return; }
    if (!inviteEmail.includes("@")) { toast.error("Please enter a valid email"); return; }
    if (teamMembers.some(m => m.email === inviteEmail.trim())) { toast.error("This email is already on the team"); return; }
    setInviteSending(true);
    apiInviteMember(inviteEmail.trim(), inviteName.trim(), inviteRole)
      .then(() => {
        const newMember: TeamMember = {
          id: Date.now().toString(),
          name: inviteName.trim() || inviteEmail.split("@")[0],
          email: inviteEmail.trim(),
          role: inviteRole,
          avatar: (inviteName.trim() || inviteEmail).split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2),
          status: "pending",
          addedAt: new Date().toLocaleDateString("en-UG", { day: "numeric", month: "short", year: "numeric" }),
        };
        setTeamMembers(prev => [...prev, newMember]);
        setInviteName("");
        setInviteEmail("");
        setInviteRole("Viewer");
        setShowInviteForm(false);
        toast.success(`Invitation sent to ${newMember.email}`);
      })
      .catch(e => {
        console.error("Failed to invite member:", e);
        toast.error("Failed to send invitation");
      })
      .finally(() => {
        setInviteSending(false);
      });
  };

  const handleChangeRole = (id: string, newRole: TeamMember["role"]) => {
    setTeamMembers(prev => prev.map(m => m.id === id ? { ...m, role: newRole } : m));
    setEditingMemberId(null);
    toast.success("Role updated");
    apiUpdateMemberRole(id, newRole).catch(e => console.error("Failed to update role:", e));
  };

  const handleRemoveMember = (id: string) => {
    const member = teamMembers.find(m => m.id === id);
    setTeamMembers(prev => prev.filter(m => m.id !== id));
    setConfirmDeleteId(null);
    toast.success(`${member?.name} removed from team`);
    apiRemoveMember(id).catch(e => console.error("Failed to remove member:", e));
  };

  return (
    <div className="space-y-3 max-w-2xl">
      <Section icon={Calendar} title="Reporting Period" desc="Set your reporting year and cycle" defaultOpen>
        <div className="space-y-3">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5" style={{ fontWeight: 500 }}>Financial Year</p>
            <div className="flex gap-2">
              {["2023", "2024", "2025", "2026"].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] border transition-all cursor-pointer ${selectedYear === yr ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                  style={{ fontWeight: selectedYear === yr ? 600 : 400 }}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5" style={{ fontWeight: 500 }}>Period</p>
            <div className="flex flex-wrap gap-2">
              {["Annual", "H1", "H2", "Q1", "Q2", "Q3", "Q4"].map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedPeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] border transition-all cursor-pointer ${selectedPeriod === p ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                  style={{ fontWeight: selectedPeriod === p ? 600 : 400 }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handlePeriodSave}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-[12px] hover:bg-emerald-700 cursor-pointer"
            style={{ fontWeight: 500 }}
          >
            <Save size={12} /> Save Period
          </button>
        </div>
      </Section>

      <Section icon={Building2} title="Organisation" desc="Company details">
        <FieldRow label="Company Name" value={companyName} onSave={(v) => updateCompanyField("companyName", v)} />
        <FieldRow label="District" value={district} onSave={(v) => updateCompanyField("district", v)} />
        <FieldRow label="Sector" value={sector} onSave={(v) => updateCompanyField("sector", v)} />
        <FieldRow label="Employees" value={employees} onSave={(v) => setEmployees(v)} />
      </Section>

      <Section icon={Factory} title="Industry & Emission Sources" desc="Tailor tracked sources to your business">
        <IndustrySourcesSection />
      </Section>

      <Section icon={Gauge} title="Emission Factors" desc="Uganda-specific factors">
        <FieldRow label="Grid Factor (MEMD 2023)" value="0.288 kgCO₂/kWh" />
        <FieldRow label="Diesel" value="2.68 kgCO₂/litre" />
        <FieldRow label="LPG" value="2.98 kgCO₂/kg" />
        <FieldRow label="Vehicle" value="0.192 kgCO₂/km" />
      </Section>

      <Section icon={Bell} title="Notifications" desc="Alerts and reminders">
        <ToggleRow label="Monthly data reminder" defaultOn />
        <ToggleRow label="NEMA deadline alerts" defaultOn />
        <ToggleRow label="AI insight notifications" defaultOn />
      </Section>

      <Section icon={Users} title="Team" desc="Manage team members and access">
        <div className="space-y-1">
          {/* Members list */}
          {teamMembers.map((m) => {
            const RoleIcon = roleIcons[m.role] || Eye;
            return (
              <div key={m.id} className="flex items-center gap-2.5 py-2.5 border-b border-gray-100 last:border-0 group/member">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-[10px] shrink-0" style={{ fontWeight: 600 }}>{m.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[12px] text-gray-800 truncate" style={{ fontWeight: 500 }}>{m.name}</p>
                    {m.status === "pending" && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-500 shrink-0" style={{ fontWeight: 500 }}>Pending</span>
                    )}
                    {m.id === "owner" && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-500 shrink-0" style={{ fontWeight: 500 }}>You</span>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-400 truncate">{m.email}{m.addedAt !== "Owner" ? ` · Added ${m.addedAt}` : ""}</p>
                </div>

                {/* Role badge / dropdown */}
                <div className="relative">
                  {editingMemberId === m.id ? (
                    <div className="absolute right-0 top-0 z-10 bg-white border border-gray-200 rounded-xl shadow-lg py-1 w-32">
                      {roles.map(role => (
                        <button
                          key={role}
                          onClick={() => handleChangeRole(m.id, role)}
                          className={`w-full text-left px-3 py-1.5 text-[11px] hover:bg-gray-50 transition-colors flex items-center gap-1.5 ${m.role === role ? "text-emerald-600" : "text-gray-600"}`}
                          style={{ fontWeight: m.role === role ? 600 : 400 }}
                        >
                          {React.createElement(roleIcons[role] || Eye, { size: 10 })}
                          {role}
                        </button>
                      ))}
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button onClick={() => setEditingMemberId(null)} className="w-full text-left px-3 py-1.5 text-[11px] text-gray-400 hover:bg-gray-50">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => m.id !== "owner" && setEditingMemberId(m.id)}
                      className={`text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 ${roleColors[m.role]} ${m.id !== "owner" ? "hover:ring-1 hover:ring-gray-300" : ""}`}
                      style={{ fontWeight: 500 }}
                      disabled={m.id === "owner"}
                    >
                      <RoleIcon size={9} /> {m.role}
                    </button>
                  )}
                </div>

                {/* Remove button */}
                {m.id !== "owner" && (
                  <div className="relative">
                    {confirmDeleteId === m.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleRemoveMember(m.id)}
                          className="text-[10px] px-2 py-1 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                          style={{ fontWeight: 500 }}
                        >
                          Remove
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[10px] px-2 py-1 bg-gray-50 text-gray-500 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(m.id)}
                        className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover/member:opacity-100 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Invite form */}
        <AnimatePresence>
          {showInviteForm && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 p-3 bg-gray-50 rounded-xl space-y-2.5">
                <div className="flex items-center gap-2 mb-1">
                  <Mail size={12} className="text-gray-400" />
                  <p className="text-[11px] text-gray-600" style={{ fontWeight: 500 }}>Invite a new team member</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    placeholder="Full name"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <input
                    placeholder="Email address *"
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 mb-1.5" style={{ fontWeight: 500 }}>Role</p>
                  <div className="flex flex-wrap gap-1.5">
                    {roles.map(role => (
                      <button
                        key={role}
                        onClick={() => setInviteRole(role)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] border transition-all ${inviteRole === role ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
                        style={{ fontWeight: inviteRole === role ? 600 : 400 }}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={handleInvite}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-[11px] hover:bg-emerald-700 transition-colors"
                    style={{ fontWeight: 500 }}
                  >
                    {inviteSending ? <Loader2 size={11} className="animate-spin" /> : <Mail size={11} />} Send Invitation
                  </button>
                  <button
                    onClick={() => { setShowInviteForm(false); setInviteName(""); setInviteEmail(""); }}
                    className="px-3 py-2 text-gray-500 text-[11px] hover:text-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showInviteForm && (
          <button onClick={() => setShowInviteForm(true)} className="mt-3 flex items-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg text-[11px] hover:bg-gray-800" style={{ fontWeight: 500 }}>
            <Plus size={12} /> Invite Member
          </button>
        )}

        {/* Team summary */}
        <div className="mt-3 pt-2 border-t border-gray-100 flex items-center gap-4">
          <span className="text-[10px] text-gray-400">{teamMembers.length} member{teamMembers.length !== 1 ? "s" : ""}</span>
          <span className="text-[10px] text-gray-400">{teamMembers.filter(m => m.status === "pending").length} pending</span>
          <span className="text-[10px] text-gray-400">{teamMembers.filter(m => m.role === "Admin").length} admin{teamMembers.filter(m => m.role === "Admin").length !== 1 ? "s" : ""}</span>
        </div>
      </Section>
    </div>
  );
}