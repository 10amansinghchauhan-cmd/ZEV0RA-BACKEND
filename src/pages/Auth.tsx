import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { img } from "../data";
import { useStore } from "../store";

const inputCls = "w-full bg-transparent border border-white/25 px-4 py-3.5 text-sm outline-none focus:border-bone placeholder:text-fog";
const labelCls = "text-[11px] font-bold tracking-[0.2em] text-silver block mb-2";

function Shell({ title, sub, children, side }: { title: string; sub: string; children: React.ReactNode; side: string }) {
  return (
    <div className="min-h-screen bg-ink grid lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src={img(side, 1200)} alt="ZEVORA editorial" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-ink/50" />
        <div className="absolute bottom-10 left-10">
          <p className="font-display font-black text-4xl">ZEVORA.</p>
          <p className="text-xs tracking-[0.4em] text-silver mt-1">YOU IMAGINE. WE CREATE.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-14">
        <div className="w-full max-w-md">
          <p className="text-xs tracking-[0.35em] text-fog">ZEVORA ACCOUNT</p>
          <h1 className="font-display font-black uppercase text-3xl sm:text-4xl mt-2">{title}</h1>
          <p className="text-sm text-silver mt-2">{sub}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const navigate = useNavigate();
  const { setUser, toast } = useStore();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || pass.length < 6) { setErr("Enter a valid email and a password of 6+ characters."); return; }
    setUser({ name: email.split("@")[0].replace(/^\w/, (c) => c.toUpperCase()), email });
    toast("Welcome back to ZEVORA");
    navigate("/account");
  };

  return (
    <Shell title="WELCOME BACK." sub="Login to your ZEVORA account." side="photo-1529139574466-a303027c1d8b">
      <form onSubmit={submit} className="space-y-5">
        <div><label className={labelCls}>EMAIL OR MOBILE</label><input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" /></div>
        <div>
          <label className={labelCls}>PASSWORD</label>
          <div className="relative">
            <input type={show ? "text" : "password"} value={pass} onChange={(e) => setPass(e.target.value)} className={inputCls + " pr-12"} placeholder="••••••••" />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-silver" aria-label="Toggle password visibility">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </div>
        {err && <p className="text-red-400 text-xs">{err}</p>}
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-silver"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-white" /> Remember me</label>
          <Link to="/forgot" className="underline underline-offset-4 text-silver hover:text-white">Forgot password?</Link>
        </div>
        <button className="w-full bg-bone text-ink py-4 text-sm font-bold tracking-widest">LOGIN</button>
        <button type="button" onClick={() => { setUser({ name: "ZEVORA Member", email: "member@zevora.in" }); toast("Signed in with Google (demo)"); navigate("/account"); }} className="w-full border border-white/25 py-4 text-sm font-semibold tracking-widest">CONTINUE WITH GOOGLE</button>
        <p className="text-sm text-silver text-center">New to ZEVORA? <Link to="/register" className="text-bone underline underline-offset-4">Create account</Link></p>
      </form>
    </Shell>
  );
}

export function Register() {
  const navigate = useNavigate();
  const { setUser, toast } = useStore();
  const [f, setF] = useState({ name: "", email: "", mobile: "", pass: "", confirm: "" });
  const [terms, setTerms] = useState(false);
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.length < 2) return setErr("Please enter your full name.");
    if (!f.email.includes("@")) return setErr("Please enter a valid email.");
    if (f.mobile.length < 10) return setErr("Please enter a valid mobile number.");
    if (f.pass.length < 6) return setErr("Password must be 6+ characters.");
    if (f.pass !== f.confirm) return setErr("Passwords do not match.");
    if (!terms) return setErr("Please accept the terms & conditions.");
    setUser({ name: f.name, email: f.email });
    toast("Account created — verify with OTP");
    navigate("/verify");
  };

  return (
    <Shell title="JOIN ZEVORA." sub="Create your customer account. Staff accounts are created by administrators only." side="photo-1552374196-1ab2a1c593e8">
      <form onSubmit={submit} className="space-y-4">
        <div><label className={labelCls}>FULL NAME</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} placeholder="Your name" /></div>
        <div><label className={labelCls}>EMAIL ADDRESS</label><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={inputCls} placeholder="you@example.com" /></div>
        <div><label className={labelCls}>MOBILE NUMBER</label><input value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} className={inputCls} placeholder="98765 43210" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>PASSWORD</label><input type="password" value={f.pass} onChange={(e) => setF({ ...f, pass: e.target.value })} className={inputCls} placeholder="••••••••" /></div>
          <div><label className={labelCls}>CONFIRM</label><input type="password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} className={inputCls} placeholder="••••••••" /></div>
        </div>
        {err && <p className="text-red-400 text-xs">{err}</p>}
        <label className="flex items-start gap-2 text-xs text-silver"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="accent-white mt-0.5" /> I accept the Terms & Conditions and Privacy Policy.</label>
        <button className="w-full bg-bone text-ink py-4 text-sm font-bold tracking-widest">CREATE ACCOUNT</button>
        <p className="text-sm text-silver text-center">Already have an account? <Link to="/login" className="text-bone underline underline-offset-4">Login</Link></p>
      </form>
    </Shell>
  );
}

