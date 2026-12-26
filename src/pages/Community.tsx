import { useState } from "react";
import { Heart, MessageCircle, Trophy, Flag, ArrowUp, Search } from "lucide-react";
import { COMMUNITY } from "../data";
import { SectionHead } from "../components";
import { useStore } from "../store";

export default function Community() {
  const { toast } = useStore();
  const [liked, setLiked] = useState<string[]>([]);
  const [voted, setVoted] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("TRENDING");

  const list = COMMUNITY.filter((c) => (tab === "ALL" || c.tag === tab) && (c.design.toLowerCase().includes(q.toLowerCase()) || c.user.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <SectionHead kicker="ZEVORA COMMUNITY" title="CREATED BY YOU." sub="Discover, like and vote for community designs. Top designs win a production run." />
        <div className="bg-charcoal border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-10">
          <Trophy size={28} className="shrink-0" />
          <div className="flex-1">
            <p className="font-display font-black">DESIGN COMPETITION · MARCH 2026</p>
            <p className="text-sm text-silver mt-0.5">Theme: "VOID" — winner gets ₹25,000 + a 100-piece production run. Ends 31 Mar.</p>
          </div>
          <button onClick={() => toast("Competition entry flow coming soon")} className="bg-bone text-ink px-6 py-3 text-xs font-bold tracking-widest shrink-0">ENTER NOW</button>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search designs or creators…" className="w-full bg-charcoal border border-white/15 pl-10 pr-4 py-3 text-sm outline-none focus:border-bone placeholder:text-fog" />
          </div>
          {["ALL", "TRENDING", "FEATURED", "NEW"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-3 text-xs font-bold tracking-widest border ${tab === t ? "bg-bone text-ink border-bone" : "border-white/25 text-silver"}`}>{t}</button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-white/15">
            <p className="font-display font-black text-2xl">NO DESIGNS FOUND</p>
            <p className="text-sm text-silver mt-2">Try a different search or filter.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {list.map((c) => (
              <article key={c.id} className="bg-charcoal overflow-hidden group">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={c.image} alt={c.design} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute top-3 left-3 bg-bone text-ink text-[10px] font-bold tracking-widest px-2 py-1">{c.tag}</span>
                  <button onClick={() => toast("Content reported. Our team will review.")} className="absolute top-3 right-3 w-8 h-8 bg-ink/70 backdrop-blur grid place-items-center text-silver hover:text-white" aria-label="Report content"><Flag size={13} /></button>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={c.avatar} alt={c.user} className="w-10 h-10 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-sm truncate">{c.design}</p>
                      <p className="text-xs text-silver truncate">{c.user} · {c.handle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <button onClick={() => { setLiked(liked.includes(c.id) ? liked.filter((x) => x !== c.id) : [...liked, c.id]); }} className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border ${liked.includes(c.id) ? "bg-bone text-ink border-bone" : "border-white/20 text-silver"}`}>
                      <Heart size={13} fill={liked.includes(c.id) ? "currentColor" : "none"} /> {(c.likes + (liked.includes(c.id) ? 1 : 0)).toLocaleString()}
                    </button>
                    <button onClick={() => toast("Comments opening…")} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-white/20 text-silver"><MessageCircle size={13} /> {c.comments}</button>
                    <button onClick={() => { if (voted.includes(c.id)) return; setVoted([...voted, c.id]); toast("Vote counted for the competition"); }} className={`ml-auto flex items-center gap-1.5 px-3 py-2 text-xs font-bold border ${voted.includes(c.id) ? "bg-bone text-ink border-bone" : "border-white/20 text-silver"}`}>
                      <ArrowUp size={13} /> VOTE · {c.votes + (voted.includes(c.id) ? 1 : 0)}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-16">
          <h2 className="font-display font-black uppercase text-2xl sm:text-3xl mb-6">FEATURED DESIGNERS</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {COMMUNITY.slice(0, 4).map((c) => (
              <div key={c.id} className="bg-charcoal p-5 text-center">
                <img src={c.avatar} alt={c.user} className="w-16 h-16 rounded-full object-cover mx-auto" />
                <p className="font-display font-bold mt-3">{c.user}</p>
                <p className="text-xs text-silver">{c.handle}</p>
                <p className="text-xs text-fog mt-1">{c.likes.toLocaleString()} likes · {c.votes} votes</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
