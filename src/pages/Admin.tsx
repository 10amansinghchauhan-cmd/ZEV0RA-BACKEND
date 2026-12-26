import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, BarChart3, Package, Layers, ShoppingBag, Users, PenTool, Sparkles,
  UserCog, Briefcase, Building2, Factory, Boxes, Truck, CreditCard, RotateCcw, Megaphone,
  Ticket, MessagesSquare, LifeBuoy, Wallet, FileBarChart, Globe, Settings, ShieldAlert,
  Plus, Search, Download, CheckCircle2, Clock, AlertTriangle, ArrowLeft,
} from "lucide-react";
import { STAFF, PRODUCTS, inr } from "../data";
import { useStore } from "../store";

const SUPER = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Layers },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "customers", label: "Customers", icon: Users },
  { id: "designs", label: "Designs", icon: PenTool },
  { id: "ai", label: "AI Studio Mgmt", icon: Sparkles },
  { id: "staff", label: "Staff Management", icon: UserCog },
  { id: "managers", label: "Manager Mgmt", icon: Briefcase },
  { id: "departments", label: "Departments", icon: Building2 },
  { id: "production", label: "Production", icon: Factory },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "refunds", label: "Refunds", icon: RotateCcw },
  { id: "marketing", label: "Marketing", icon: Megaphone },
  { id: "coupons", label: "Coupons", icon: Ticket },
  { id: "moderation", label: "Community Moderation", icon: MessagesSquare },
  { id: "support", label: "Support", icon: LifeBuoy },
  { id: "finance", label: "Finance", icon: Wallet },
  { id: "reports", label: "Reports", icon: FileBarChart },
  { id: "content", label: "Website Content", icon: Globe },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "logs", label: "Security Logs", icon: ShieldAlert },
];

const PANELS: Record<string, { title: string; desc: string; stats: [string, string][]; tasks: string[] }> = {
  manager: { title: "MANAGER PANEL", desc: "Design department oversight", stats: [["TEAM SIZE", "12"], ["TASKS TODAY", "8"], ["PENDING APPROVALS", "3"], ["ATTENDANCE", "94%"]], tasks: ["Approve 3 design submissions", "Assign 2 new production briefs", "Review Priya's artwork batch"] },
  design: { title: "DESIGN TEAM PANEL", desc: "Artwork review & print-ready files", stats: [["IN REVIEW", "14"], ["APPROVED TODAY", "22"], ["REJECTED", "2"], ["AVG TURNAROUND", "4h"]], tasks: ["Review 14 customer designs", "Export print-ready files for ZV-88412", "Approve/reject community submissions"] },
  production: { title: "PRODUCTION TEAM PANEL", desc: "Manufacturing & printing status", stats: [["ACTIVE JOBS", "31"], ["PRINTING", "12"], ["QUALITY CHECK", "6"], ["COMPLETED", "48"]], tasks: ["Start printing batch P-118", "Quality check 6 finished units", "Update status for order ZV-88412"] },
  warehouse: { title: "WAREHOUSE PANEL", desc: "Inventory, raw materials & packing", stats: [["SKUs IN STOCK", "1,240"], ["RAW MATERIAL", "86%"], ["LOW STOCK ALERTS", "4"], ["PACKED TODAY", "37"]], tasks: ["Restock 240 GSM cotton rolls", "Pack 12 ready-to-ship orders", "Resolve 4 low-stock alerts"] },
  shipping: { title: "SHIPPING PANEL", desc: "Dispatch queue & tracking", stats: [["DISPATCH QUEUE", "18"], ["SHIPPED TODAY", "42"], ["IN TRANSIT", "96"], ["DELIVERED", "1,204"]], tasks: ["Generate labels for 18 orders", "Assign tracking IDs", "Follow up on 3 delayed shipments"] },
  support: { title: "CUSTOMER SUPPORT PANEL", desc: "Tickets, complaints & refunds", stats: [["OPEN TICKETS", "9"], ["COMPLAINTS", "2"], ["REFUND REQUESTS", "1"], ["AVG RESPONSE", "2h"]], tasks: ["Reply to ticket T-2041 (sizing)", "Process refund request R-118", "Resolve complaint C-77"] },
  marketing: { title: "MARKETING PANEL", desc: "Campaigns, coupons & content", stats: [["ACTIVE CAMPAIGNS", "3"], ["COUPONS LIVE", "6"], ["BANNERS", "4"], ["CTR", "3.8%"]], tasks: ["Launch VOID drop banner", "Review ZEVORA10 performance", "Schedule Instagram content"] },
};

