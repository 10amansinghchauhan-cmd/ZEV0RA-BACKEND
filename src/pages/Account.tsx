import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LayoutDashboard, Package, PenTool, Heart, MapPin, Gift, Ticket, LifeBuoy, Settings, ShieldCheck, LogOut, Menu, X } from "lucide-react";
import { ORDERS, PRODUCTS, inr } from "../data";
import { useStore } from "../store";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "designs", label: "My Designs", icon: PenTool },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "addresses", label: "My Addresses", icon: MapPin },
  { id: "rewards", label: "My Rewards", icon: Gift },
  { id: "coupons", label: "Coupons", icon: Ticket },
  { id: "support", label: "Support Tickets", icon: LifeBuoy },
  { id: "settings", label: "Profile Settings", icon: Settings },
  { id: "security", label: "Security", icon: ShieldCheck },
];

export default function Account() {
  const { tab = "overview" } = useParams();
  const navigate = useNavigate();
  const { user, setUser, wishlist, toast } = useStore();
  const [open, setOpen] = useState(false);
  const [addr, setAddr] = useState({ name: user?.name || "", line: "221, MG Road, Bengaluru 560001", phone: "9876543210" });
  const [ticket, setTicket] = useState("");

  const Side = (
    <nav className="space-y-1">
      {TABS.map((t) => (
        <Link key={t.id} to={`/account/${t.id}`} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-4 py-3 text-sm font-medium ${tab === t.id ? "bg-bone text-ink" : "text-silver hover:bg-charcoal hover:text-white"}`}>
          <t.icon size={17} /> {t.label}
        </Link>
      ))}
      <button onClick={() => { setUser(null); toast("Logged out"); navigate("/"); }} className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-silver hover:bg-charcoal hover:text-white w-full text-left">
        <LogOut size={17} /> Logout
      </button>
    </nav>
  );

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs tracking-[0.35em] text-fog">MY ACCOUNT</p>
            <h1 className="font-display font-black uppercase text-3xl sm:text-4xl mt-1">HELLO, {user?.name?.toUpperCase() || "CREATOR"}.</h1>
          </div>
          <button onClick={() => setOpen(!open)} className="lg:hidden w-11 h-11 border border-white/25 grid place-items-center" aria-label="Toggle menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        <div className="grid lg:grid-cols-[260px_1fr] gap-6">
          <aside className={`${open ? "block" : "hidden"} lg:block bg-charcoal p-3 h-fit lg:sticky lg:top-24`}>{Side}</aside>
          <main className="min-w-0">
            {tab === "overview" && (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-3 gap-4">
                  {[["REWARD POINTS", "1,240", "₹124 value"], ["SAVED DESIGNS", "6", "2 in production"], ["AI CREDITS", "25", "Top up in AI Studio"]].map(([l, v, s]) => (
                    <div key={l} className="bg-charcoal p-5"><p className="text-[11px] tracking-widest text-fog">{l}</p><p className="font-display font-black text-3xl mt-2">{v}</p><p className="text-xs text-silver mt-1">{s}</p></div>
                  ))}
                </div>
                <div className="bg-charcoal p-5">
                  <div className="flex items-center justify-between mb-4"><p className="font-display font-bold">RECENT ORDERS</p><Link to="/account/orders" className="text-xs text-silver underline underline-offset-4">View all</Link></div>
                  {ORDERS.slice(0, 2).map((o) => (
                    <div key={o.id} className="flex items-center gap-4 py-3 border-t border-white/10">
                      <img src={o.image} alt="" className="w-12 h-14 object-cover" />
                      <div className="flex-1 min-w-0"><p className="font-semibold text-sm">{o.id}</p><p className="text-xs text-silver truncate">{o.items}</p></div>
                      <span className="text-xs bg-bone text-ink px-2 py-1 font-bold hidden sm:block">{o.status.toUpperCase()}</span>
                      <Link to="/track" className="text-xs underline underline-offset-4 text-silver">Track</Link>
                    </div>
                  ))}
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <Link to="/customize" className="bg-bone text-ink text-center py-4 text-xs font-bold tracking-widest">NEW DESIGN</Link>
                  <Link to="/shop" className="border border-white/25 text-center py-4 text-xs font-bold tracking-widest">SHOP</Link>
                  <Link to="/track" className="border border-white/25 text-center py-4 text-xs font-bold tracking-widest">TRACK ORDER</Link>
                </div>
              </div>
            )}
            {tab === "orders" && (
              <div className="space-y-3">
                {ORDERS.map((o) => (
                  <div key={o.id} className="bg-charcoal p-4 flex flex-wrap items-center gap-4">
                    <img src={o.image} alt="" className="w-16 h-20 object-cover" />
                    <div className="flex-1 min-w-[160px]">
                      <p className="font-display font-bold">{o.id}</p>
                      <p className="text-xs text-silver">{o.date} · {o.items}</p>
                      <p className="text-xs text-fog mt-1">Tracking: {o.tracking}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{inr(o.total)}</p>
                      <p className="text-xs text-silver">{o.status}</p>
                    </div>
                    <Link to="/track" className="bg-bone text-ink px-4 py-2.5 text-xs font-bold tracking-widest">TRACK</Link>
                  </div>
                ))}
              </div>
            )}
            {tab === "designs" && (
              <div className="grid sm:grid-cols-2 gap-4">
                {["VOID TYPEFACE · FRONT", "CHROME BLOOM · BACK", "MONO LINE · FRONT", "NIGHT DRIVE · SLEEVE"].map((d, i) => (
                  <div key={d} className="bg-charcoal p-5">
                    <p className="font-display font-bold text-sm">{d}</p>
                    <p className="text-xs text-silver mt-1">Saved {["2 days ago", "1 week ago", "2 weeks ago", "1 month ago"][i]} · Oversized Tee</p>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => navigate("/customize")} className="bg-bone text-ink px-4 py-2 text-xs font-bold tracking-widest">EDIT</button>
                      <button onClick={() => toast("Design ordered — added to bag")} className="border border-white/25 px-4 py-2 text-xs font-bold tracking-widest">ORDER</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {tab === "wishlist" && (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {PRODUCTS.filter((p) => wishlist.includes(p.id)).map((p) => (
                  <div key={p.id} className="bg-charcoal">
                    <img src={p.image} alt={p.name} className="w-full aspect-[3/4] object-cover" />
                    <div className="p-4 flex items-center justify-between"><p className="font-display font-bold text-sm">{p.name}</p><p className="text-sm font-semibold">{inr(p.price)}</p></div>
                  </div>
                ))}
                {wishlist.length === 0 && <p className="text-silver text-sm col-span-full">Your wishlist is empty. Tap the heart on any product to save it.</p>}
              </div>
            )}
            {tab === "addresses" && (
              <div className="bg-charcoal p-5 max-w-lg space-y-4">
                <div><label className="text-[11px] font-bold tracking-widest text-silver block mb-2">FULL NAME</label><input value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none" /></div>
                <div><label className="text-[11px] font-bold tracking-widest text-silver block mb-2">ADDRESS</label><input value={addr.line} onChange={(e) => setAddr({ ...addr, line: e.target.value })} className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none" /></div>
                <div><label className="text-[11px] font-bold tracking-widest text-silver block mb-2">PHONE</label><input value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none" /></div>
                <button onClick={() => toast("Address saved")} className="bg-bone text-ink px-6 py-3 text-xs font-bold tracking-widest">SAVE ADDRESS</button>
              </div>
            )}
            {tab === "rewards" && (
              <div className="bg-charcoal p-6 max-w-lg">
                <p className="text-[11px] tracking-widest text-fog">TOTAL POINTS</p>
                <p className="font-display font-black text-5xl mt-2">1,240</p>
                <p className="text-sm text-silver mt-1">Worth ₹124 off your next order.</p>
                <div className="mt-6 space-y-2 text-sm">
                  {[["Order ZV-87930", "+250 pts"], ["Order ZV-87102", "+160 pts"], ["Referral bonus", "+100 pts"]].map(([l, v]) => (
                    <div key={l} className="flex justify-between border-t border-white/10 py-2.5"><span className="text-silver">{l}</span><span className="font-semibold">{v}</span></div>
                  ))}
                </div>
              </div>
            )}
            {tab === "coupons" && (
              <div className="grid sm:grid-cols-2 gap-4">
                {[["ZEVORA10", "10% off your order"], ["FIRSTCUSTOM", "Free custom print"], ["FREESHIP", "Free shipping over ₹999"]].map(([c, d]) => (
                  <div key={c} className="bg-charcoal p-5 border border-dashed border-white/25">
                    <p className="font-display font-black text-xl">{c}</p><p className="text-sm text-silver mt-1">{d}</p>
                    <button onClick={() => toast(`Coupon ${c} copied`)} className="mt-4 bg-bone text-ink px-4 py-2 text-xs font-bold tracking-widest">COPY CODE</button>
                  </div>
                ))}
              </div>
            )}
            {tab === "support" && (
              <div className="bg-charcoal p-5 max-w-lg space-y-4">
                <textarea value={ticket} onChange={(e) => setTicket(e.target.value)} rows={4} placeholder="Describe your issue…" className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none resize-none" />
                <button onClick={() => { if (!ticket.trim()) return toast("Describe your issue first"); setTicket(""); toast("Ticket created — we'll reply within 24h"); }} className="bg-bone text-ink px-6 py-3 text-xs font-bold tracking-widest">CREATE TICKET</button>
                <div className="border-t border-white/10 pt-4 text-sm space-y-2">
                  <div className="flex justify-between"><span className="text-silver">Ticket #T-2041 · Sizing help</span><span className="text-xs bg-bone text-ink px-2 py-0.5 font-bold">OPEN</span></div>
                  <div className="flex justify-between"><span className="text-silver">Ticket #T-1987 · Order delay</span><span className="text-xs border border-white/25 px-2 py-0.5">RESOLVED</span></div>
                </div>
              </div>
            )}
            {tab === "settings" && (
              <div className="bg-charcoal p-5 max-w-lg space-y-4">
                <div><label className="text-[11px] font-bold tracking-widest text-silver block mb-2">NAME</label><input defaultValue={user?.name || "ZEVORA Member"} className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none" /></div>
                <div><label className="text-[11px] font-bold tracking-widest text-silver block mb-2">EMAIL</label><input defaultValue={user?.email || "member@zevora.in"} className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none" /></div>
                <button onClick={() => toast("Profile updated")} className="bg-bone text-ink px-6 py-3 text-xs font-bold tracking-widest">SAVE CHANGES</button>
              </div>
            )}
            {tab === "security" && (
              <div className="bg-charcoal p-5 max-w-lg space-y-4">
                <div><label className="text-[11px] font-bold tracking-widest text-silver block mb-2">NEW PASSWORD</label><input type="password" placeholder="••••••••" className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none" /></div>
                <div><label className="text-[11px] font-bold tracking-widest text-silver block mb-2">CONFIRM</label><input type="password" placeholder="••••••••" className="w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none" /></div>
                <button onClick={() => toast("Password updated")} className="bg-bone text-ink px-6 py-3 text-xs font-bold tracking-widest">UPDATE PASSWORD</button>
                <p className="text-xs text-fog">Two-factor authentication is managed by backend security policy.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
