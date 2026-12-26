import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles, PenTool, Wand2, Truck, ShieldCheck, RefreshCcw } from "lucide-react";
import { PRODUCTS, CATEGORIES, COMMUNITY, img } from "../data";
import { ProductCard, SectionHead, Newsletter, AIChip } from "../components";

const fade = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };

export default function Home() {
  const newArrivals = PRODUCTS.filter((p) => p.badge === "NEW" || p.badge === "LIMITED").slice(0, 4);
  const bestsellers = [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, 4);

  return (
    <div>
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-end overflow-hidden">
        <img src={img("photo-1529139574466-a303027c1d8b", 1800)} alt="ZEVORA campaign — streetwear editorial" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pb-16 pt-40 w-full">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <p className="text-xs sm:text-sm tracking-[0.4em] text-silver mb-4">ZEVORA · SS26 · VOID COLLECTION</p>
            <h1 className="font-display font-black uppercase leading-[0.9] text-[13vw] sm:text-7xl lg:text-9xl">
              YOUR STYLE.<br /><span className="text-stroke">YOUR RULES.</span>
            </h1>
            <p className="mt-5 max-w-lg text-silver text-sm sm:text-base">Create clothing that represents your identity. Discover premium streetwear or design something completely your own.</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/shop" className="bg-bone text-ink px-8 py-4 text-sm font-bold tracking-widest text-center hover:bg-white transition-colors">SHOP COLLECTION</Link>
              <Link to="/customize" className="border border-bone/60 px-8 py-4 text-sm font-bold tracking-widest text-center hover:bg-bone hover:text-ink transition-colors">CREATE YOUR DESIGN</Link>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-0 right-0 hidden lg:block p-10 text-right">
          <p className="font-display font-black text-6xl text-stroke">ZEVORA</p>
          <p className="text-xs tracking-[0.4em] text-silver mt-1">YOU IMAGINE. WE CREATE.</p>
        </div>
      </section>

      {/* BRAND INTRO */}
      <section className="bg-ink">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div {...fade}>
            <p className="text-xs tracking-[0.35em] text-fog mb-4">THE BRAND</p>
            <h2 className="font-display font-black uppercase leading-[0.95] text-4xl sm:text-6xl">NOT JUST FASHION.<br />YOUR IDENTITY.</h2>
          </motion.div>
          <motion.div {...fade}>
            <p className="text-silver leading-relaxed">ZEVORA is where premium streetwear meets creative technology. Shop ready-made essentials crafted from heavyweight fabrics — or step into our studio and design a piece that exists only because you imagined it. Every custom order is printed, finished and shipped by our own team.</p>
            <div className="grid grid-cols-3 gap-6 mt-10">
              {[["50K+", "CREATORS"], ["120K+", "ORDERS"], ["4.8★", "AVG RATING"]].map(([n, l]) => (
                <div key={l}><p className="font-display font-black text-2xl sm:text-3xl">{n}</p><p className="text-[11px] tracking-[0.25em] text-fog mt-1">{l}</p></div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-charcoal">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
          <SectionHead kicker="SHOP BY CATEGORY" title="FIND YOUR FIT" />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {CATEGORIES.map((c, i) => (
              <motion.div key={c.name} {...fade} transition={{ duration: 0.5, delay: i * 0.06 }} className="group relative overflow-hidden aspect-[4/5] cursor-pointer" onClick={() => {}}>
                <Link to={`/shop?cat=${encodeURIComponent(c.name)}`} className="block w-full h-full">
                  <img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 flex items-end justify-between">
                    <div>
                      <p className="font-display font-black uppercase text-sm sm:text-lg leading-tight">{c.name}</p>
                      <p className="text-xs text-silver mt-0.5">{c.count} styles</p>
                    </div>
                    <span className="w-9 h-9 grid place-items-center bg-bone text-ink opacity-0 group-hover:opacity-100 transition-opacity"><ArrowUpRight size={16} /></span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMIZE FEATURE */}
      <section className="bg-bone text-ink">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div {...fade} className="relative">
            <div className="grid grid-cols-2 gap-3">
              <img src={img("photo-1521572163474-6864f9cf17ab", 700)} alt="Front design preview" className="aspect-[3/4] object-cover w-full" />
              <img src={img("photo-1503341504253-dff4815485f1", 700)} alt="Back design preview" className="aspect-[3/4] object-cover w-full mt-8" />
            </div>
            <div className="absolute -bottom-4 left-4 bg-ink text-bone px-4 py-3 flex items-center gap-2 text-xs font-bold tracking-widest"><PenTool size={14} /> STUDIO LIVE</div>
          </motion.div>
          <motion.div {...fade}>
            <p className="text-xs font-semibold tracking-[0.35em] text-fog mb-4">CUSTOM DESIGN STUDIO</p>
            <h2 className="font-display font-black uppercase leading-[0.95] text-4xl sm:text-6xl">MAKE IT YOURS.</h2>
            <p className="mt-5 text-fog text-base sm:text-lg">Your imagination deserves to be worn. Add text, upload artwork, layer graphics — front, back and sleeves. What you design is what we print.</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {["Front, back & sleeve design zones", "Drag, resize, rotate & layer freely", "Print-ready preview before you pay"].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><span className="w-1.5 h-1.5 bg-ink" />{t}</li>
              ))}
            </ul>
            <Link to="/customize" className="mt-8 inline-flex items-center gap-2 bg-ink text-bone px-8 py-4 text-sm font-bold tracking-widest hover:bg-charcoal">START DESIGNING <ArrowRight size={16} /></Link>
          </motion.div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="bg-ink">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
          <div className="flex items-end justify-between mb-10">
            <SectionHead kicker="JUST DROPPED" title="NEW ARRIVALS" />
            <Link to="/shop" className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold tracking-widest text-silver hover:text-white shrink-0">VIEW ALL <ArrowRight size={16} /></Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {newArrivals.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* AI STUDIO */}
      <section className="bg-charcoal border-y border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div {...fade}>
            <AIChip label="AI POWERED" />
            <h2 className="font-display font-black uppercase leading-[0.95] text-4xl sm:text-6xl mt-4">YOUR IDEAS.<br />POWERED BY AI.</h2>
            <p className="mt-5 text-silver max-w-md">Describe it in words. Our AI studio generates print-ready artwork you can drop straight into the custom studio.</p>
            <div className="mt-7 space-y-3">
              {[["01", "Describe your idea", "Type a prompt — a mood, a word, a world."], ["02", "Generate artwork", "AI renders bold, print-ready graphics."], ["03", "Customize & wear", "Send it to the studio and make it yours."]].map(([n, t, d]) => (
                <div key={n} className="flex gap-4 border border-white/10 p-4">
                  <span className="font-display font-black text-silver">{n}</span>
                  <div><p className="font-display font-bold text-sm">{t}</p><p className="text-xs text-silver mt-0.5">{d}</p></div>
                </div>
              ))}
            </div>
            <Link to="/ai-studio" className="mt-8 inline-flex items-center gap-2 bg-bone text-ink px-8 py-4 text-sm font-bold tracking-widest"><Wand2 size={16} /> EXPLORE AI STUDIO</Link>
          </motion.div>
          <motion.div {...fade} className="grid grid-cols-2 gap-3">
            {[img("photo-1552374196-1ab2a1c593e8", 600), img("photo-1515886657613-9f3515b0c78f", 600), img("photo-1520975954732-35dd22299614", 600), img("photo-1539109136881-3be0616acf4b", 600)].map((s, i) => (
              <img key={i} src={s} alt="AI studio inspiration" loading="lazy" className={`aspect-[3/4] object-cover w-full ${i % 2 ? "mt-8" : ""}`} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="bg-ink">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
          <SectionHead kicker="MOST WANTED" title="BEST SELLERS" sub="The pieces our community keeps coming back for." />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {bestsellers.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* COMMUNITY */}
      <section className="bg-charcoal">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20">
          <SectionHead kicker="COMMUNITY" title="CREATED BY YOU." sub="Real designs from real creators. Like, vote and get featured." />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {COMMUNITY.slice(0, 3).map((c) => (
              <Link key={c.id} to="/community" className="group bg-ink overflow-hidden">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={c.image} alt={c.design} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute top-3 left-3 bg-bone text-ink text-[10px] font-bold tracking-widest px-2 py-1">{c.tag}</span>
                </div>
                <div className="p-4 flex items-center gap-3">
                  <img src={c.avatar} alt={c.user} className="w-9 h-9 rounded-full object-cover" />
                  <div className="min-w-0"><p className="font-display font-bold text-sm truncate">{c.design}</p><p className="text-xs text-silver truncate">by {c.user} · ♥ {c.likes.toLocaleString()}</p></div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10"><Link to="/community" className="inline-flex items-center gap-2 border border-white/30 px-8 py-3.5 text-sm font-bold tracking-widest hover:bg-bone hover:text-ink transition-colors">EXPLORE COMMUNITY <ArrowRight size={16} /></Link></div>
        </div>
      </section>

      {/* CAMPAIGN BANNER */}
      <section className="relative overflow-hidden">
        <img src={img("photo-1441984904996-e0b6ba687e04", 1800)} alt="ZEVORA campaign" className="w-full h-[60vh] object-cover" />
        <div className="absolute inset-0 bg-ink/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5">
          <motion.div {...fade}>
            <p className="text-xs tracking-[0.4em] text-silver mb-3">LIMITED DROP · 12 PIECES</p>
            <h2 className="font-display font-black uppercase leading-[0.9] text-5xl sm:text-7xl">VOID<br />COLLECTION</h2>
            <Link to="/shop" className="mt-7 inline-block bg-bone text-ink px-8 py-4 text-sm font-bold tracking-widest">SHOP THE DROP</Link>
          </motion.div>
        </div>
      </section>

      {/* PERKS */}
      <section className="bg-ink border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { Icon: Truck, t: "FREE SHIPPING", d: "On orders over ₹1,499" },
            { Icon: ShieldCheck, t: "QUALITY CHECK", d: "Every piece inspected" },
            { Icon: RefreshCcw, t: "EASY RETURNS", d: "7-day return window" },
            { Icon: Sparkles, t: "AI CREDITS", d: "Free credits on signup" },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="flex items-start gap-3">
              <span className="w-10 h-10 border border-white/20 grid place-items-center shrink-0"><Icon size={17} /></span>
              <div><p className="font-display font-bold text-sm">{t}</p><p className="text-xs text-silver mt-0.5">{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      <Newsletter />
    </div>
  );
}
