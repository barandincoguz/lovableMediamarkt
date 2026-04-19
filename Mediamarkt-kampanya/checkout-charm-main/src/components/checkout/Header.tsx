import { Search, User, Heart, ShoppingCart, MapPin, Menu } from "lucide-react";

export const Header = ({ itemCount }: { itemCount: number }) => {
  return (
    <header className="border-b border-mm-border bg-card">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-4 sm:gap-6">
        <button aria-label="Menü" className="lg:hidden p-1">
          <Menu className="w-6 h-6" strokeWidth={2} />
        </button>

        {/* Logo */}
        <a href="/" className="flex-shrink-0">
          <div className="bg-mm-red text-mm-red-foreground font-extrabold text-lg sm:text-xl px-3 py-1.5 rounded-sm tracking-tight">
            MediaMarkt
          </div>
        </a>

        {/* Search */}
        <div className="hidden md:flex flex-1 max-w-2xl">
          <div className="flex w-full border-2 border-mm-text rounded-sm overflow-hidden">
            <input
              type="text"
              placeholder="Wonach suchst du?"
              className="flex-1 px-4 py-2 text-sm outline-none bg-card"
            />
            <button className="bg-mm-text px-4 flex items-center justify-center" aria-label="Suchen">
              <Search className="w-5 h-5 text-mm-red-foreground" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Right icons */}
        <div className="flex items-center gap-4 sm:gap-6 ml-auto text-mm-text">
          <button className="hidden sm:flex items-center gap-1.5 text-xs">
            <MapPin className="w-5 h-5" strokeWidth={1.75} />
            <span className="hidden lg:inline">Markt finden</span>
          </button>
          <button className="flex items-center gap-1.5 text-xs">
            <User className="w-5 h-5" strokeWidth={1.75} />
            <span className="hidden lg:inline">Mein Konto</span>
          </button>
          <button className="hidden sm:flex items-center gap-1.5 text-xs">
            <Heart className="w-5 h-5" strokeWidth={1.75} />
            <span className="hidden lg:inline">Merkliste</span>
          </button>
          <button className="relative flex items-center gap-1.5 text-xs">
            <ShoppingCart className="w-5 h-5" strokeWidth={1.75} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-mm-red text-mm-red-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
            <span className="hidden lg:inline">Warenkorb</span>
          </button>
        </div>
      </div>
    </header>
  );
};
