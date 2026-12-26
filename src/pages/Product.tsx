import { useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Minus, Plus, X, ChevronLeft, ChevronRight, Truck, RotateCcw, ShieldCheck, PenTool, Star } from "lucide-react";
import { PRODUCTS, inr } from "../data";
import { ProductCard, SectionHead } from "../components";
import { useStore } from "../store";

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const p = PRODUCTS.find((x) => x.id === id) || PRODUCTS[0];
  const [imgIdx, setImgIdx] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState(p.colors[0]);
  const [qty, setQty] = useState(1);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [err, setErr] = useState("");
  const { addToCart, toggleWish, wishlist, toast, setCartOpen } = useStore();
  const wished = wishlist.includes(p.id);
  const related = useMemo(() => PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4), [p]);

  const add = (buyNow = false) => {
    if (!size) { setErr("Please select a size first."); return; }
    addToCart(p, size, color, qty);
    if (buyNow) navigate("/checkout");
    else setCartOpen(true);
  };

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <nav className="text-xs text-fog tracking-widest mb-6 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-white">HOME</Link> / <Link to="/shop" className="hover:text-white">SHOP</Link> / <span className="text-bone">{p.name}</span>
        </nav>
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-14">
          {/* Gallery */}
          <div>
            <div className="relative bg-charcoal aspect-[3/4] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img key={imgIdx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} src={p.gallery[imgIdx]} alt={p.name} className="w-full h-full object-cover" />
              </AnimatePresence>
              {p.badge && <span className="absolute top-4 left-4 bg-bone text-ink text-[10px] font-bold tracking-widest px-3 py-1.5">{p.badge}</span>}
              <button onClick={() => setImgIdx((imgIdx - 1 + p.gallery.length) % p.gallery.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-ink/70 backdrop-blur grid place-items-center" aria-label="Previous image"><ChevronLeft size={18} /></button>
              <button onClick={() => setImgIdx((imgIdx + 1) % p.gallery.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-ink/70 backdrop-blur grid place-items-center" aria-label="Next image"><ChevronRight size={18} /></button>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {p.gallery.map((g, i) => (
                <button key={i} onClick={() => setImgIdx(i)} className={`aspect-square overflow-hidden border-2 ${i === imgIdx ? "border-bone" : "border-transparent opacity-60"}`} aria-label={`View image ${i + 1}`}>
                  <img src={g} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div>
            <p className="text-xs tracking-[0.3em] text-fog">{p.category.toUpperCase()} · {p.type.toUpperCase()}</p>
            <h1 className="font-display font-black uppercase text-3xl sm:text-5xl leading-[0.95] mt-3">{p.name}</h1>
            <div className="flex items-center gap-2 mt-3 text-sm">
              <span className="flex text-bone">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill={i < Math.round(p.rating) ? "currentColor" : "none"} />)}</span>
              <span className="text-silver">{p.rating} · {p.reviews} reviews</span>
            </div>
            <div className="flex items-baseline gap-3 mt-4">
              <p className="font-display font-black text-3xl">{inr(p.price)}</p>
              {p.oldPrice && <><p className="text-fog line-through">{inr(p.oldPrice)}</p><span className="bg-bone text-ink text-xs font-bold px-2 py-1">SAVE {Math.round((1 - p.price / p.oldPrice) * 100)}%</span></>}
            </div>
            <p className="text-silver text-sm leading-relaxed mt-5">{p.desc}</p>

            <div className="mt-7">
              <p className="text-xs font-bold tracking-[0.2em] mb-3">COLOUR</p>
              <div className="flex gap-3">
                {p.colors.map((c) => (
                  <button key={c} onClick={() => setColor(c)} className={`w-10 h-10 rounded-full border-2 ${color === c ? "border-bone scale-110" : "border-white/30"}`} style={{ background: c }} aria-label={`Colour ${c}`} />
                ))}
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold tracking-[0.2em]">SIZE</p>
                <button onClick={() => setSizeGuide(true)} className="text-xs text-silver underline underline-offset-4 hover:text-white">Size guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button key={s} onClick={() => { setSize(s); setErr(""); }} className={`w-12 h-12 text-sm font-semibold border transition-colors ${size === s ? "bg-bone text-ink border-bone" : "border-white/25 text-silver hover:border-bone"}`}>{s}</button>
                ))}
              </div>
              {err && <p className="text-red-400 text-xs mt-2">{err}</p>}
              <p className="text-xs text-fog mt-2">{p.stock < 20 ? `Only ${p.stock} left in stock` : "In stock · ships in 24h"}</p>
            </div>

            <div className="mt-7 flex items-center gap-3">
              <p className="text-xs font-bold tracking-[0.2em]">QTY</p>
              <div className="flex items-center border border-white/25">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3" aria-label="Decrease quantity"><Minus size={15} /></button>
                <span className="px-4 font-semibold">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="p-3" aria-label="Increase quantity"><Plus size={15} /></button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <button onClick={() => add(false)} className="bg-bone text-ink py-4 text-sm font-bold tracking-widest hover:bg-white">ADD TO BAG</button>
              <button onClick={() => add(true)} className="border border-bone py-4 text-sm font-bold tracking-widest hover:bg-bone hover:text-ink transition-colors">BUY NOW</button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button onClick={() => toggleWish(p.id)} className="flex items-center justify-center gap-2 border border-white/25 py-3.5 text-xs font-bold tracking-widest hover:border-bone">
                <Heart size={15} fill={wished ? "currentColor" : "none"} /> {wished ? "WISHLISTED" : "WISHLIST"}
              </button>
              <button onClick={() => { toast("Opening custom studio…"); navigate("/customize"); }} className="flex items-center justify-center gap-2 border border-white/25 py-3.5 text-xs font-bold tracking-widest hover:border-bone">
                <PenTool size={15} /> CUSTOMIZE THIS
              </button>
            </div>

            <div className="mt-8 border-t border-white/10 divide-y divide-white/10 text-sm">
              {[["FABRIC", p.fabric], ["WEIGHT", p.gsm], ["SHIPPING", "Free over ₹1,499 · 3–5 days"], ["RETURNS", "7-day easy returns"]].map(([k, v]) => (
                <div key={k} className="flex justify-between py-3"><span className="text-fog text-xs tracking-widest">{k}</span><span>{v}</span></div>
              ))}
            </div>
            <div className="mt-6 flex gap-5 text-xs text-silver">
              <span className="flex items-center gap-1.5"><Truck size={14} /> Fast dispatch</span>
              <span className="flex items-center gap-1.5"><RotateCcw size={14} /> Easy returns</span>
              <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> Quality checked</span>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-24">
            <SectionHead kicker="COMPLETE THE LOOK" title="RELATED PRODUCTS" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {related.map((r) => <ProductCard key={r.id} p={r} />)}
            </div>
          </div>
        )}
      </div>

      {/* Sticky mobile CTA */}
      <div className="fixed bottom-14 inset-x-0 z-40 lg:hidden bg-ink/95 backdrop-blur border-t border-white/10 p-3 flex gap-2">
        <button onClick={() => add(false)} className="flex-1 bg-bone text-ink py-3.5 text-sm font-bold tracking-widest">ADD TO BAG · {inr(p.price * qty)}</button>
        <button onClick={() => toggleWish(p.id)} className="w-12 border border-white/25 grid place-items-center" aria-label="Wishlist"><Heart size={18} fill={wished ? "currentColor" : "none"} /></button>
      </div>

      <AnimatePresence>
        {sizeGuide && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[75] bg-black/80 grid place-items-center p-4" onClick={() => setSizeGuide(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white text-ink max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <p className="font-display font-black">SIZE GUIDE (INCHES)</p>
                <button onClick={() => setSizeGuide(false)} aria-label="Close size guide"><X size={20} /></button>
              </div>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-black/15 text-left"><th className="py-2">SIZE</th><th>CHEST</th><th>LENGTH</th><th>SHOULDER</th></tr></thead>
                <tbody>
                  {[["S", "38", "26", "17"], ["M", "40", "27", "18"], ["L", "42", "28", "19"], ["XL", "44", "29", "20"], ["XXL", "46", "30", "21"]].map((r) => (
                    <tr key={r[0]} className="border-b border-black/10">{r.map((c, i) => <td key={i} className="py-2.5">{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-fog mt-4">Oversized fits run large. Size down for a regular fit.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
