import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Home as HomeIcon, ShoppingBag, PenTool, Sparkles, User } from "lucide-react";
import { Header, Footer, Toasts, CartDrawer, SearchOverlay } from "./components";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Studio from "./pages/Studio";
import AIStudio from "./pages/AIStudio";
import Community from "./pages/Community";
import { Login, Register, Verify, Forgot, Reset, About } from "./pages/Auth";
import Account from "./pages/Account";
import { Cart, Checkout, Tracking } from "./pages/CartCheckout";
import Admin from "./pages/Admin";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [pathname]);
  return null;
}

const MOBILE_NAV = [
  { to: "/", label: "HOME", icon: HomeIcon },
  { to: "/shop", label: "SHOP", icon: ShoppingBag },
  { to: "/customize", label: "CREATE", icon: PenTool },
  { to: "/ai-studio", label: "AI", icon: Sparkles },
  { to: "/account", label: "ACCOUNT", icon: User },
];

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-ink text-bone min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pb-16 lg:pb-0">
        <motion.div key={useLocation().pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          {children}
        </motion.div>
      </main>
      <Footer />
      <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-ink/97 backdrop-blur border-t border-white/10 grid grid-cols-5">
        {MOBILE_NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[9px] font-bold tracking-widest ${isActive ? "text-bone" : "text-fog"}`}>
            <n.icon size={19} />
            {n.label}
          </NavLink>
        ))}
      </nav>
      <CartDrawer />
      <SearchOverlay />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Shell><Home /></Shell>} />
        <Route path="/shop" element={<Shell><Shop /></Shell>} />
        <Route path="/product/:id" element={<Shell><Product /></Shell>} />
        <Route path="/customize" element={<Shell><Studio /></Shell>} />
        <Route path="/ai-studio" element={<Shell><AIStudio /></Shell>} />
        <Route path="/community" element={<Shell><Community /></Shell>} />
        <Route path="/about" element={<Shell><About /></Shell>} />
        <Route path="/login" element={<Shell><Login /></Shell>} />
        <Route path="/register" element={<Shell><Register /></Shell>} />
        <Route path="/verify" element={<Shell><Verify /></Shell>} />
        <Route path="/forgot" element={<Shell><Forgot /></Shell>} />
        <Route path="/reset" element={<Shell><Reset /></Shell>} />
        <Route path="/account" element={<Shell><Account /></Shell>} />
        <Route path="/account/:tab" element={<Shell><Account /></Shell>} />
        <Route path="/cart" element={<Shell><Cart /></Shell>} />
        <Route path="/checkout" element={<Shell><Checkout /></Shell>} />
        <Route path="/track" element={<Shell><Tracking /></Shell>} />
        <Route path="/admin" element={<Shell><Admin /></Shell>} />
        <Route path="*" element={<Shell><div className="min-h-[60vh] grid place-items-center px-5 text-center"><div><p className="font-display font-black text-5xl">404</p><p className="text-silver mt-2">This page doesn't exist. Head back to the store.</p></div></div></Shell>} />
      </Routes>
    </BrowserRouter>
  );
}
