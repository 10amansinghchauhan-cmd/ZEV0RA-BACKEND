import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Upload, RefreshCw, Save, Eraser, Wand2, ArrowRight, Coins, Loader2, Image as ImageIcon } from "lucide-react";
import { img } from "../data";
import { useStore } from "../store";

const MOCK_ART = [
  img("photo-1552374196-1ab2a1c593e8", 600),
  img("photo-1515886657613-9f3515b0c78f", 600),
  img("photo-1520975954732-35dd22299614", 600),
  img("photo-1539109136881-3be0616acf4b", 600),
];

export default function AIStudio() {
  const navigate = useNavigate();
  const { toast } = useStore();
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("Streetwear");
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [credits, setCredits] = useState(25);
  const [selected, setSelected] = useState<string | null>(null);
  const [refImg, setRefImg] = useState<string | null>(null);

  const generate = () => {
    if (!prompt.trim()) { toast("Describe your idea first"); return; }
    if (credits < 5) { toast("Not enough credits — top up to continue"); return; }
    setGenerating(true);
    setTimeout(() => {
      const shuffled = [...MOCK_ART].sort(() => Math.random() - 0.5).slice(0, 4);
      setResults(shuffled);
      setCredits((c) => c - 5);
      setGenerating(false);
      toast("4 artworks generated (mock preview)");
    }, 2200);
  };

  const onRef = (f: File) => {
    const r = new FileReader();
    r.onload = () => setRefImg(r.result as string);
    r.readAsDataURL(f);
  };

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.35em] text-fog">AI FASHION STUDIO</p>
            <h1 className="font-display font-black uppercase text-4xl sm:text-6xl leading-[0.95] mt-2">YOUR IDEAS.<br />POWERED BY AI.</h1>
          </div>
          <div className="bg-charcoal border border-white/15 px-5 py-4 flex items-center gap-3">
            <Coins size={20} />
            <div><p className="font-display font-black text-xl">{credits}</p><p className="text-[10px] tracking-widest text-fog">AI CREDITS</p></div>
            <button onClick={() => { setCredits((c) => c + 50); toast("+50 credits added (mock)"); }} className="ml-2 bg-bone text-ink px-3 py-2 text-[11px] font-bold tracking-widest">TOP UP</button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6">
          <div className="bg-charcoal p-5 sm:p-7 h-fit">
            <label className="text-xs font-bold tracking-[0.2em]">DESCRIBE YOUR IDEA</label>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} placeholder="e.g. Bold chrome typography, monochrome, oversized streetwear graphic…" className="w-full mt-3 bg-ink border border-white/20 px-4 py-3.5 text-sm outline-none focus:border-bone resize-none placeholder:text-fog" />
            <label className="text-xs font-bold tracking-[0.2em] block mt-6">STYLE</label>
            <div className="flex flex-wrap gap-2 mt-3">
              {["Streetwear", "Minimal", "Y2K", "Abstract", "Typography", "Illustration"].map((s) => (
                <button key={s} onClick={() => setStyle(s)} className={`px-4 py-2 text-xs font-semibold border ${style === s ? "bg-bone text-ink border-bone" : "border-white/25 text-silver"}`}>{s.toUpperCase()}</button>
              ))}
            </div>
            <label className="text-xs font-bold tracking-[0.2em] block mt-6">REFERENCE IMAGE (OPTIONAL)</label>
            <label className="mt-3 border border-dashed border-white/30 p-5 flex items-center gap-3 cursor-pointer hover:border-bone">
              {refImg ? <img src={refImg} alt="Reference" className="w-12 h-12 object-cover" /> : <Upload size={20} className="text-silver" />}
              <span className="text-sm text-silver">{refImg ? "Reference attached" : "Upload a reference image"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onRef(e.target.files[0])} />
            </label>
            <button onClick={generate} disabled={generating} className="w-full mt-7 bg-bone text-ink py-4 text-sm font-bold tracking-widest flex items-center justify-center gap-2 disabled:opacity-60">
              {generating ? <><Loader2 size={17} className="animate-spin" /> GENERATING…</> : <><Sparkles size={17} /> GENERATE DESIGN · 5 CREDITS</>}
            </button>
            <p className="text-[11px] text-fog mt-3 text-center">Frontend demo — generation is mocked. Backend API integration ready.</p>
          </div>

          <div>
            <AnimatePresence mode="wait">
              {generating ? (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-charcoal min-h-[420px] grid place-items-center">
                  <div className="text-center">
                    <Loader2 size={36} className="animate-spin mx-auto text-silver" />
                    <p className="font-display font-bold mt-4 tracking-widest">AI IS CREATING…</p>
                    <p className="text-xs text-fog mt-1">Rendering 4 variations · {style} style</p>
                  </div>
                </motion.div>
              ) : results.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-charcoal min-h-[420px] grid place-items-center border border-dashed border-white/15">
                  <div className="text-center px-6">
                    <ImageIcon size={40} className="mx-auto text-fog mb-4" />
                    <p className="font-display font-black text-xl">YOUR CANVAS AWAITS</p>
                    <p className="text-sm text-silver mt-2 max-w-sm">Describe your idea and generate artwork. Save it, enhance it, or send it straight to the custom studio.</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="grid grid-cols-2 gap-3">
                    {results.map((r, i) => (
                      <button key={i} onClick={() => setSelected(r)} className={`relative aspect-square overflow-hidden border-2 ${selected === r ? "border-bone" : "border-transparent"}`}>
                        <img src={r} alt={`Generated artwork ${i + 1}`} className="w-full h-full object-cover" />
                        {selected === r && <span className="absolute top-2 left-2 bg-bone text-ink text-[10px] font-bold px-2 py-1">SELECTED</span>}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                    <button onClick={() => { if (!selected) return toast("Select an artwork first"); toast("Artwork saved to your library"); }} className="flex items-center justify-center gap-2 border border-white/25 py-3 text-xs font-bold tracking-widest"><Save size={14} /> SAVE</button>
                    <button onClick={generate} className="flex items-center justify-center gap-2 border border-white/25 py-3 text-xs font-bold tracking-widest"><RefreshCw size={14} /> REGENERATE</button>
                    <button onClick={() => toast("Background removed (mock)")} className="flex items-center justify-center gap-2 border border-white/25 py-3 text-xs font-bold tracking-widest"><Eraser size={14} /> REMOVE BG</button>
                    <button onClick={() => toast("Artwork enhanced (mock)")} className="flex items-center justify-center gap-2 border border-white/25 py-3 text-xs font-bold tracking-widest"><Wand2 size={14} /> ENHANCE</button>
                    <button onClick={() => { if (!selected) return toast("Select an artwork first"); navigate("/customize"); }} className="col-span-2 bg-bone text-ink flex items-center justify-center gap-2 py-3 text-xs font-bold tracking-widest">SEND TO CUSTOM STUDIO <ArrowRight size={14} /></button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
