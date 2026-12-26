import { useRef, useState } from "react";
import { Undo2, Redo2, RotateCcw, Save, Download, ShoppingBag, Type, Image as ImageIcon, Shapes, LayoutTemplate, Trash2, ChevronUp, ChevronDown, ZoomIn, ZoomOut, Layers, Wand2 } from "lucide-react";
import { PRODUCTS, TEMPLATES, GRAPHICS, FONTS, inr } from "../data";
import { useStore } from "../store";
import { useNavigate } from "react-router-dom";

interface El {
  id: string;
  kind: "text" | "graphic" | "image";
  content: string;
  x: number; y: number; size: number; color: string; font: string; rot: number;
}

const BASES = [
  { name: "Oversized Tee", price: 1299, img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=900&auto=format&fit=crop" },
  { name: "Regular Tee", price: 999, img: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=900&auto=format&fit=crop" },
  { name: "Hoodie", price: 2499, img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=900&auto=format&fit=crop" },
  { name: "Sweatshirt", price: 1999, img: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=900&auto=format&fit=crop" },
];

const uid = () => Math.random().toString(36).slice(2, 9);

export default function Studio() {
  const navigate = useNavigate();
  const { addToCart, toast } = useStore();
  const [base, setBase] = useState(0);
  const [side, setSide] = useState<"front" | "back">("front");
  const [front, setFront] = useState<El[]>([{ id: uid(), kind: "text", content: "ZEVORA", x: 50, y: 38, size: 34, color: "#F5F4F0", font: "Archivo Black", rot: 0 }]);
  const [back, setBack] = useState<El[]>([{ id: uid(), kind: "text", content: "YOU IMAGINE. WE CREATE.", x: 50, y: 42, size: 16, color: "#F5F4F0", font: "Space Grotesk", rot: 0 }]);
  const [history, setHistory] = useState<string[]>([]);
  const [future, setFuture] = useState<string[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [textInput, setTextInput] = useState("YOUR TEXT");
  const [tool, setTool] = useState<"text" | "image" | "graphics" | "templates" | "layers">("text");
  const [saved, setSaved] = useState<string[]>([]);
  const dragRef = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const els = side === "front" ? front : back;
  const setEls = side === "front" ? setFront : setBack;
  const selected = els.find((e) => e.id === sel) || null;

  const pushHistory = () => {
    setHistory((h) => [...h.slice(-30), JSON.stringify({ front, back })]);
    setFuture([]);
  };

  const update = (id: string, patch: Partial<El>) => setEls(els.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const addEl = (el: Omit<El, "id">) => {
    pushHistory();
    const e = { ...el, id: uid() };
    setEls([...els, e]);
    setSel(e.id);
  };

  const undo = () => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setFuture((f) => [JSON.stringify({ front, back }), ...f]);
    const s = JSON.parse(prev);
    setFront(s.front); setBack(s.back);
    setHistory(history.slice(0, -1));
  };
  const redo = () => {
    if (!future.length) return;
    const [next, ...rest] = future;
    setHistory((h) => [...h, JSON.stringify({ front, back })]);
    const s = JSON.parse(next);
    setFront(s.front); setBack(s.back);
    setFuture(rest);
  };

  const onPointerDown = (e: React.PointerEvent, el: El) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const rect = canvasRef.current!.getBoundingClientRect();
    dragRef.current = { id: el.id, dx: (e.clientX - rect.left) / rect.width * 100 - el.x, dy: (e.clientY - rect.top) / rect.height * 100 - el.y };
    setSel(el.id);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.min(92, Math.max(8, (e.clientX - rect.left) / rect.width * 100 - dragRef.current.dx));
    const y = Math.min(92, Math.max(8, (e.clientY - rect.top) / rect.height * 100 - dragRef.current.dy));
    update(dragRef.current.id, { x, y });
  };
  const onPointerUp = () => { if (dragRef.current) pushHistory(); dragRef.current = null; };

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => addEl({ kind: "image", content: reader.result as string, x: 50, y: 45, size: 90, color: "#fff", font: "Inter", rot: 0 });
    reader.readAsDataURL(file);
  };

  const download = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900; canvas.height = 1100;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#151515"; ctx.fillRect(0, 0, 900, 1100);
    ctx.fillStyle = "#F5F4F0";
    els.forEach((e) => {
      if (e.kind === "text") {
        ctx.font = `bold ${e.size}px ${e.font}`;
        ctx.fillStyle = e.color;
        ctx.textAlign = "center";
        ctx.fillText(e.content, (e.x / 100) * 900, (e.y / 100) * 1100);
      }
    });
    const a = document.createElement("a");
    a.download = `zevora-design-${side}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    toast("Preview downloaded");
  };

  const saveDesign = () => {
    pushHistory();
    setSaved((s) => [`Design ${s.length + 1} · ${BASES[base].name} · ${side}`, ...s]);
    toast("Design saved to your studio");
  };

  const addToBag = () => {
    const prod = PRODUCTS[base] || PRODUCTS[0];
    addToCart({ ...prod, name: `CUSTOM ${BASES[base].name.toUpperCase()}`, price: BASES[base].price }, "M", "#090909", 1, true);
    navigate("/checkout");
  };

  const moveLayer = (id: string, dir: 1 | -1) => {
    const idx = els.findIndex((e) => e.id === id);
    const swap = idx + dir;
    if (swap < 0 || swap >= els.length) return;
    pushHistory();
    const copy = [...els];
    [copy[idx], copy[swap]] = [copy[swap], copy[idx]];
    setEls(copy);
  };

  const ToolBtn = ({ id, icon: Icon, label }: { id: typeof tool; icon: typeof Type; label: string }) => (
    <button onClick={() => setTool(id)} className={`flex flex-col items-center gap-1.5 py-3 text-[10px] font-bold tracking-widest ${tool === id ? "bg-bone text-ink" : "text-silver hover:text-white"}`}>
      <Icon size={18} />{label}
    </button>
  );

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <p className="text-xs tracking-[0.35em] text-fog">CUSTOM DESIGN STUDIO</p>
            <h1 className="font-display font-black uppercase text-3xl sm:text-4xl mt-1">MAKE IT YOURS.</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={undo} disabled={!history.length} className="w-10 h-10 border border-white/20 grid place-items-center disabled:opacity-30" aria-label="Undo"><Undo2 size={17} /></button>
            <button onClick={redo} disabled={!future.length} className="w-10 h-10 border border-white/20 grid place-items-center disabled:opacity-30" aria-label="Redo"><Redo2 size={17} /></button>
            <button onClick={() => { pushHistory(); setFront([]); setBack([]); toast("Canvas reset"); }} className="w-10 h-10 border border-white/20 grid place-items-center" aria-label="Reset"><RotateCcw size={17} /></button>
            <button onClick={saveDesign} className="flex items-center gap-2 border border-white/25 px-4 py-2.5 text-xs font-bold tracking-widest"><Save size={15} /> SAVE</button>
            <button onClick={download} className="flex items-center gap-2 border border-white/25 px-4 py-2.5 text-xs font-bold tracking-widest"><Download size={15} /> PREVIEW</button>
            <button onClick={addToBag} className="flex items-center gap-2 bg-bone text-ink px-5 py-2.5 text-xs font-bold tracking-widest"><ShoppingBag size={15} /> ADD TO BAG · {inr(BASES[base].price)}</button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[240px_1fr_280px] gap-4">
          {/* LEFT */}
          <aside className="bg-charcoal p-4 order-2 lg:order-1">
            <p className="text-xs font-bold tracking-[0.2em] mb-3">BASE PRODUCT</p>
            <div className="grid grid-cols-4 lg:grid-cols-2 gap-2 mb-6">
              {BASES.map((b, i) => (
                <button key={b.name} onClick={() => setBase(i)} className={`relative aspect-[3/4] overflow-hidden border-2 ${base === i ? "border-bone" : "border-transparent opacity-70"}`}>
                  <img src={b.img} alt={b.name} className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 inset-x-0 bg-ink/80 text-[9px] py-1 tracking-widest">{b.name.toUpperCase()}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-5 lg:grid-cols-1 gap-1 border-t border-white/10 pt-3">
              <ToolBtn id="text" icon={Type} label="TEXT" />
              <ToolBtn id="image" icon={ImageIcon} label="UPLOAD" />
              <ToolBtn id="graphics" icon={Shapes} label="GRAPHICS" />
              <ToolBtn id="templates" icon={LayoutTemplate} label="TEMPLATES" />
              <ToolBtn id="layers" icon={Layers} label="LAYERS" />
            </div>
            <div className="mt-4 border-t border-white/10 pt-4">
              {tool === "text" && (
                <div className="space-y-3">
                  <input value={textInput} onChange={(e) => setTextInput(e.target.value)} className="w-full bg-ink border border-white/20 px-3 py-2.5 text-sm outline-none" placeholder="Type text" />
                  <button onClick={() => addEl({ kind: "text", content: textInput || "ZEVORA", x: 50, y: 45, size: 30, color: "#F5F4F0", font: "Archivo Black", rot: 0 })} className="w-full bg-bone text-ink py-2.5 text-xs font-bold tracking-widest">ADD TEXT</button>
                </div>
              )}
              {tool === "image" && (
                <label className="block border border-dashed border-white/30 p-5 text-center cursor-pointer hover:border-bone">
                  <ImageIcon size={22} className="mx-auto mb-2 text-silver" />
                  <p className="text-xs text-silver">Upload logo / artwork</p>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                </label>
              )}
              {tool === "graphics" && (
                <div className="grid grid-cols-5 gap-2">
                  {GRAPHICS.map((g) => (
                    <button key={g} onClick={() => addEl({ kind: "graphic", content: g, x: 50, y: 45, size: 44, color: "#F5F4F0", font: "Inter", rot: 0 })} className="aspect-square border border-white/20 text-xl hover:border-bone">{g}</button>
                  ))}
                </div>
              )}
              {tool === "templates" && (
                <div className="space-y-2">
                  {TEMPLATES.map((t) => (
                    <button key={t.name} onClick={() => { pushHistory(); setEls([{ id: uid(), kind: "text", content: t.text, x: 50, y: 45, size: 34, color: "#F5F4F0", font: t.font, rot: 0 }]); }} className="w-full text-left border border-white/20 px-3 py-2.5 hover:border-bone">
                      <span className="font-display font-black text-sm" style={{ fontFamily: t.font }}>{t.text}</span>
                      <span className="block text-[10px] text-fog tracking-widest mt-0.5">{t.name} TEMPLATE</span>
                    </button>
                  ))}
                </div>
              )}
              {tool === "layers" && (
                <div className="space-y-2">
                  {[...els].reverse().map((e) => (
                    <div key={e.id} className={`flex items-center gap-2 border px-2.5 py-2 ${sel === e.id ? "border-bone" : "border-white/15"}`}>
                      <button onClick={() => setSel(e.id)} className="flex-1 text-left text-xs truncate">{e.kind === "image" ? "Uploaded image" : e.content}</button>
                      <button onClick={() => moveLayer(e.id, 1)} aria-label="Move up"><ChevronUp size={14} /></button>
                      <button onClick={() => moveLayer(e.id, -1)} aria-label="Move down"><ChevronDown size={14} /></button>
                      <button onClick={() => { pushHistory(); setEls(els.filter((x) => x.id !== e.id)); }} aria-label="Delete layer"><Trash2 size={14} /></button>
                    </div>
                  ))}
                  {els.length === 0 && <p className="text-xs text-fog">No elements yet. Add text or graphics.</p>}
                </div>
              )}
            </div>
            {saved.length > 0 && (
              <div className="mt-4 border-t border-white/10 pt-4">
                <p className="text-xs font-bold tracking-[0.2em] mb-2">SAVED DESIGNS</p>
                {saved.map((s) => <p key={s} className="text-xs text-silver py-1">{s}</p>)}
              </div>
            )}
          </aside>

          {/* CENTER CANVAS */}
          <section className="bg-charcoal p-4 sm:p-6 order-1 lg:order-2">
            <div className="flex items-center justify-between mb-4">
              <div className="flex border border-white/20">
                {(["front", "back"] as const).map((s) => (
                  <button key={s} onClick={() => { setSide(s); setSel(null); }} className={`px-5 py-2.5 text-xs font-bold tracking-widest ${side === s ? "bg-bone text-ink" : "text-silver"}`}>{s.toUpperCase()}</button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setZoom(Math.max(0.6, +(zoom - 0.1).toFixed(1)))} className="w-9 h-9 border border-white/20 grid place-items-center" aria-label="Zoom out"><ZoomOut size={15} /></button>
                <span className="text-xs w-10 text-center">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom(Math.min(1.6, +(zoom + 0.1).toFixed(1)))} className="w-9 h-9 border border-white/20 grid place-items-center" aria-label="Zoom in"><ZoomIn size={15} /></button>
              </div>
            </div>
            <div className="flex justify-center">
              <div
                ref={canvasRef}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
                className="relative select-none touch-none overflow-hidden"
                style={{ width: `min(100%, ${420 * zoom}px)`, aspectRatio: "3/4" }}
              >
                <img src={BASES[base].img} alt={`${BASES[base].name} ${side} view`} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                <div className="absolute inset-[12%] border border-dashed border-white/40 pointer-events-none">
                  <span className="absolute -top-5 left-0 text-[9px] tracking-widest text-white/70">PRINT AREA</span>
                </div>
                {els.map((e) => (
                  <div
                    key={e.id}
                    onPointerDown={(ev) => onPointerDown(ev, e)}
                    className={`absolute cursor-move ${sel === e.id ? "outline outline-1 outline-dashed outline-bone outline-offset-2" : ""}`}
                    style={{ left: `${e.x}%`, top: `${e.y}%`, transform: `translate(-50%,-50%) rotate(${e.rot}deg)` }}
                  >
                    {e.kind === "image" ? (
                      <img src={e.content} alt="Uploaded artwork" style={{ width: e.size * 2, maxWidth: 220 }} draggable={false} />
                    ) : (
                      <span style={{ fontSize: e.size, color: e.color, fontFamily: e.font, whiteSpace: "nowrap", fontWeight: 700 }}>{e.content}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <p className="text-center text-xs text-fog mt-4">Drag elements to position · Select to edit properties · 3D preview coming soon</p>
            <button onClick={() => navigate("/ai-studio")} className="mt-3 w-full flex items-center justify-center gap-2 border border-white/20 py-3 text-xs font-bold tracking-widest hover:border-bone"><Wand2 size={14} /> GENERATE ARTWORK WITH AI</button>
          </section>

          {/* RIGHT PROPERTIES */}
          <aside className="bg-charcoal p-4 order-3">
            <p className="text-xs font-bold tracking-[0.2em] mb-4">PROPERTIES</p>
            {selected ? (
              <div className="space-y-5">
                <div>
                  <p className="text-[11px] text-fog tracking-widest mb-2">CONTENT</p>
                  {selected.kind === "image" ? <p className="text-xs text-silver">Uploaded image</p> : (
                    <input value={selected.content} onChange={(e) => update(selected.id, { content: e.target.value })} className="w-full bg-ink border border-white/20 px-3 py-2.5 text-sm outline-none" />
                  )}
                </div>
                <div>
                  <p className="text-[11px] text-fog tracking-widest mb-2">FONT</p>
                  <select value={selected.font} onChange={(e) => update(selected.id, { font: e.target.value })} className="w-full bg-ink border border-white/20 px-3 py-2.5 text-sm outline-none">
                    {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <p className="text-[11px] text-fog tracking-widest mb-2">SIZE · {selected.size}px</p>
                  <input type="range" min={10} max={80} value={selected.size} onChange={(e) => update(selected.id, { size: +e.target.value })} className="w-full" />
                </div>
                <div>
                  <p className="text-[11px] text-fog tracking-widest mb-2">ROTATION · {selected.rot}°</p>
                  <input type="range" min={-180} max={180} value={selected.rot} onChange={(e) => update(selected.id, { rot: +e.target.value })} className="w-full" />
                </div>
                <div>
                  <p className="text-[11px] text-fog tracking-widest mb-2">COLOUR</p>
                  <div className="flex gap-2 flex-wrap">
                    {["#F5F4F0", "#090909", "#B8B8B8", "#777777", "#ffffff"].map((c) => (
                      <button key={c} onClick={() => update(selected.id, { color: c })} className={`w-9 h-9 rounded-full border-2 ${selected.color === c ? "border-bone scale-110" : "border-white/30"}`} style={{ background: c }} aria-label={`Colour ${c}`} />
                    ))}
                    <input type="color" value={selected.color} onChange={(e) => update(selected.id, { color: e.target.value })} className="w-9 h-9 bg-transparent cursor-pointer" aria-label="Custom colour" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[11px] text-fog tracking-widest mb-1">X · {Math.round(selected.x)}</p>
                    <input type="range" min={5} max={95} value={selected.x} onChange={(e) => update(selected.id, { x: +e.target.value })} className="w-full" />
                  </div>
                  <div>
                    <p className="text-[11px] text-fog tracking-widest mb-1">Y · {Math.round(selected.y)}</p>
                    <input type="range" min={5} max={95} value={selected.y} onChange={(e) => update(selected.id, { y: +e.target.value })} className="w-full" />
                  </div>
                </div>
                <button onClick={() => { pushHistory(); setEls(els.filter((x) => x.id !== selected.id)); setSel(null); }} className="w-full border border-red-400/50 text-red-300 py-2.5 text-xs font-bold tracking-widest flex items-center justify-center gap-2"><Trash2 size={14} /> DELETE ELEMENT</button>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-sm text-silver">Select an element on the canvas to edit its properties.</p>
                <p className="text-xs text-fog mt-2">Position, size, rotation, font and colour controls appear here.</p>
              </div>
            )}
            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="text-xs font-bold tracking-[0.2em] mb-2">ORDER SUMMARY</p>
              <div className="text-sm space-y-1.5">
                <div className="flex justify-between"><span className="text-silver">{BASES[base].name}</span><span>{inr(BASES[base].price)}</span></div>
                <div className="flex justify-between"><span className="text-silver">Front elements</span><span>{front.length}</span></div>
                <div className="flex justify-between"><span className="text-silver">Back elements</span><span>{back.length}</span></div>
                <div className="flex justify-between font-bold border-t border-white/10 pt-2"><span>Total</span><span>{inr(BASES[base].price)}</span></div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