export function Verify() {
  const navigate = useNavigate();
  const { toast } = useStore();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.join("").length < 6) return setErr("Enter the 6-digit OTP.");
    toast("Email verified successfully");
    navigate("/account");
  };
  return (
    <Shell title="VERIFY OTP." sub="We sent a 6-digit code to your email & mobile. (Demo: any 6 digits work)" side="photo-1515886657613-9f3515b0c78f">
      <form onSubmit={submit} className="space-y-6">
        <div className="flex gap-2 justify-center">
          {otp.map((d, i) => (
            <input key={i} maxLength={1} value={d} onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); const n = [...otp]; n[i] = v; setOtp(n); (document.getElementById(`otp-${i + 1}`) as HTMLInputElement)?.focus(); }} id={`otp-${i}`} className="w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold bg-transparent border border-white/25 outline-none focus:border-bone" />
          ))}
        </div>
        {err && <p className="text-red-400 text-xs text-center">{err}</p>}
        <button className="w-full bg-bone text-ink py-4 text-sm font-bold tracking-widest">VERIFY & CONTINUE</button>
        <button type="button" onClick={() => toast("New OTP sent (demo)")} className="w-full text-sm text-silver underline underline-offset-4">Resend OTP</button>
      </form>
    </Shell>
  );
}

export function Forgot() {
  const navigate = useNavigate();
  const { toast } = useStore();
  const [email, setEmail] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return toast("Enter a valid email");
    toast("Reset link sent to your email");
    navigate("/reset");
  };
  return (
    <Shell title="FORGOT PASSWORD." sub="Enter your email and we'll send a reset link." side="photo-1520975954732-35dd22299614">
      <form onSubmit={submit} className="space-y-5">
        <div><label className={labelCls}>EMAIL ADDRESS</label><input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" /></div>
        <button className="w-full bg-bone text-ink py-4 text-sm font-bold tracking-widest">SEND RESET LINK</button>
        <p className="text-sm text-silver text-center"><Link to="/login" className="underline underline-offset-4">Back to login</Link></p>
      </form>
    </Shell>
  );
}

export function Reset() {
  const navigate = useNavigate();
  const { toast } = useStore();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (a.length < 6) return toast("Password must be 6+ characters");
    if (a !== b) return toast("Passwords do not match");
    toast("Password reset successfully");
    navigate("/login");
  };
  return (
    <Shell title="RESET PASSWORD." sub="Choose a new password for your account." side="photo-1539109136881-3be0616acf4b">
      <form onSubmit={submit} className="space-y-5">
        <div><label className={labelCls}>NEW PASSWORD</label><input type="password" value={a} onChange={(e) => setA(e.target.value)} className={inputCls} placeholder="••••••••" /></div>
        <div><label className={labelCls}>CONFIRM NEW PASSWORD</label><input type="password" value={b} onChange={(e) => setB(e.target.value)} className={inputCls} placeholder="••••••••" /></div>
        <button className="w-full bg-bone text-ink py-4 text-sm font-bold tracking-widest">RESET PASSWORD</button>
      </form>
    </Shell>
  );
}

export function About() {
  return (
    <div className="bg-ink min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <p className="text-xs tracking-[0.35em] text-fog">ABOUT ZEVORA</p>
        <h1 className="font-display font-black uppercase leading-[0.95] text-5xl sm:text-7xl mt-3">YOU IMAGINE.<br />WE CREATE.</h1>
        <div className="grid lg:grid-cols-2 gap-10 mt-12">
          <img src={img("photo-1441984904996-e0b6ba687e04", 1000)} alt="ZEVORA studio" className="w-full aspect-[4/3] object-cover" />
          <div className="space-y-5 text-silver leading-relaxed">
            <p>ZEVORA is a premium streetwear label and creative technology platform. We believe clothing should carry identity — not just trends. Every ready-made piece is cut from heavyweight, honestly-sourced fabrics. Every custom piece starts as your idea.</p>
            <p>Our studio combines a precision design editor with AI artwork generation, so anyone can create print-ready designs without design software. Our in-house production team prints, finishes and quality-checks every order before it ships.</p>
            <div className="grid grid-cols-3 gap-4 pt-2">
              {[["50K+", "CREATORS"], ["120K+", "ORDERS"], ["4.8★", "RATING"]].map(([n, l]) => (
                <div key={l} className="border border-white/15 p-4 text-center"><p className="font-display font-black text-xl">{n}</p><p className="text-[10px] tracking-widest text-fog mt-1">{l}</p></div>
              ))}
            </div>
            <p className="flex items-center gap-2 text-sm text-bone"><ShieldCheck size={16} /> Public registration creates customer accounts only. Staff & admin access is provisioned internally.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
