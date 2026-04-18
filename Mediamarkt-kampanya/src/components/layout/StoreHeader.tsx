"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Menu, ChevronRight } from "lucide-react";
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
  const items = useCartStore((state) => state.items);
  const cartCount = items.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/?q=${encodeURIComponent(trimmed)}`);
  };

  const logoSrc = typeof logo === "string" ? logo : logo.src;

  return (
    <header className="w-full">
      {/* Top red bar */}
      <div className="bg-[hsl(var(--header-bg))] text-white">
        <div className="container mx-auto flex items-center gap-4 py-3 px-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0" aria-label="MediaMarkt Startseite">
            <img src={logoSrc} alt="MediaMarkt Saturn" className="h-12 w-auto" />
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
                className="w-full bg-white text-foreground rounded-full pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-white/40"
              />
            </div>
          </form>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label="Warenkorb"
            className="relative bg-white text-foreground rounded-full p-3 hover:bg-secondary transition-colors"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-black px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>

        {/* Nav row */}
        <div className="container mx-auto flex items-center gap-6 px-4 pb-3 overflow-x-auto">
          <button
            type="button"
            className="flex items-center gap-2 bg-white text-foreground rounded-full px-4 py-2 font-semibold text-sm whitespace-nowrap"
          >
            <Menu className="h-4 w-4" />
            Menü
          </button>
          <nav className="flex items-center gap-5 text-sm font-medium whitespace-nowrap">
            {navItems.map((i) => (
              <Link key={i} href="/" className="hover:underline">
                {i}
              </Link>
            ))}
            <span className="opacity-50">|</span>
            {navItems2.map((i) => (
              <Link key={i} href="/" className="hover:underline">
                {i}
              </Link>
            ))}
          </nav>
          <ChevronRight className="h-5 w-5 ml-auto" />
        </div>
      </div>

      {/* Black info bar */}
      <div className="bg-[hsl(var(--topbar-bg))] text-white text-sm">
        <div className="container mx-auto flex items-center justify-around py-3 px-4 gap-6 overflow-x-auto">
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
              -45% extra-Rabatt² auf ausgewählte Produkte - Nur für Mitglieder
            </Link>
          </p>
          <span className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap">
            <span className="h-2 w-2 rounded-full bg-foreground" />
            Endet in 1d 14h 9m
          </span>
        </div>
      </div>
    </header>
  );
}

export default StoreHeader;
