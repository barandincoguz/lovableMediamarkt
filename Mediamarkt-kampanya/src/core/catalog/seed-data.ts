export const categorySeed = [
  {
    slug: "television",
    name: "Fernseher",
    description: "OLED-, QLED- und Soundbar-Highlights für die Demo.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/2MeGJj1HkAc2z8Rza27ehr/ef924eb8aaf783472bda23f5cfabd96d/1.png?q=80&w=264",
    sortOrder: 1
  },
  {
    slug: "moviles",
    name: "Smartphones",
    description: "Premium-Geräte mit starken Kampagnenflächen.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/4BytWQBygdxPOp9Qd73wzI/0e2af09199b2754ddee3b1e0cb5c220b/movil.png?q=80&w=264",
    sortOrder: 2
  },
  {
    slug: "portatiles",
    name: "Laptops",
    description: "Ultrabooks und Gaming-Modelle für die Hauptbühne.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/RK3uOSYgWwBQBgraD2mXy/a0d3d518d0b69aadc3110d130305b224/portatil3.png?q=80&w=264",
    sortOrder: 3
  },
  {
    slug: "electrodomesticos",
    name: "Haushaltsgeräte",
    description: "Weiße Ware für die Warenkorb-Simulation.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/740Wi49tWXuJ6awZoPrHjU/e9b6ca28452470782812f5d8e26f8ecc/electro.png?q=80&w=264",
    sortOrder: 4
  },
  {
    slug: "small-appliances",
    name: "Kleingeräte",
    description: "Schnelle Produkte für den Demo-Ablauf.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/1VktOG9JTm3hye23Dpv9bn/8ad14301a9dc56a6fc219bdb6707f106/Proyecto_nuevo__4_.png?q=80&w=264",
    sortOrder: 5
  },
  {
    slug: "gaming",
    name: "Gaming",
    description: "Konsolen und Zubehör für auffällige Produktflächen.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/39zFhu7IxjhKqpmDH09FOx/9c97407e4649b27845e9bb3d0a364c81/image.png?q=80&w=264",
    sortOrder: 6
  }
] as const;

export const productSeed = [
  {
    slug: "samsung-tu85cu7175uxxc",
    sku: "MM-TV-001",
    categorySlug: "television",
    name: "Samsung LED-TV 85 TU85CU7175UXXC",
    description: "UHD 4K, Smart TV, PurColor und adaptiver Klang.",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_104595207?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
    priceInCents: 119900,
    badge: "Eintauschbonus 4€ pro Zoll"
  },
  {
    slug: "lg-oled65c35la",
    sku: "MM-TV-002",
    categorySlug: "television",
    name: "LG OLED-TV 65 OLED65C35LA",
    description: "α9 Gen6 Prozessor und starkes Heimkino-Erlebnis.",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_103917267?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
    priceInCents: 189900,
    badge: "200€ Cashback"
  },
  {
    slug: "iphone-15-pro-max",
    sku: "MM-MOB-001",
    categorySlug: "moviles",
    name: "Apple iPhone 15 Pro Max 256 GB",
    description: "Titan, USB-C und Pro-Kamera für Premium-Kampagnen.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/617JQRRMySEP21Y4tzBjOV/149fe0ce2300f9f1ac360fa69a2f32d5/Apple_Home_-_M_vil.PNG",
    priceInCents: 139900,
    badge: "Top-Seller"
  },
  {
    slug: "galaxy-s24-ultra",
    sku: "MM-MOB-002",
    categorySlug: "moviles",
    name: "Samsung Galaxy S24 Ultra 512 GB",
    description: "Integrierte KI, starker Zoom und schnelles Display.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/4BytWQBygdxPOp9Qd73wzI/0e2af09199b2754ddee3b1e0cb5c220b/movil.png?q=80&w=264",
    priceInCents: 129900,
    badge: "Online reservieren"
  },
  {
    slug: "asus-zenbook-14-oled",
    sku: "MM-LAP-001",
    categorySlug: "portatiles",
    name: "ASUS Zenbook 14 OLED",
    description: "Schlankes Notebook für Produktivität und Präsentation.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/RK3uOSYgWwBQBgraD2mXy/a0d3d518d0b69aadc3110d130305b224/portatil3.png?q=80&w=264",
    priceInCents: 109900,
    badge: "0% Finanzierung"
  },
  {
    slug: "macbook-air-m3",
    sku: "MM-LAP-002",
    categorySlug: "portatiles",
    name: "MacBook Air 13 M3",
    description: "Lange Laufzeit und leichtes Gehäuse für das Demo-Flaggschiff.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/zkuwW2VaxggWlLaBeo3W4/902ebf27b7d7bd496bbf89d2f151a540/standard__4_.jpg",
    priceInCents: 124900,
    badge: "Exklusives Angebot"
  },
  {
    slug: "rowenta-silence-steam-pro",
    sku: "MM-APP-001",
    categorySlug: "small-appliances",
    name: "Rowenta Silence Steam Pro Dampfbügelstation",
    description: "Hohe Leistung und Dauerdampf für das Demo-Sortiment.",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_97329117?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
    priceInCents: 22900,
    badge: "Eintauschbonus -80€"
  },
  {
    slug: "cosori-dual-blaze-chef",
    sku: "MM-APP-002",
    categorySlug: "small-appliances",
    name: "Cosori Dual Blaze Chef Edition Heißluftfritteuse",
    description: "12 Programme und 360 ThermoIQ für die vernetzte Küche.",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_130655708?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
    priceInCents: 15900,
    badge: "Eintauschbonus -25€"
  },
  {
    slug: "lg-gbb62pzggn",
    sku: "MM-HOME-001",
    categorySlug: "electrodomesticos",
    name: "LG Kühl-Gefrierkombination GBB62PZGGN",
    description: "No Frost, DoorCooling+ und optimierter Stauraum.",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_108769390?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
    priceInCents: 59700,
    badge: "Eintauschbonus 1€ pro Kilo"
  },
  {
    slug: "samsung-ww90t534dtw",
    sku: "MM-HOME-002",
    categorySlug: "electrodomesticos",
    name: "Samsung Waschmaschine WW90T534DTW/S3",
    description: "9 kg, WiFi und automatische Dosierung für die Demo.",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_97431881?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
    priceInCents: 44400,
    badge: "Top-Seller"
  },
  {
    slug: "playstation-5-slim",
    sku: "MM-GAME-001",
    categorySlug: "gaming",
    name: "PlayStation 5 Slim",
    description: "Konsole der neuen Generation für hochpreisige Demos.",
    imageUrl:
      "https://cms-images.mmst.eu/osyynfyvlyjc/39zFhu7IxjhKqpmDH09FOx/9c97407e4649b27845e9bb3d0a364c81/image.png?q=80&w=264",
    priceInCents: 54900,
    badge: "Gaming-Bundle"
  },
  {
    slug: "sony-ht-s2000",
    sku: "MM-GAME-002",
    categorySlug: "gaming",
    name: "Sony Soundbar HT-S2000",
    description: "Dolby Atmos und Dual-Subwoofer für das Demo-Setup.",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_106480469?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
    priceInCents: 34900,
    badge: "Eintauschbonus -50€"
  }
] as const;
