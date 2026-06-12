import { useState, useRef } from "react";
import { useAppState } from "./store";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Leaf, CreditCard, BarChart3, Download, ShieldCheck, MapPin, ArrowRight, Link2, X, Upload, FileImage, Check, Building2, Phone, Mail, Globe } from "lucide-react";

const projects = [
  { name: "Rwoho Forest Reserve", type: "Reforestation", location: "Western Uganda", price: "UGX 85K", cert: "Gold Standard", available: 2500 },
  { name: "Cookstoves — Karamoja", type: "Clean Cookstoves", location: "Karamoja", price: "UGX 62K", cert: "VCS", available: 4200 },
  { name: "Kiira Solar Farm", type: "Solar Energy", location: "Jinja", price: "UGX 110K", cert: "Gold Standard", available: 1800 },
];

const purchased = [
  { date: "12 Mar 2024", project: "Rwoho Forest", qty: 50, certId: "GS-UG-2024-0412", hasReceipt: true },
  { date: "28 Jan 2024", project: "Cookstoves", qty: 40, certId: "VCS-UG-2024-0188", hasReceipt: false },
];

const brokers = [
  { name: "Africa Carbon Exchange", location: "Kampala, Uganda", speciality: "East Africa reforestation & cookstove credits", contact: "+256 700 123 456", email: "info@africacarbonex.ug", verified: true },
  { name: "ClimatePartner EA", location: "Nairobi, Kenya", speciality: "Gold Standard & VCS certified projects", contact: "+254 700 987 654", email: "hello@climatepartner.co.ke", verified: true },
  { name: "Green Credits Uganda", location: "Kampala, Uganda", speciality: "Local offset projects, SME-focused", contact: "+256 780 456 789", email: "credits@greenug.com", verified: false },
];