export default function Admin() {
  const { toast } = useStore();
  const [tab, setTab] = useState("overview");
  const [role, setRole] = useState<"super" | "manager" | "design" | "production" | "warehouse" | "shipping" | "support" | "marketing">("super");
  const [staff, setStaff] = useState(STAFF);
  const [showAdd, setShowAdd] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: "", dept: "Design", role: "Design Staff" });
  const [q, setQ] = useState("");
  const [perm, setPerm] = useState<Record<string, boolean>>({ view: true, edit: true, delete: false, approve: true, finance: false });

  const filteredStaff = staff.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.dept.toLowerCase().includes(q.toLowerCase()));

  const addStaff = () => {
    if (!newStaff.name.trim()) return toast("Enter staff name");
    setStaff([{ id: `ST-${String(staff.length + 1).padStart(3, "0")}`, name: newStaff.name, role: newStaff.role, dept: newStaff.dept, status: "Active", attendance: "100%", performance: 0, lastActive: "Just now" }, ...staff]);
    setShowAdd(false);
    setNewStaff({ name: "", dept: "Design", role: "Design Staff" });
    toast("Staff account created (demo)");
  };

  const toggleStatus = (id: string) => {
    setStaff(staff.map((s) => (s.id === id ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" } : s)));
    toast("Account status updated");
  };

  const panel = PANELS[role as keyof typeof PANELS];

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <Link to="/" className="text-xs text-silver flex items-center gap-1.5 hover:text-white"><ArrowLeft size={13} /> BACK TO STORE</Link>
            <h1 className="font-display font-black uppercase text-3xl sm:text-4xl mt-2">{role === "super" ? "SUPER ADMIN CONSOLE" : panel?.title}</h1>
            <p className="text-xs text-fog mt-1">Frontend demo · Permissions enforced by backend · No public admin registration</p>
          </div>
          <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="bg-charcoal border border-white/20 px-4 py-3 text-sm outline-none" aria-label="Switch role panel">
            <option value="super">Super Admin</option>
            <option value="manager">Manager Panel</option>
            <option value="design">Design Team</option>
            <option value="production">Production Team</option>
            <option value="warehouse">Warehouse</option>
            <option value="shipping">Shipping</option>
            <option value="support">Support</option>
            <option value="marketing">Marketing</option>
          </select>
        </div>

        {role !== "super" && panel ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {panel.stats.map(([l, v]) => (
                <div key={l} className="bg-charcoal p-5"><p className="text-[11px] tracking-widest text-fog">{l}</p><p className="font-display font-black text-3xl mt-2">{v}</p></div>
              ))}
            </div>
            <div className="bg-charcoal p-6">
              <p className="font-display font-bold mb-4">TODAY'S TASKS</p>
              {panel.tasks.map((t) => (
                <div key={t} className="flex items-center gap-3 py-3 border-t border-white/10">
                  <Clock size={16} className="text-silver shrink-0" />
                  <p className="text-sm flex-1">{t}</p>
                  <button onClick={() => toast("Marked complete")} className="flex items-center gap-1.5 text-xs font-bold tracking-widest border border-white/25 px-3 py-2"><CheckCircle2 size={13} /> DONE</button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[250px_1fr] gap-6">
            <aside className="bg-charcoal p-3 h-fit lg:sticky lg:top-6 max-h-[80vh] overflow-y-auto no-scrollbar">
              {SUPER.map((s) => (
                <button key={s.id} onClick={() => setTab(s.id)} className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm text-left ${tab === s.id ? "bg-bone text-ink font-semibold" : "text-silver hover:bg-ink hover:text-white"}`}>
                  <s.icon size={16} /> {s.label}
                </button>
              ))}
            </aside>
            <main className="min-w-0">
              {tab === "overview" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[["TOTAL REVENUE", "₹48.2L", "+18% MoM"], ["TOTAL ORDERS", "3,842", "+12% MoM"], ["PENDING ORDERS", "214", "31 in production"], ["COMPLETED", "3,628", "94.4% rate"]].map(([l, v, s]) => (
                      <div key={l} className="bg-charcoal p-5"><p className="text-[11px] tracking-widest text-fog">{l}</p><p className="font-display font-black text-2xl sm:text-3xl mt-2">{v}</p><p className="text-xs text-silver mt-1">{s}</p></div>
                    ))}
                  </div>
                  <div className="grid lg:grid-cols-2 gap-4">
                    <div className="bg-charcoal p-5">
                      <p className="font-display font-bold mb-4">SALES · LAST 7 DAYS</p>
                      <div className="flex items-end gap-2 h-36">
                        {[42, 58, 51, 70, 64, 88, 96].map((h, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <div className="w-full bg-bone" style={{ height: `${h}%` }} />
                            <span className="text-[10px] text-fog">{["M", "T", "W", "T", "F", "S", "S"][i]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-charcoal p-5">
                      <p className="font-display font-bold mb-4">DEPARTMENT PERFORMANCE</p>
                      {[["Design", 92], ["Production", 85], ["Warehouse", 90], ["Shipping", 78], ["Support", 94]].map(([d, v]) => (
                        <div key={d as string} className="mb-3">
                          <div className="flex justify-between text-xs mb-1"><span>{d}</span><span className="text-silver">{v}%</span></div>
                          <div className="h-2 bg-ink"><div className="h-full bg-bone" style={{ width: `${v}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid lg:grid-cols-2 gap-4">
                    <div className="bg-charcoal p-5">
                      <p className="font-display font-bold mb-3 flex items-center gap-2"><AlertTriangle size={16} /> LOW-STOCK ALERTS</p>
                      {[["240 GSM Cotton Roll", "12 left"], ["Black DTG Ink", "8 left"], ["Snapback Caps", "15 left"]].map(([n, s]) => (
                        <div key={n} className="flex justify-between py-2.5 border-t border-white/10 text-sm"><span>{n}</span><span className="text-red-300">{s}</span></div>
                      ))}
                    </div>
                    <div className="bg-charcoal p-5">
                      <p className="font-display font-bold mb-3">RECENT ACTIVITY</p>
                      {[["Order ZV-88412 moved to Production", "2m ago"], ["Priya approved 6 designs", "18m ago"], ["New customer registered", "32m ago"], ["Coupon ZEVORA10 hit 500 uses", "1h ago"]].map(([t, w]) => (
                        <div key={t} className="flex justify-between py-2.5 border-t border-white/10 text-sm"><span className="text-silver">{t}</span><span className="text-fog text-xs shrink-0 ml-3">{w}</span></div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-charcoal p-5">
                    <p className="font-display font-bold mb-3">PRODUCT PERFORMANCE</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm min-w-[480px]">
                        <thead><tr className="text-left text-xs text-fog border-b border-white/10"><th className="py-2">PRODUCT</th><th>UNITS</th><th>REVENUE</th><th>STOCK</th></tr></thead>
                        <tbody>
                          {PRODUCTS.slice(0, 5).map((p) => (
                            <tr key={p.id} className="border-b border-white/5"><td className="py-2.5 font-medium">{p.name}</td><td>{p.popularity * 12}</td><td>{inr(p.price * p.popularity * 12)}</td><td>{p.stock}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {tab === "staff" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-3 items-center">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
                      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search staff…" className="w-full bg-charcoal border border-white/15 pl-10 pr-4 py-3 text-sm outline-none placeholder:text-fog" />
                    </div>
                    <button onClick={() => setShowAdd(!showAdd)} className="bg-bone text-ink px-5 py-3 text-xs font-bold tracking-widest flex items-center gap-2"><Plus size={15} /> CREATE STAFF</button>
                  </div>
                  {showAdd && (
                    <div className="bg-charcoal p-5 grid sm:grid-cols-4 gap-3">
                      <input value={newStaff.name} onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })} placeholder="Full name" className="bg-ink border border-white/20 px-3 py-3 text-sm outline-none" />
                      <select value={newStaff.dept} onChange={(e) => setNewStaff({ ...newStaff, dept: e.target.value })} className="bg-ink border border-white/20 px-3 py-3 text-sm outline-none">
                        {["Design", "Production", "Warehouse", "Shipping", "Support", "Marketing"].map((d) => <option key={d}>{d}</option>)}
                      </select>
                      <select value={newStaff.role} onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })} className="bg-ink border border-white/20 px-3 py-3 text-sm outline-none">
                        {["Manager", "Design Staff", "Production Staff", "Warehouse Staff", "Shipping Staff", "Support Staff", "Marketing Staff"].map((r) => <option key={r}>{r}</option>)}
                      </select>
                      <button onClick={addStaff} className="bg-bone text-ink text-xs font-bold tracking-widest">CREATE ACCOUNT</button>
                    </div>
                  )}
                  <div className="bg-charcoal overflow-x-auto">
                    <table className="w-full text-sm min-w-[720px]">
                      <thead><tr className="text-left text-xs text-fog border-b border-white/10"><th className="p-4">STAFF</th><th>ROLE / DEPT</th><th>ATTENDANCE</th><th>PERFORMANCE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                      <tbody>
                        {filteredStaff.map((s) => (
                          <tr key={s.id} className="border-b border-white/5">
                            <td className="p-4"><p className="font-semibold">{s.name}</p><p className="text-xs text-fog">{s.id} · {s.lastActive}</p></td>
                            <td><p>{s.role}</p><p className="text-xs text-fog">{s.dept}</p></td>
                            <td>{s.attendance}</td>
                            <td><div className="w-24 h-2 bg-ink"><div className="h-full bg-bone" style={{ width: `${s.performance}%` }} /></div></td>
                            <td><span className={`text-xs px-2 py-1 font-bold ${s.status === "Active" ? "bg-bone text-ink" : "border border-white/25 text-silver"}`}>{s.status.toUpperCase()}</span></td>
                            <td>
                              <div className="flex gap-2">
                                <button onClick={() => toggleStatus(s.id)} className="text-xs border border-white/25 px-3 py-1.5">{s.status === "Active" ? "DEACTIVATE" : "ACTIVATE"}</button>
                                <button onClick={() => toast("Credentials reset link sent")} className="text-xs border border-white/25 px-3 py-1.5">RESET</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="bg-charcoal p-5">
                    <p className="font-display font-bold mb-1">PERMISSION MATRIX</p>
                    <p className="text-xs text-fog mb-4">Staff cannot grant themselves additional permissions.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {[["view", "View Data"], ["edit", "Edit Data"], ["delete", "Delete"], ["approve", "Approve"], ["finance", "Finance Access"]].map(([k, l]) => (
                        <button key={k} onClick={() => setPerm({ ...perm, [k]: !perm[k] })} className={`border p-4 text-left ${perm[k] ? "border-bone bg-ink" : "border-white/20"}`}>
                          <p className="text-xs font-bold tracking-widest">{l.toUpperCase()}</p>
                          <p className="text-xs text-silver mt-1">{perm[k] ? "GRANTED" : "DENIED"}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === "products" && (
                <div className="bg-charcoal overflow-x-auto">
                  <table className="w-full text-sm min-w-[640px]">
                    <thead><tr className="text-left text-xs text-fog border-b border-white/10"><th className="p-4">PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>ACTION</th></tr></thead>
                    <tbody>
                      {PRODUCTS.map((p) => (
                        <tr key={p.id} className="border-b border-white/5">
                          <td className="p-4 flex items-center gap-3"><img src={p.image} alt="" className="w-10 h-12 object-cover" /><span className="font-medium">{p.name}</span></td>
                          <td>{p.category}</td><td>{inr(p.price)}</td><td>{p.stock}</td>
                          <td><button onClick={() => toast("Product editor opening…")} className="text-xs border border-white/25 px-3 py-1.5">EDIT</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === "orders" && (
                <div className="space-y-3">
                  {["ZV-88412 · VOID OVERSIZED TEE × 2 · ₹2,598 · Production Started", "ZV-88411 · MONO HOODIE 01 · ₹2,499 · Design Verification", "ZV-88410 · Custom Design Tee · ₹1,599 · Quality Check", "ZV-88409 · ZEVORA SNAPBACK · ₹799 · Packed"].map((o) => (
                    <div key={o} className="bg-charcoal p-4 flex flex-wrap items-center gap-3">
                      <p className="text-sm flex-1 min-w-[220px]">{o}</p>
                      <button onClick={() => toast("Order details opening…")} className="text-xs bg-bone text-ink px-4 py-2 font-bold tracking-widest">VIEW</button>
                    </div>
                  ))}
                </div>
              )}

              {tab === "inventory" && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-3 gap-4">
                    {[["RAW MATERIALS", "86% stock", "Cotton rolls, inks, packaging"], ["PRODUCT STOCK", "1,240 units", "12 SKUs below threshold"], ["PACKAGING", "72% stock", "Boxes, mailers, tags"]].map(([t, v, d]) => (
                      <div key={t} className="bg-charcoal p-5"><p className="text-[11px] tracking-widest text-fog">{t}</p><p className="font-display font-black text-2xl mt-2">{v}</p><p className="text-xs text-silver mt-1">{d}</p></div>
                    ))}
                  </div>
                  <div className="bg-charcoal p-5">
                    <p className="font-display font-bold mb-3">STOCK MOVEMENT</p>
                    {[["240 GSM Cotton Roll", "+120 received", "Today"], ["Black DTG Ink", "−8 issued", "Yesterday"], ["Snapback Caps", "−40 packed", "Yesterday"]].map(([n, m, w]) => (
                      <div key={n} className="flex justify-between py-2.5 border-t border-white/10 text-sm"><span>{n}</span><span className="text-silver">{m} · {w}</span></div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "finance" && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-3 gap-4">
                    {[["REVENUE (MAR)", "₹48.2L", "Gross sales"], ["PROFIT ESTIMATE", "₹19.6L", "After COGS & shipping"], ["EXPENSES", "₹11.4L", "Production, ads, ops"]].map(([t, v, d]) => (
                      <div key={t} className="bg-charcoal p-5"><p className="text-[11px] tracking-widest text-fog">{t}</p><p className="font-display font-black text-2xl mt-2">{v}</p><p className="text-xs text-silver mt-1">{d}</p></div>
                    ))}
                  </div>
                  <div className="bg-charcoal p-5">
                    <p className="font-display font-bold mb-3">COST BREAKDOWN</p>
                    {[["Production costs", "₹14.2L"], ["Packaging costs", "₹1.8L"], ["Shipping costs", "₹3.1L"], ["Refunds", "₹0.9L"]].map(([n, v]) => (
                      <div key={n} className="flex justify-between py-2.5 border-t border-white/10 text-sm"><span className="text-silver">{n}</span><span>{v}</span></div>
                    ))}
                    <button onClick={() => toast("Report download started (demo)")} className="mt-5 flex items-center gap-2 bg-bone text-ink px-5 py-3 text-xs font-bold tracking-widest"><Download size={14} /> DOWNLOAD REPORT</button>
                  </div>
                </div>
              )}

              {["analytics", "categories", "customers", "designs", "ai", "managers", "departments", "production", "shipping", "payments", "refunds", "marketing", "coupons", "moderation", "support", "reports", "content", "settings", "logs"].includes(tab) && (
                <div className="bg-charcoal p-8 text-center">
                  <p className="font-display font-black text-2xl uppercase">{SUPER.find((s) => s.id === tab)?.label}</p>
                  <p className="text-sm text-silver mt-2 max-w-md mx-auto">This module is wired to mock data for the frontend demo. Connect the Node.js + MongoDB API to go live.</p>
                  <button onClick={() => toast("Module opened (demo)")} className="mt-6 bg-bone text-ink px-6 py-3 text-xs font-bold tracking-widest">OPEN MODULE</button>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
