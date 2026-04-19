"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Menu, ChevronRight, ChevronLeft } from "lucide-react";
import logo from "@/assets/logo.png";
import { useCartStore } from "@/storefront/state/cart-store";

const navItems = [
  "Computer & Büro",
  "TV & Audio",
  "Smartphone & Tarife",
  "Haushaltsgroßgeräte",
  "Haushalt & Wohnen",
  "Gaming & VR"
];

const navItems2 = ["Angebote", "OUTLET%", "Refurbished", "Handy mit Vertrag"];

const topLinks = [
  "0% Finanzierung bis zu 18 Monate **",
  "Punkte sammeln",
  "Termin im Markt für Beratung und Services"
];

export function StoreHeader() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    const randomTime = () => {
      const minSeconds = 1 * 24 * 60 * 60;
      const maxSeconds = 5 * 24 * 60 * 60;
      return Math.floor(Math.random() * (maxSeconds - minSeconds + 1)) + minSeconds;
    };

    setTimeLeft(randomTime());

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 3600) return randomTime();
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (seconds: number) => {
    const d = Math.floor(seconds / (24 * 3600));
    const h = Math.floor((seconds % (24 * 3600)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${d}d ${h}h ${m}m ${s}s`;
  };

  const items = useCartStore((state) => state.items);
  const cartCount = items.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const [cartBounce, setCartBounce] = useState(false);
  const prevCartCount = useRef(cartCount);
  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 600);
      return () => clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/?q=${encodeURIComponent(trimmed)}`);
  };

  const logoSrc = typeof logo === "string" ? logo : logo.src;

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 240;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  return (
    <header className="w-full">
      {/* Top red bar */}
      <div className="bg-[hsl(var(--header-bg))] text-white">
        <div className="container mx-auto flex items-center gap-4 py-3 px-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0" aria-label="MediaMarkt Startseite">
            <img 
              src={logoSrc} 
              alt="MediaMarkt Saturn" 
              className="h-9 w-auto object-contain" 
            />
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} role="search" className="flex-1 max-w-3xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Was suchst Du?"
                aria-label="Suche"
                className="w-full bg-white text-foreground rounded-sm pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-white/40"
              />
            </div>
          </form>

          {/* Cart */}
          <Link
            href="/checkout"
            aria-label="Warenkorb"
            className="relative bg-white text-foreground rounded-full p-3 hover:bg-secondary transition-colors"
          >
            <ShoppingCart className={`h-5 w-5 ${cartBounce ? "cart-bounce" : ""}`} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-black px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>

        {/* Nav row */}
        <div className="container mx-auto flex items-center gap-2 px-4 pb-3 relative">
          <button
            type="button"
            className="flex items-center gap-2 bg-white text-foreground rounded-sm px-3 py-1.5 font-bold text-[14px] whitespace-nowrap"
          >
            <Menu className="h-4 w-4" />
            Menü
          </button>

          {/* Scroll Arrows */}
          <div className="flex items-center gap-1 flex-1 min-w-0">
            <button 
              onClick={() => scroll("left")}
              className="p-1 hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
              aria-label="Nach links scrollen"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-x-auto no-scrollbar"
            >
              <nav className="flex items-center gap-4 text-[15px] font-bold whitespace-nowrap py-1">
                {navItems.map((i) => (
                  <Link key={i} href="/" className="hover:underline">
                    {i}
                  </Link>
                ))}
                <span className="opacity-60 text-sm">|</span>
                {navItems2.map((i) => (
                  <Link key={i} href="/" className="hover:underline">
                    {i}
                  </Link>
                ))}
              </nav>
            </div>

            <button 
              onClick={() => scroll("right")}
              className="p-1 hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
              aria-label="Nach rechts scrollen"
            >
              <ChevronRight className="h-5 w-5 opacity-70" />
            </button>
          </div>
        </div>
      </div>

      {/* Black info bar */}
      <div className="bg-[hsl(var(--topbar-bg))] text-white text-[12px]">
        <div className="container mx-auto flex items-center justify-around py-2.5 px-4 gap-4 overflow-x-auto no-scrollbar">
          {topLinks.map((l) => (
            <Link
              key={l}
              href="/"
              className="underline whitespace-nowrap hover:no-underline"
            >
              {l}
            </Link>
          ))}
        </div>
      </div>

      {/* Pink alert */}
      <div className="bg-[hsl(0,100%,97%)] border-b border-border">
        <div className="container mx-auto flex items-center gap-3 px-4 py-3 text-sm">
          <span className="text-xl" aria-hidden>
            🔔
          </span>
          <p className="flex-1 text-center">
            <Link href="/" className="underline font-medium">
              🔥 Bis zu 50% Rabatt auf Top-Produkte – Jetzt zugreifen, solange der Vorrat reicht!
            </Link>
          </p>
          <span className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap">
            <span className="h-2 w-2 rounded-full bg-foreground" />
            Endet in {timeLeft !== null ? formatCountdown(timeLeft) : "..."}
          </span>
        </div>
      </div>
    </header>
  );
}

export default StoreHeader;