export function CarbonCredits() {
  const { totalEmissions } = useAppState();
  const totalPurchased = purchased.reduce((s, p) => s + p.qty, 0);
  const [purchaseQty, setPurchaseQty] = useState<Record<number, string>>({});
  const [brokerModalOpen, setBrokerModalOpen] = useState(false);
  const [connectedBrokers, setConnectedBrokers] = useState<Set<string>>(new Set());
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadTarget, setUploadTarget] = useState<number | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Record<number, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePurchase = (name: string, i: number) => {
    const qty = parseInt(purchaseQty[i] || "0");
    if (!qty || qty <= 0) { toast.error("Enter a valid quantity"); return; }
    toast.success(`Purchased ${qty} tCO₂e from ${name}`);
    setPurchaseQty((p) => ({ ...p, [i]: "" }));
  };

  const handleConnectBroker = (name: string) => {
    setConnectedBrokers((prev) => {
      const next = new Set(prev);
      if (next.has(name)) { next.delete(name); toast.success(`Disconnected from ${name}`); }
      else { next.add(name); toast.success(`Connected to ${name}`); }
      return next;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadTarget !== null) {
      setUploadedFiles((prev) => ({ ...prev, [uploadTarget]: file.name }));
      toast.success(`Receipt "${file.name}" uploaded for ${purchased[uploadTarget]?.project}`);
      setUploadModalOpen(false);
      setUploadTarget(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const kpis = [
    { label: "Purchased", value: totalPurchased.toString(), icon: CreditCard, bg: "bg-blue-50", iconColor: "text-blue-600" },
    { label: "Net Gap", value: (totalEmissions - totalPurchased).toFixed(1), icon: BarChart3, bg: "bg-amber-50", iconColor: "text-amber-600" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-[12px] text-gray-400">Purchase offsets and manage your portfolio</p>
        <button
          onClick={() => setBrokerModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-lg text-[12px] hover:bg-indigo-100 transition-colors"
          style={{ fontWeight: 500 }}
        >
          <Link2 size={13} /> Connect Broker
        </button>
      </div>

      {/* Broker modal */}
      <AnimatePresence>
        {brokerModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setBrokerModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-xl border border-gray-200 shadow-xl w-full max-w-lg max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] text-gray-900" style={{ fontWeight: 600 }}>Connect a Carbon Broker</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">Link your account with a verified carbon credit broker</p>
                </div>
                <button onClick={() => setBrokerModalOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={15} /></button>
              </div>

              <div className="p-5 space-y-3 overflow-y-auto max-h-[60vh]">
                {brokers.map((broker) => {
                  const isConnected = connectedBrokers.has(broker.name);
                  return (
                    <div key={broker.name} className={`rounded-xl border p-4 transition-all ${isConnected ? "border-emerald-300 bg-emerald-50/30" : "border-gray-200"}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                            <Building2 size={16} className="text-gray-500" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>{broker.name}</h4>
                              {broker.verified && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded-full" style={{ fontWeight: 500 }}>
                                  <ShieldCheck size={8} /> Verified
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-gray-400">{broker.location}</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-500 mb-2">{broker.speciality}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[10px] text-gray-400 mb-3">
                        <span className="flex items-center gap-0.5"><Phone size={9} /> {broker.contact}</span>
                        <span className="flex items-center gap-0.5"><Mail size={9} /> {broker.email}</span>
                      </div>
                      <button
                        onClick={() => handleConnectBroker(broker.name)}
                        className={`w-full py-2 rounded-lg text-[12px] transition-colors ${
                          isConnected
                            ? "bg-emerald-500 text-white hover:bg-emerald-600"
                            : "bg-gray-900 text-white hover:bg-gray-800"
                        }`}
                        style={{ fontWeight: 500 }}
                      >
                        {isConnected ? <><Check size={12} className="inline mr-1" />Connected</> : "Connect"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload receipt modal */}
      <AnimatePresence>
        {uploadModalOpen && uploadTarget !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { setUploadModalOpen(false); setUploadTarget(null); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-xl border border-gray-200 shadow-xl w-full max-w-sm overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-[14px] text-gray-900" style={{ fontWeight: 600 }}>Upload Receipt</h3>
                <button onClick={() => { setUploadModalOpen(false); setUploadTarget(null); }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={14} /></button>
              </div>
              <div className="p-5">
                <p className="text-[12px] text-gray-500 mb-4">
                  Upload proof of purchase for <strong>{purchased[uploadTarget]?.project}</strong> ({purchased[uploadTarget]?.qty} tCO₂e)
                </p>

                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-all">
                  <Upload size={24} className="text-gray-300 mb-2" />
                  <span className="text-[12px] text-gray-500" style={{ fontWeight: 500 }}>Click to upload</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">PDF, PNG, JPG up to 10MB</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                {uploadedFiles[uploadTarget] && (
                  <div className="mt-3 flex items-center gap-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <FileImage size={13} className="text-emerald-600" />
                    <span className="text-[11px] text-emerald-700" style={{ fontWeight: 500 }}>{uploadedFiles[uploadTarget]}</span>
                    <Check size={12} className="text-emerald-600 ml-auto" />
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connected brokers banner */}
      {connectedBrokers.size > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 flex items-center gap-3">
          <Link2 size={14} className="text-indigo-500 shrink-0" />
          <div className="flex-1">
            <p className="text-[12px] text-indigo-800" style={{ fontWeight: 500 }}>
              Connected to {Array.from(connectedBrokers).join(", ")}
            </p>
            <p className="text-[10px] text-indigo-600">Broker prices and inventory will sync automatically</p>
          </div>
          <button onClick={() => setBrokerModalOpen(true)} className="text-[11px] text-indigo-600 hover:text-indigo-700 shrink-0" style={{ fontWeight: 500 }}>Manage</button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-7 h-7 rounded-lg ${kpi.bg} flex items-center justify-center`}><kpi.icon size={14} className={kpi.iconColor} /></div>
              <p className="text-[11px] text-gray-400">{kpi.label}</p>
            </div>
            <p className="text-[22px] text-gray-900 tracking-tight" style={{ fontWeight: 700, fontFeatureSettings: "'tnum'" }}>{kpi.value} <span className="text-[11px] text-gray-400" style={{ fontWeight: 400 }}>tCO₂e</span></p>
          </motion.div>
        ))}
      </div>

      {/* Marketplace */}
      <div className="space-y-2">
        <h3 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>Marketplace</h3>
        {projects.map((p, i) => (
          <motion.div key={p.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex flex-col sm:flex-row sm:items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-[13px] text-gray-900" style={{ fontWeight: 600 }}>{p.name}</h4>
                  <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded-full" style={{ fontWeight: 500 }}>
                    <ShieldCheck size={9} /> {p.cert}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-400">
                  <span className="flex items-center gap-0.5"><MapPin size={10} /> {p.location}</span>
                  <span>· {p.type}</span>
                  <span className="text-emerald-600" style={{ fontWeight: 500 }}>{p.available.toLocaleString()} available</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[13px] text-gray-900" style={{ fontWeight: 700 }}>{p.price}<span className="text-[10px] text-gray-400" style={{ fontWeight: 400 }}>/t</span></span>
                <input type="number" value={purchaseQty[i] || ""} onChange={(e) => setPurchaseQty((prev) => ({ ...prev, [i]: e.target.value }))} placeholder="Qty"
                  className="w-16 px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] text-right focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                <button onClick={() => handlePurchase(p.name, i)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[11px] hover:bg-emerald-700" style={{ fontWeight: 500 }}>Buy</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Purchased */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="text-[13px] text-gray-900 mb-3" style={{ fontWeight: 600 }}>My Credits</h3>
        <div className="space-y-2">
          {purchased.map((p, i) => (
            <div key={`purch-${i}`} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-gray-100 last:border-0 gap-2">
              <div className="flex-1">
                <p className="text-[12px] text-gray-800" style={{ fontWeight: 500 }}>{p.project}</p>
                <p className="text-[10px] text-gray-400">{p.date} · {p.qty} tCO₂e · {p.certId}</p>
              </div>
              <div className="flex items-center gap-2">
                {/* Receipt status */}
                {uploadedFiles[i] ? (
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg" style={{ fontWeight: 500 }}>
                    <FileImage size={10} /> {uploadedFiles[i]}
                  </span>
                ) : p.hasReceipt ? (
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg" style={{ fontWeight: 500 }}>
                    <Check size={10} /> Receipt attached
                  </span>
                ) : (
                  <button
                    onClick={() => { setUploadTarget(i); setUploadModalOpen(true); }}
                    className="flex items-center gap-1 text-[10px] text-amber-600 bg-amber-50 px-2 py-1 rounded-lg hover:bg-amber-100 transition-colors"
                    style={{ fontWeight: 500 }}
                  >
                    <Upload size={10} /> Upload receipt
                  </button>
                )}
                <button onClick={() => toast.success(`Certificate ${p.certId} downloaded`)} className="text-emerald-600 hover:text-emerald-700 p-1"><Download size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Eligibility callout */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <p className="text-[13px] text-emerald-900" style={{ fontWeight: 600 }}>Want to earn credits?</p>
          <p className="text-[11px] text-emerald-700 mt-0.5">Complete 2 years of verified data to apply for carbon credit issuance.</p>
        </div>
        <button className="shrink-0 flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-[12px] hover:bg-emerald-700" style={{ fontWeight: 500 }}>
          Learn More <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
