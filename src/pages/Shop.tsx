import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, LayoutGrid, List, X, Heart } from "lucide-react";
import { PRODUCTS, CATEGORIES, inr } from "../data";
import { ProductCard, SectionHead } from "../components";
import { useStore } from "../store";

const SORTS = [
  { v: "new", l: "Newest" },
  { v: "pop", l: "Most Popular" },
  { v: "low", l: "Price: Low to High" },
  { v: "high", l: "Price: High to Low" },
];

export default function Shop() {
  const [params] = useSearchParams();
  const [cat, setCat] = useState(params.get("cat") || "All");
  const [type, setType] = useState("All");
  const [sort, setSort] = useState("new");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { toggleWish, wishlist, addToCart } = useStore();

  const types = ["All", ...Array.from(new Set(PRODUCTS.map((p) => p.type)))];
  const allColors = ["#090909", "#F5F4F0", "#777777", "#B8B8B8"];

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) =>
      (cat === "All" || p.category === cat) &&
      (type === "All" || p.type === type) &&
      p.price <= maxPrice &&
      (!size || p.sizes.includes(size)) &&
      (!color || p.colors.includes(color)) &&
      (p.name.toLowerCase().includes(q.toLowerCase()) || p.category.toLowerCase().includes(q.toLowerCase()))
    );
    if (sort === "new") list = [...list].sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "pop") list = [...list].sort((a, b) => b.popularity - a.popularity);
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [cat, type, sort, maxPrice, size, color, q]);

  const FilterBody = (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] mb-3">CATEGORY</p>
        <div className="flex flex-wrap gap-2">
          {["All", ...CATEGORIES.map((c) => c.name)].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-3.5 py-2 text-xs font-semibold tracking-wide border transition-colors ${cat === c ? "bg-bone text-ink border-bone" : "border-white/25 text-silver hover:border-bone"}`}>{c.toUpperCase()}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-bold tracking-[0.2em] mb-3">PRODUCT TYPE</p>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button key={t} onClick={() => setType(t)} className={`px-3.5 py-2 text-xs font-semibold tracking-wide border transition-colors ${type === t ? "bg-bone text-ink border-bone" : "border-white/25 text-silver hover:border-bone"}`}>{t.toUpperCase()}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-bold tracking-[0.2em] mb-3">MAX PRICE · <span className="text-bone">{inr(maxPrice)}</span></p>
        <input type="range" min={500} max={3000} step={100} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="w-full" />
        <div className="flex justify-between text-xs text-fog mt-1"><span>₹500</span><span>₹3,000</span></div>
      </div>
      <div>
        <p className="text-xs font-bold tracking-[0.2em] mb-3">SIZE</p>
        <div className="flex gap-2">
          {["S", "M", "L", "XL", "XXL"].map((s) => (
            <button key={s} onClick={() => setSize(size === s ? null : s)} className={`w-11 h-11 text-sm font-semibold border ${size === s ? "bg-bone text-ink border-bone" : "border-white/25 text-silver"}`}>{s}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-bold tracking-[0.2em] mb-3">COLOUR</p>
        <div className="flex gap-2.5">
          {allColors.map((c) => (
            <button key={c} onClick={() => setColor(color === c ? null : c)} className={`w-9 h-9 rounded-full border-2 ${color === c ? "border-bone scale-110" : "border-white/30"}`} style={{ background: c }} aria-label={`Filter ${c}`} />
          ))}
        </div>
      </div>
      <button onClick={() => { setCat("All"); setType("All"); setMaxPrice(3000); setSize(null); setColor(null); setQ(""); }} className="text-xs tracking-widest text-silver underline underline-offset-4 hover:text-white">CLEAR ALL FILTERS</button>
    </div>
  );

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <SectionHead kicker="THE COLLECTION" title="SHOP" sub="Premium streetwear essentials. Filter, sort and find your fit." />
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24 bg-charcoal p-5">{FilterBody}</div>
          </aside>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="flex-1 min-w-[180px] bg-charcoal border border-white/15 px-4 py-3 text-sm outline-none focus:border-bone placeholder:text-fog" />
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-charcoal border border-white/15 px-4 py-3 text-sm outline-none" aria-label="Sort products">
                {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
              <div className="flex border border-white/15">
                <button onClick={() => setView("grid")} className={`p-3 ${view === "grid" ? "bg-bone text-ink" : "text-silver"}`} aria-label="Grid view"><LayoutGrid size={16} /></button>
                <button onClick={() => setView("list")} className={`p-3 ${view === "list" ? "bg-bone text-ink" : "text-silver"}`} aria-label="List view"><List size={16} /></button>
              </div>
              <button onClick={() => setFiltersOpen(true)} className="lg:hidden flex items-center gap-2 border border-white/25 px-4 py-3 text-xs font-bold tracking-widest"><SlidersHorizontal size={15} /> FILTERS</button>
            </div>
            <p className="text-xs text-fog mb-5 tracking-widest">{filtered.length} PRODUCTS</p>
            {filtered.length === 0 ? (
              <div className="text-center py-24 border border-dashed border-white/15">
                <p className="font-display font-black text-2xl">NOTHING FOUND</p>
                <p className="text-sm text-silver mt-2">Try adjusting your filters.</p>
              </div>
            ) : view === "grid" ? (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                {filtered.map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((p) => (
                  <div key={p.id} className="flex gap-4 bg-charcoal p-3 items-center">
                    <img src={p.image} alt={p.name} className="w-24 h-28 object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold">{p.name}</p>
                      <p className="text-xs text-silver mt-0.5">{p.category} · {p.fabric} · {p.gsm}</p>
                      <div className="flex gap-1.5 mt-2">{p.colors.map((c) => <span key={c} className="w-3.5 h-3.5 rounded-full border border-white/30" style={{ background: c }} />)}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold">{inr(p.price)}</p>
                      <div className="flex gap-2 mt-2 justify-end">
                        <button onClick={() => toggleWish(p.id)} className="w-9 h-9 border border-white/25 grid place-items-center" aria-label="Wishlist"><Heart size={15} fill={wishlist.includes(p.id) ? "currentColor" : "none"} /></button>
                        <button onClick={() => addToCart(p, "M", p.colors[0])} className="bg-bone text-ink px-4 py-2 text-xs font-bold tracking-widest">ADD</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setFiltersOpen(false)} />
          <div className="absolute bottom-0 inset-x-0 bg-ink max-h-[85vh] overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-5">
              <p className="font-display font-black tracking-widest">FILTERS</p>
              <button onClick={() => setFiltersOpen(false)} className="p-2" aria-label="Close filters"><X size={22} /></button>
            </div>
            {FilterBody}
            <button onClick={() => setFiltersOpen(false)} className="w-full bg-bone text-ink py-4 mt-6 text-sm font-bold tracking-widest">SHOW {filtered.length} RESULTS</button>
          </div>
        </div>
      )}
    </div>
  );
}
