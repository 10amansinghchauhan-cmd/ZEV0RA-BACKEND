import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search, User, Heart, ShoppingBag, Menu, X, Trash2, Minus, Plus,
  ArrowRight, Eye, Check, Sparkles, Camera, Play, AtSign, CreditCard,
} from "lucide-react";
import { PRODUCTS, inr, type Product } from "./data";
import { useStore } from "./store";

export const NAV = [
  { label: "HOME", to: "/" },
  { label: "SHOP", to: "/shop" },
  { label: "CUSTOMIZE", to: "/customize" },
  { label: "AI STUDIO", to: "/ai-studio" },
  { label: "COMMUNITY", to: "/community" },
  { label: "ABOUT", to: "/about" },
];

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <Link to="/" className={`font-display text-xl sm:text-2xl font-black tracking-[0.22em] ${light ? "text-bone" : "text-ink"}`}>
      ZEVORA<span className="text-silver">.</span>
    </Link>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { cart, wishlist, setCartOpen, setSearchOpen, user } = useStore();
  const count = cart.reduce((a, c) => a + c.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="bg-bone text-ink text-center text-[11px] sm:text-xs font-semibold tracking-[0.18em] py-2 px-4">
        FREE SHIPPING OVER ₹1,499 · NEW DROP: VOID COLLECTION LIVE · YOU IMAGINE. WE CREATE.
      </div>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 border-b ${scrolled ? "bg-ink/95 backdrop-blur border-white/10" : "bg-ink border-transparent"}`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(true)} className="lg:hidden p-2 -ml-2 text-bone" aria-label="Open menu">
              <Menu size={22} />
            </button>
            <Logo />
          </div>
          <nav className="hidden lg:flex items-center gap-8" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
            {NAV.map((n) => (
              <NavLink
                key={n.label}
                to={n.to}
                className={({ isActive }) =>
                  `text-[13px] font-semibold tracking-[0.18em] transition-colors ${isActive ? "text-white" : "text-silver hover:text-white"}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={() => setSearchOpen(true)} className="p-2 text-bone hover:text-silver" aria-label="Search"><Search size={20} /></button>
            <div className="relative">
              <button onClick={() => setAccountOpen(!accountOpen)} className="p-2 text-bone hover:text-silver" aria-label="Account"><User size={20} /></button>
              <AnimatePresence>
                {accountOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="absolute right-0 top-12 w-56 bg-white text-ink shadow-2xl z-50">
                    <div className="p-4 border-b border-black/10">
                      <p className="text-xs text-fog tracking-widest">WELCOME TO ZEVORA</p>
                      <p className="font-display font-bold">{user ? user.name : "Guest"}</p>
                    </div>
                    {[
                      { l: user ? "My Dashboard" : "Login", to: user ? "/account" : "/login" },
                      { l: "My Orders", to: "/account/orders" },
                      { l: "Wishlist", to: "/account/wishlist" },
                      { l: "Track Order", to: "/track" },
                      { l: "Admin Console", to: "/admin" },
                    ].map((x) => (
                      <Link key={x.l} to={x.to} onClick={() => setAccountOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-bone">{x.l}</Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Link to="/account/wishlist" className="relative p-2 text-bone hover:text-silver" aria-label="Wishlist">
              <Heart size={20} />
              {wishlist.length > 0 && <span className="absolute top-0.5 right-0.5 bg-bone text-ink text-[10px] font-bold w-4 h-4 rounded-full grid place-items-center">{wishlist.length}</span>}
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative p-2 text-bone hover:text-silver" aria-label="Bag">
              <ShoppingBag size={20} />
              {count > 0 && <span className="absolute top-0.5 right-0.5 bg-bone text-ink text-[10px] font-bold w-4 h-4 rounded-full grid place-items-center">{count}</span>}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mega && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="hidden lg:block overflow-hidden bg-charcoal border-t border-white/10">
              <div className="max-w-[1440px] mx-auto px-10 py-8 grid grid-cols-4 gap-8">
                <div>
                  <p className="text-xs tracking-[0.2em] text-fog mb-3">SHOP</p>
                  {["New Arrivals", "Bestsellers", "Oversized", "Hoodies", "Accessories"].map((x) => (
                    <Link key={x} to="/shop" className="block py-1 text-sm text-bone hover:text-silver">{x}</Link>
                  ))}
                </div>
                <div>
                  <p className="text-xs tracking-[0.2em] text-fog mb-3">CREATE</p>
                  {["Custom Studio", "AI Studio", "Templates", "Community"].map((x, i) => (
                    <Link key={x} to={i < 2 ? (i === 0 ? "/customize" : "/ai-studio") : "/community"} className="block py-1 text-sm text-bone hover:text-silver">{x}</Link>
                  ))}
                </div>
                <div className="col-span-2 bg-ink p-5 flex items-center justify-between">
                  <div>
                    <p className="font-display font-black text-lg">VOID COLLECTION</p>
                    <p className="text-sm text-silver">Limited drop — 12 pieces only.</p>
                  </div>
                  <Link to="/shop" className="bg-bone text-ink px-4 py-2 text-xs font-bold tracking-widest">SHOP NOW</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-[60]" onClick={() => setMenuOpen(false)} />
            <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.3 }} className="fixed left-0 top-0 h-full w-[85%] max-w-sm bg-ink z-[70] p-6 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <Logo />
                <button onClick={() => setMenuOpen(false)} className="p-2 text-bone" aria-label="Close menu"><X size={24} /></button>
              </div>
              <nav className="space-y-1">
                {NAV.map((n) => (
                  <Link key={n.label} to={n.to} onClick={() => setMenuOpen(false)} className="block font-display text-2xl font-black tracking-wide py-2.5 border-b border-white/10 text-bone hover:text-silver">
                    {n.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto space-y-3">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block text-center border border-white/30 py-3 text-sm tracking-widest font-semibold">LOGIN</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="block text-center bg-bone text-ink py-3 text-sm tracking-widest font-bold">CREATE ACCOUNT</Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function Footer() {
  const { toast } = useStore();
  return (
    <footer className="bg-charcoal border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-10">
        <div className="col-span-2">
          <Logo />
          <p className="mt-4 text-sm text-silver max-w-xs">Premium streetwear + AI-powered custom fashion. You imagine. We create.</p>
          <div className="flex gap-3 mt-5">
            {[Camera, Play, AtSign].map((Icon, i) => (
              <button key={i} onClick={() => toast("Opening social profile…")} className="w-10 h-10 border border-white/20 grid place-items-center text-bone hover:bg-bone hover:text-ink transition-colors" aria-label="Social link"><Icon size={18} /></button>
            ))}
          </div>
          <div className="flex gap-2 mt-6 flex-wrap">
            {["VISA", "MASTERCARD", "UPI", "PAYTM", "COD"].map((p) => (
              <span key={p} className="text-[10px] tracking-widest border border-white/20 px-2 py-1 text-silver flex items-center gap-1"><CreditCard size={11} />{p}</span>
            ))}
          </div>
        </div>
        {[
          { h: "SHOP", links: ["New Arrivals", "Bestsellers", "Oversized", "Hoodies", "Caps"] },
          { h: "CREATE", links: ["Custom Studio", "AI Studio", "Templates", "Community"] },
          { h: "HELP", links: ["FAQs", "Shipping Policy", "Returns & Refunds", "Track Order", "Contact"] },
          { h: "COMPANY", links: ["About ZEVORA", "Privacy Policy", "Terms & Conditions", "Careers"] },
        ].map((col) => (
          <div key={col.h}>
            <p className="text-xs tracking-[0.25em] text-fog mb-4">{col.h}</p>
            {col.links.map((l) => (
              <Link key={l} to={l === "Track Order" ? "/track" : l === "Custom Studio" ? "/customize" : l === "AI Studio" ? "/ai-studio" : l === "Community" ? "/community" : "/shop"} className="block text-sm text-silver hover:text-white py-1">{l}</Link>
            ))}
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-fog">
          <p>© 2026 ZEVORA. All rights reserved.</p>
          <p className="tracking-[0.3em]">YOU IMAGINE. WE CREATE.</p>
        </div>
      </div>
    </footer>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { toggleWish, wishlist, addToCart } = useStore();
  const navigate = useNavigate();
  const wished = wishlist.includes(p.id);
  return (
    <motion.article initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5 }} className="group bg-charcoal">
      <div className="relative overflow-hidden aspect-[3/4] cursor-pointer" onClick={() => navigate(`/product/${p.id}`)}>
        <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        {p.badge && (
          <span className={`absolute top-3 left-3 text-[10px] font-bold tracking-[0.15em] px-2.5 py-1 ${p.badge === "SALE" ? "bg-white text-ink" : "bg-ink text-bone border border-white/30"}`}>{p.badge}</span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); toggleWish(p.id); }}
          className={`absolute top-3 right-3 w-9 h-9 grid place-items-center transition-colors ${wished ? "bg-bone text-ink" : "bg-ink/60 text-bone backdrop-blur"}`}
          aria-label="Toggle wishlist"
        >
          <Heart size={16} fill={wished ? "currentColor" : "none"} />
        </button>
        <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <button onClick={(e) => { e.stopPropagation(); addToCart(p, "M", p.colors[0]); }} className="flex-1 bg-bone text-ink text-xs font-bold tracking-widest py-3 hover:bg-white">ADD TO BAG</button>
          <button onClick={(e) => { e.stopPropagation(); navigate(`/product/${p.id}`); }} className="w-11 bg-ink/80 backdrop-blur text-bone grid place-items-center" aria-label="Quick view"><Eye size={17} /></button>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-sm tracking-wide cursor-pointer hover:text-silver" onClick={() => navigate(`/product/${p.id}`)}>{p.name}</h3>
          <div className="text-right shrink-0">
            <p className="font-semibold text-sm">{inr(p.price)}</p>
            {p.oldPrice && <p className="text-xs text-fog line-through">{inr(p.oldPrice)}</p>}
          </div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex gap-1.5">
            {p.colors.map((c) => (
              <span key={c} className="w-3.5 h-3.5 rounded-full border border-white/30" style={{ background: c }} />
            ))}
          </div>
          <p className="text-xs text-fog">★ {p.rating} ({p.reviews})</p>
        </div>
      </div>
    </motion.article>
  );
}

export function SectionHead({ kicker, title, sub, dark = false }: { kicker: string; title: string; sub?: string; dark?: boolean }) {
  return (
    <div className="mb-10 sm:mb-14">
      <p className={`text-xs font-semibold tracking-[0.35em] mb-3 ${dark ? "text-fog" : "text-fog"}`}>{kicker}</p>
      <h2 className={`font-display font-black uppercase leading-[0.95] text-4xl sm:text-5xl lg:text-6xl ${dark ? "text-ink" : "text-bone"}`}>{title}</h2>
      {sub && <p className={`mt-4 max-w-xl text-sm sm:text-base ${dark ? "text-fog" : "text-silver"}`}>{sub}</p>}
    </div>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="fixed bottom-5 right-5 z-[100] space-y-2 w-[calc(100%-2.5rem)] max-w-xs">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} className="bg-bone text-ink px-4 py-3 flex items-center gap-3 shadow-2xl">
            <Check size={16} className="shrink-0" />
            <p className="text-sm font-medium flex-1">{t.msg}</p>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss"><X size={14} /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart } = useStore();
  const navigate = useNavigate();
  const subtotal = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-[80]" onClick={() => setCartOpen(false)} />
          <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.3 }} className="fixed right-0 top-0 h-full w-full max-w-md bg-ink z-[90] flex flex-col border-l border-white/10">
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <p className="font-display font-black tracking-widest">YOUR BAG ({cart.reduce((a, c) => a + c.qty, 0)})</p>
              <button onClick={() => setCartOpen(false)} className="p-2 text-bone" aria-label="Close bag"><X size={22} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 && (
                <div className="text-center py-16">
                  <ShoppingBag size={40} className="mx-auto text-fog mb-4" />
                  <p className="font-display font-bold">YOUR BAG IS EMPTY</p>
                  <p className="text-sm text-silver mt-1">Add something that feels like you.</p>
                  <button onClick={() => { setCartOpen(false); navigate("/shop"); }} className="mt-6 bg-bone text-ink px-6 py-3 text-xs font-bold tracking-widest">SHOP COLLECTION</button>
                </div>
              )}
              {cart.map((c) => (
                <div key={c.key} className="flex gap-4 bg-charcoal p-3">
                  <img src={c.product.image} alt={c.product.name} className="w-20 h-24 object-cover" />
                  <div className="flex-1">
                    <p className="font-display font-bold text-sm">{c.product.name}</p>
                    <p className="text-xs text-silver mt-0.5">Size {c.size} · <span className="inline-block w-3 h-3 rounded-full align-middle border border-white/30" style={{ background: c.color }} /> {c.custom && <span className="text-bone">· CUSTOM</span>}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-white/20">
                        <button onClick={() => updateQty(c.key, c.qty - 1)} className="p-1.5" aria-label="Decrease"><Minus size={14} /></button>
                        <span className="px-3 text-sm">{c.qty}</span>
                        <button onClick={() => updateQty(c.key, c.qty + 1)} className="p-1.5" aria-label="Increase"><Plus size={14} /></button>
                      </div>
                      <p className="font-semibold text-sm">{inr(c.product.price * c.qty)}</p>
                    </div>
                  </div>
                  <button onClick={() => removeFromCart(c.key)} className="self-start text-fog hover:text-white" aria-label="Remove"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            {cart.length > 0 && (
              <div className="p-5 border-t border-white/10 space-y-3">
                <div className="flex justify-between text-sm"><span className="text-silver">Subtotal</span><span className="font-bold">{inr(subtotal)}</span></div>
                <p className="text-xs text-fog">Shipping & taxes calculated at checkout.</p>
                <button onClick={() => { setCartOpen(false); navigate("/checkout"); }} className="w-full bg-bone text-ink py-4 text-sm font-bold tracking-widest flex items-center justify-center gap-2">CHECKOUT <ArrowRight size={16} /></button>
                <button onClick={() => { setCartOpen(false); navigate("/customize"); }} className="w-full border border-white/25 py-3 text-xs tracking-widest font-semibold">CREATE A CUSTOM PIECE</button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const results = PRODUCTS.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.category.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-ink/97 z-[85] backdrop-blur overflow-y-auto">
          <div className="max-w-3xl mx-auto px-5 pt-24 pb-16">
            <button onClick={() => setSearchOpen(false)} className="absolute top-6 right-6 p-2 text-bone" aria-label="Close search"><X size={28} /></button>
            <p className="text-xs tracking-[0.35em] text-fog mb-4">SEARCH ZEVORA</p>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try 'hoodie', 'oversized'…" className="w-full bg-transparent border-b-2 border-white/30 focus:border-bone outline-none font-display text-3xl sm:text-5xl font-black py-4 placeholder:text-fog/60" />
            <div className="mt-8 space-y-3">
              {(q ? results : PRODUCTS.slice(0, 3)).map((p) => (
                <button key={p.id} onClick={() => { setSearchOpen(false); navigate(`/product/${p.id}`); }} className="w-full flex items-center gap-4 bg-charcoal p-3 text-left hover:bg-coal">
                  <img src={p.image} alt={p.name} className="w-14 h-16 object-cover" />
                  <div className="flex-1"><p className="font-display font-bold text-sm">{p.name}</p><p className="text-xs text-silver">{p.category}</p></div>
                  <p className="font-semibold text-sm">{inr(p.price)}</p>
                </button>
              ))}
              {q && results.length === 0 && <p className="text-silver text-sm">No matches for "{q}". Try another term.</p>}
            </div>
            <div className="flex flex-wrap gap-2 mt-8">
              {["Hoodie", "Oversized", "Cap", "White Tee"].map((t) => (
                <button key={t} onClick={() => setQ(t)} className="border border-white/25 px-4 py-2 text-xs tracking-widest hover:bg-bone hover:text-ink">{t.toUpperCase()}</button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const { toast } = useStore();
  return (
    <section className="bg-bone text-ink">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 text-center">
        <p className="text-xs font-semibold tracking-[0.35em] text-fog mb-3">NEWSLETTER</p>
        <h2 className="font-display font-black uppercase text-4xl sm:text-6xl leading-[0.95]">JOIN THE<br />ZEVORA WORLD.</h2>
        <p className="mt-4 text-fog max-w-md mx-auto text-sm sm:text-base">Early access to drops, AI studio credits and member-only pricing.</p>
        <form onSubmit={(e) => { e.preventDefault(); if (!email.includes("@")) { toast("Please enter a valid email"); return; } toast("Welcome to the ZEVORA world"); setEmail(""); }} className="mt-8 flex max-w-md mx-auto border-2 border-ink">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="flex-1 bg-transparent px-4 py-3.5 text-sm outline-none min-w-0" />
          <button className="bg-ink text-bone px-5 sm:px-7 text-xs font-bold tracking-widest shrink-0">JOIN</button>
        </form>
      </div>
    </section>
  );
}

export function AIChip({ label }: { label: string }) {
  return <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.15em] border border-white/25 px-2.5 py-1"><Sparkles size={11} />{label}</span>;
}
