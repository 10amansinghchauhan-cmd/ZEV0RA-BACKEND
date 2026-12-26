import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowRight, CheckCircle2, Package, Truck, Home, CreditCard, Wallet, Banknote, Smartphone, Lock } from "lucide-react";
import { inr, ORDERS } from "../data";
import { useStore } from "../store";

export function Cart() {
  const { cart, updateQty, removeFromCart, toast } = useStore();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const subtotal = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  const shipping = subtotal >= 1499 || subtotal === 0 ? 0 : 99;
  const total = subtotal - discount + shipping;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "ZEVORA10") { setDiscount(Math.round(subtotal * 0.1)); toast("ZEVORA10 applied — 10% off"); }
    else if (coupon.trim().toUpperCase() === "FREESHIP") { setDiscount(99); toast("FREESHIP applied"); }
    else toast("Invalid coupon code");
  };

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <p className="text-xs tracking-[0.35em] text-fog">SHOPPING BAG</p>
        <h1 className="font-display font-black uppercase text-4xl sm:text-5xl mt-2">YOUR BAG</h1>
        {cart.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-display font-black text-2xl">YOUR BAG IS EMPTY</p>
            <Link to="/shop" className="inline-block mt-6 bg-bone text-ink px-8 py-4 text-sm font-bold tracking-widest">SHOP COLLECTION</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-8 mt-10">
            <div className="space-y-3">
              {cart.map((c) => (
                <div key={c.key} className="flex gap-4 bg-charcoal p-4">
                  <img src={c.product.image} alt={c.product.name} className="w-24 h-28 object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold">{c.product.name}</p>
                    <p className="text-xs text-silver mt-1">Size {c.size} · <span className="inline-block w-3 h-3 rounded-full align-middle border border-white/30" style={{ background: c.color }} /> {c.custom && <span className="text-bone">· CUSTOM DESIGN</span>}</p>
                    <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
                      <div className="flex items-center border border-white/20">
                        <button onClick={() => updateQty(c.key, c.qty - 1)} className="p-2" aria-label="Decrease"><Minus size={14} /></button>
                        <span className="px-3 text-sm">{c.qty}</span>
                        <button onClick={() => updateQty(c.key, c.qty + 1)} className="p-2" aria-label="Increase"><Plus size={14} /></button>
                      </div>
                      <p className="font-bold">{inr(c.product.price * c.qty)}</p>
                    </div>
                  </div>
                  <div className="flex flex-col justify-between items-end">
                    <button onClick={() => removeFromCart(c.key)} className="text-fog hover:text-white" aria-label="Remove item"><Trash2 size={17} /></button>
                    {c.custom && <button onClick={() => navigate("/customize")} className="text-[10px] tracking-widest underline underline-offset-2 text-silver">EDIT DESIGN</button>}
                  </div>
                </div>
              ))}
            </div>
            <aside className="bg-charcoal p-6 h-fit lg:sticky lg:top-24">
              <p className="font-display font-black tracking-widest mb-4">SUMMARY</p>
              <div className="flex gap-2 mb-5">
                <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="flex-1 min-w-0 bg-ink border border-white/20 px-3 py-3 text-sm outline-none placeholder:text-fog" />
                <button onClick={applyCoupon} className="border border-white/25 px-4 text-xs font-bold tracking-widest">APPLY</button>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-silver">Subtotal</span><span>{inr(subtotal)}</span></div>
                {discount > 0 && <div className="flex justify-between text-bone"><span>Discount</span><span>−{inr(discount)}</span></div>}
                <div className="flex justify-between"><span className="text-silver">Shipping</span><span>{shipping === 0 ? "FREE" : inr(shipping)}</span></div>
                <div className="flex justify-between font-display font-black text-lg border-t border-white/10 pt-3"><span>TOTAL</span><span>{inr(total)}</span></div>
              </div>
              <button onClick={() => navigate("/checkout")} className="w-full bg-bone text-ink py-4 mt-6 text-sm font-bold tracking-widest flex items-center justify-center gap-2">PROCEED TO CHECKOUT <ArrowRight size={16} /></button>
              <p className="text-[11px] text-fog text-center mt-3">Try ZEVORA10 for 10% off (demo).</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export function Checkout() {
  const { cart, clearCart, toast } = useStore();
  const [step, setStep] = useState(1);
  const [pay, setPay] = useState("upi");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [f, setF] = useState({ name: "", email: "", phone: "", addr: "", city: "", pin: "", delivery: "standard" });

  const subtotal = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  const shipping = f.delivery === "express" ? 199 : subtotal >= 1499 ? 0 : 99;
  const total = subtotal + shipping;

  const placeOrder = () => {
    if (!f.name || !f.email.includes("@") || !f.addr) { toast("Please complete contact & address details"); return; }
    setProcessing(true);
    setTimeout(() => { setProcessing(false); setDone(true); clearCart(); }, 1800);
  };

  if (done) {
    return (
      <div className="bg-ink min-h-screen grid place-items-center px-5 py-20">
        <div className="text-center max-w-md">
          <CheckCircle2 size={56} className="mx-auto text-bone" />
          <h1 className="font-display font-black uppercase text-3xl sm:text-4xl mt-5">ORDER CONFIRMED</h1>
          <p className="text-silver text-sm mt-3">Order <span className="text-bone font-semibold">ZV-88413</span> is confirmed. Design verification starts within 24 hours. (Mock order — no real payment was charged.)</p>
          <div className="flex gap-3 justify-center mt-8">
            <Link to="/track" className="bg-bone text-ink px-6 py-3.5 text-xs font-bold tracking-widest">TRACK ORDER</Link>
            <Link to="/shop" className="border border-white/25 px-6 py-3.5 text-xs font-bold tracking-widest">CONTINUE SHOPPING</Link>
          </div>
        </div>
      </div>
    );
  }

  const input = "w-full bg-ink border border-white/20 px-4 py-3 text-sm outline-none focus:border-bone placeholder:text-fog";
  const lbl = "text-[11px] font-bold tracking-widest text-silver block mb-2";

  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <p className="text-xs tracking-[0.35em] text-fog">SECURE CHECKOUT</p>
        <h1 className="font-display font-black uppercase text-4xl sm:text-5xl mt-2">CHECKOUT</h1>
        <div className="flex gap-2 mt-8 mb-8">
          {["CONTACT & ADDRESS", "PAYMENT", "CONFIRM"].map((s, i) => (
            <button key={s} onClick={() => setStep(i + 1)} className={`flex-1 py-3 text-[11px] sm:text-xs font-bold tracking-widest border ${step === i + 1 ? "bg-bone text-ink border-bone" : "border-white/20 text-silver"}`}>{s}</button>
          ))}
        </div>
        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          <div>
            {step === 1 && (
              <div className="bg-charcoal p-5 sm:p-7 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className={lbl}>FULL NAME</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} placeholder="Your name" /></div>
                  <div><label className={lbl}>EMAIL</label><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={input} placeholder="you@example.com" /></div>
                </div>
                <div><label className={lbl}>PHONE</label><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className={input} placeholder="98765 43210" /></div>
                <div><label className={lbl}>SHIPPING ADDRESS</label><input value={f.addr} onChange={(e) => setF({ ...f, addr: e.target.value })} className={input} placeholder="Flat, street, area" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className={lbl}>CITY</label><input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className={input} placeholder="City" /></div>
                  <div><label className={lbl}>PIN CODE</label><input value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value })} className={input} placeholder="560001" /></div>
                </div>
                <label className={lbl}>DELIVERY OPTION</label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button onClick={() => setF({ ...f, delivery: "standard" })} className={`border p-4 text-left ${f.delivery === "standard" ? "border-bone bg-ink" : "border-white/20"}`}>
                    <p className="font-display font-bold text-sm flex items-center gap-2"><Truck size={15} /> STANDARD</p>
                    <p className="text-xs text-silver mt-1">3–5 days · {subtotal >= 1499 ? "FREE" : "₹99"}</p>
                  </button>
                  <button onClick={() => setF({ ...f, delivery: "express" })} className={`border p-4 text-left ${f.delivery === "express" ? "border-bone bg-ink" : "border-white/20"}`}>
                    <p className="font-display font-bold text-sm flex items-center gap-2"><Package size={15} /> EXPRESS</p>
                    <p className="text-xs text-silver mt-1">1–2 days · ₹199</p>
                  </button>
                </div>
                <button onClick={() => setStep(2)} className="w-full bg-bone text-ink py-4 text-sm font-bold tracking-widest">CONTINUE TO PAYMENT</button>
              </div>
            )}
            {step === 2 && (
              <div className="bg-charcoal p-5 sm:p-7">
                <div className="grid sm:grid-cols-2 gap-3 mb-6">
                  {[
                    { id: "upi", label: "UPI", icon: Smartphone, desc: "GPay, PhonePe, Paytm" },
                    { id: "card", label: "CARD", icon: CreditCard, desc: "Visa, Mastercard, RuPay" },
                    { id: "netbanking", label: "NET BANKING", icon: Banknote, desc: "All major banks" },
                    { id: "wallet", label: "WALLETS", icon: Wallet, desc: "Paytm, Amazon Pay" },
                    { id: "cod", label: "CASH ON DELIVERY", icon: Home, desc: "Pay at your door" },
                  ].map((m) => (
                    <button key={m.id} onClick={() => setPay(m.id)} className={`border p-4 text-left ${pay === m.id ? "border-bone bg-ink" : "border-white/20"}`}>
                      <p className="font-display font-bold text-sm flex items-center gap-2"><m.icon size={16} /> {m.label}</p>
                      <p className="text-xs text-silver mt-1">{m.desc}</p>
                    </button>
                  ))}
                </div>
                {pay === "upi" && <input placeholder="yourname@upi" className={input} />}
                {pay === "card" && (
                  <div className="space-y-3">
                    <input placeholder="Card number" className={input} />
                    <div className="grid grid-cols-2 gap-3"><input placeholder="MM / YY" className={input} /><input placeholder="CVV" type="password" className={input} /></div>
                  </div>
                )}
                {pay === "netbanking" && <select className={input}><option>Select your bank</option><option>HDFC</option><option>SBI</option><option>ICICI</option></select>}
                {pay === "wallet" && <input placeholder="Wallet mobile number" className={input} />}
                {pay === "cod" && <p className="text-sm text-silver">Pay in cash or UPI when your order arrives. COD fee ₹49 applies.</p>}
                <p className="text-[11px] text-fog mt-4 flex items-center gap-1.5"><Lock size={12} /> Mock payment UI — Razorpay integration ready. No real charge occurs.</p>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(1)} className="border border-white/25 px-6 py-4 text-xs font-bold tracking-widest">BACK</button>
                  <button onClick={() => setStep(3)} className="flex-1 bg-bone text-ink py-4 text-sm font-bold tracking-widest">REVIEW ORDER</button>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="bg-charcoal p-5 sm:p-7">
                <p className="font-display font-bold mb-4">REVIEW & CONFIRM</p>
                <div className="text-sm space-y-2 border border-white/15 p-4">
                  <p><span className="text-fog">Deliver to:</span> {f.name || "—"}, {f.addr || "—"}, {f.city} {f.pin}</p>
                  <p><span className="text-fog">Payment:</span> {pay.toUpperCase()} · <span className="text-fog">Delivery:</span> {f.delivery.toUpperCase()}</p>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(2)} className="border border-white/25 px-6 py-4 text-xs font-bold tracking-widest">BACK</button>
                  <button onClick={placeOrder} disabled={processing} className="flex-1 bg-bone text-ink py-4 text-sm font-bold tracking-widest disabled:opacity-60">
                    {processing ? "PROCESSING…" : `PLACE ORDER · ${inr(total)}`}
                  </button>
                </div>
              </div>
            )}
          </div>
          <aside className="bg-charcoal p-6 h-fit lg:sticky lg:top-24">
            <p className="font-display font-black tracking-widest mb-4">ORDER SUMMARY</p>
            {cart.length === 0 && <p className="text-sm text-silver">Your bag is empty. <Link to="/shop" className="underline">Shop now</Link></p>}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.map((c) => (
                <div key={c.key} className="flex gap-3 items-center">
                  <img src={c.product.image} alt="" className="w-12 h-14 object-cover" />
                  <div className="flex-1 min-w-0"><p className="text-xs font-semibold truncate">{c.product.name}</p><p className="text-[11px] text-silver">Size {c.size} × {c.qty}</p></div>
                  <p className="text-xs font-semibold">{inr(c.product.price * c.qty)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-sm border-t border-white/10 pt-4 mt-4">
              <div className="flex justify-between"><span className="text-silver">Subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-silver">Shipping</span><span>{shipping === 0 ? "FREE" : inr(shipping)}</span></div>
              <div className="flex justify-between font-display font-black text-lg"><span>TOTAL</span><span>{inr(total)}</span></div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function Tracking() {
  const [id, setId] = useState("ZV-88412");
  const order = ORDERS.find((o) => o.id.toLowerCase() === id.toLowerCase()) || ORDERS[0];
  const stages = ["Order Confirmed", "Design Verification", "Production Started", "Quality Check", "Packed", "Shipped", "Delivered"];
  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <p className="text-xs tracking-[0.35em] text-fog">ORDER TRACKING</p>
        <h1 className="font-display font-black uppercase text-4xl sm:text-5xl mt-2">TRACK YOUR ORDER</h1>
        <div className="flex gap-2 mt-8">
          <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter Order ID e.g. ZV-88412" className="flex-1 min-w-0 bg-charcoal border border-white/20 px-4 py-3.5 text-sm outline-none focus:border-bone placeholder:text-fog" />
          <button className="bg-bone text-ink px-6 text-xs font-bold tracking-widest shrink-0">TRACK</button>
        </div>
        <div className="bg-charcoal p-5 sm:p-7 mt-6">
          <div className="flex flex-wrap items-center gap-4">
            <img src={order.image} alt="" className="w-20 h-24 object-cover" />
            <div className="flex-1 min-w-[180px]">
              <p className="font-display font-black text-xl">{order.id}</p>
              <p className="text-sm text-silver">{order.items}</p>
              <p className="text-xs text-fog mt-1">Ordered {order.date} · Tracking {order.tracking}</p>
            </div>
            <div className="text-right">
              <p className="font-bold">{inr(order.total)}</p>
              <p className="text-xs text-silver">ETA: {order.eta}</p>
            </div>
          </div>
          <div className="mt-8">
            {stages.map((s, i) => {
              const state = i < order.stage ? "done" : i === order.stage ? "current" : "todo";
              return (
                <div key={s} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className={`w-8 h-8 rounded-full grid place-items-center text-xs font-bold border-2 shrink-0 ${state === "done" ? "bg-bone text-ink border-bone" : state === "current" ? "border-bone text-bone" : "border-white/20 text-fog"}`}>
                      {state === "done" ? "✓" : i + 1}
                    </span>
                    {i < stages.length - 1 && <span className={`w-0.5 h-10 ${i < order.stage ? "bg-bone" : "bg-white/15"}`} />}
                  </div>
                  <div className="pb-8">
                    <p className={`font-display font-bold text-sm ${state === "todo" ? "text-fog" : ""}`}>{s.toUpperCase()}</p>
                    <p className="text-xs text-silver mt-0.5">{state === "current" ? "In progress — updated 2h ago" : state === "done" ? "Completed" : "Pending"}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-fog">Shipping: Bengaluru → {order.id.includes("88412") ? "Mumbai" : "Delhi"} · Courier: ZEVORA Express</p>
        </div>
      </div>
    </div>
  );
}
