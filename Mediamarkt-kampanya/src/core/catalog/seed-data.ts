const categoryVisuals = {
  television:
    "https://cms-images.mmst.eu/osyynfyvlyjc/2MeGJj1HkAc2z8Rza27ehr/ef924eb8aaf783472bda23f5cfabd96d/1.png?q=80&w=264",
  moviles:
    "https://cms-images.mmst.eu/osyynfyvlyjc/4BytWQBygdxPOp9Qd73wzI/0e2af09199b2754ddee3b1e0cb5c220b/movil.png?q=80&w=264",
  portatiles:
    "https://cms-images.mmst.eu/osyynfyvlyjc/RK3uOSYgWwBQBgraD2mXy/a0d3d518d0b69aadc3110d130305b224/portatil3.png?q=80&w=264",
  electrodomesticos:
    "https://cms-images.mmst.eu/osyynfyvlyjc/740Wi49tWXuJ6awZoPrHjU/e9b6ca28452470782812f5d8e26f8ecc/electro.png?q=80&w=264",
  "small-appliances":
    "https://cms-images.mmst.eu/osyynfyvlyjc/1VktOG9JTm3hye23Dpv9bn/8ad14301a9dc56a6fc219bdb6707f106/Proyecto_nuevo__4_.png?q=80&w=264",
  gaming:
    "https://cms-images.mmst.eu/osyynfyvlyjc/39zFhu7IxjhKqpmDH09FOx/9c97407e4649b27845e9bb3d0a364c81/image.png?q=80&w=264"
} as const;

const productVisuals = {
  samsungTv:
    "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_104595207?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
  lgTv:
    "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_103917267?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
  iphone:
    "https://cms-images.mmst.eu/osyynfyvlyjc/617JQRRMySEP21Y4tzBjOV/149fe0ce2300f9f1ac360fa69a2f32d5/Apple_Home_-_M_vil.PNG",
  galaxy:
    "https://cms-images.mmst.eu/osyynfyvlyjc/4BytWQBygdxPOp9Qd73wzI/0e2af09199b2754ddee3b1e0cb5c220b/movil.png?q=80&w=264",
  asusLaptop:
    "https://cms-images.mmst.eu/osyynfyvlyjc/RK3uOSYgWwBQBgraD2mXy/a0d3d518d0b69aadc3110d130305b224/portatil3.png?q=80&w=264",
  macbook:
    "https://cms-images.mmst.eu/osyynfyvlyjc/zkuwW2VaxggWlLaBeo3W4/902ebf27b7d7bd496bbf89d2f151a540/standard__4_.jpg",
  rowenta:
    "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_97329117?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
  cosori:
    "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_130655708?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
  lgFridge:
    "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_108769390?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
  samsungWasher:
    "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_97431881?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190",
  ps5:
    "https://cms-images.mmst.eu/osyynfyvlyjc/39zFhu7IxjhKqpmDH09FOx/9c97407e4649b27845e9bb3d0a364c81/image.png?q=80&w=264",
  sonySoundbar:
    "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_106480469?x=280&y=190&format=jpg&quality=80&sp=yes&strip=yes&trim&ex=280&ey=190&align=center&resizesource&unsharp=1.5x1+0.7+0.02&cox=0&coy=0&cdx=280&cdy=190"
} as const;

const gallery = (...images: string[]) => Array.from(new Set(images));

export const categorySeed = [
  {
    slug: "television",
    name: "Fernseher",
    description: "OLED-, QLED- und Soundbar-Highlights.",
    imageUrl: categoryVisuals.television,
    sortOrder: 1
  },
  {
    slug: "moviles",
    name: "Smartphones",
    description: "Premium-Geräte mit starken Kampagnenflächen.",
    imageUrl: categoryVisuals.moviles,
    sortOrder: 2
  },
  {
    slug: "portatiles",
    name: "Laptops",
    description: "Ultrabooks und Gaming-Modelle.",
    imageUrl: categoryVisuals.portatiles,
    sortOrder: 3
  },
  {
    slug: "electrodomesticos",
    name: "Haushaltsgeräte",
    description: "Weiße Ware für den Haushalt.",
    imageUrl: categoryVisuals.electrodomesticos,
    sortOrder: 4
  },
  {
    slug: "small-appliances",
    name: "Kleingeräte",
    description: "Praktische Helfer für den Alltag.",
    imageUrl: categoryVisuals["small-appliances"],
    sortOrder: 5
  },
  {
    slug: "gaming",
    name: "Gaming",
    description: "Konsolen und Zubehör für Gaming-Enthusiasten.",
    imageUrl: categoryVisuals.gaming,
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
    imageUrl: productVisuals.samsungTv,
    galleryImages: gallery(productVisuals.samsungTv, productVisuals.lgTv, categoryVisuals.television),
    priceInCents: 119900,
    badge: "Eintauschbonus 4€ pro Zoll"
  },
  {
    slug: "lg-oled65c35la",
    sku: "MM-TV-002",
    categorySlug: "television",
    name: "LG OLED-TV 65 OLED65C35LA",
    description: "α9 Gen6 Prozessor und starkes Heimkino-Erlebnis.",
    imageUrl: productVisuals.lgTv,
    galleryImages: gallery(productVisuals.lgTv, productVisuals.samsungTv, categoryVisuals.television),
    priceInCents: 189900,
    badge: "200€ Cashback"
  },
  {
    slug: "sony-bravia-7-75-xr70",
    sku: "MM-TV-003",
    categorySlug: "television",
    name: "Sony BRAVIA 7 75\" XR70 Mini LED",
    description: "Mini-LED Kontrast, XR Prozessor und starke Gaming-Performance.",
    imageUrl: categoryVisuals.television,
    galleryImages: gallery(categoryVisuals.television, productVisuals.samsungTv, productVisuals.lgTv),
    priceInCents: 219900,
    badge: "Cinema Week"
  },
  {
    slug: "philips-oled809-65",
    sku: "MM-TV-004",
    categorySlug: "television",
    name: "Philips OLED809 65\" Ambilight TV",
    description: "Vierseitiges Ambilight und OLED-Kontrast für Premium-Heimkino.",
    imageUrl: productVisuals.lgTv,
    galleryImages: gallery(productVisuals.lgTv, categoryVisuals.television, productVisuals.samsungTv),
    priceInCents: 199900,
    badge: null
  },
  {
    slug: "iphone-15-pro-max",
    sku: "MM-MOB-001",
    categorySlug: "moviles",
    name: "Apple iPhone 15 Pro Max 256 GB",
    description: "Titan, USB-C und Pro-Kamera için Premium-Kampagnen.",
    imageUrl: productVisuals.iphone,
    galleryImages: gallery(productVisuals.iphone, productVisuals.galaxy, categoryVisuals.moviles),
    priceInCents: 139900,
    badge: "Top-Seller"
  },
  {
    slug: "galaxy-s24-ultra",
    sku: "MM-MOB-002",
    categorySlug: "moviles",
    name: "Samsung Galaxy S24 Ultra 512 GB",
    description: "Integrierte KI, starker Zoom und schnelles Display.",
    imageUrl: productVisuals.galaxy,
    galleryImages: gallery(productVisuals.galaxy, productVisuals.iphone, categoryVisuals.moviles),
    priceInCents: 129900,
    badge: "Online reservieren"
  },
  {
    slug: "google-pixel-9-pro",
    sku: "MM-MOB-003",
    categorySlug: "moviles",
    name: "Google Pixel 9 Pro 256 GB",
    description: "KI-gestützte Kamera, Titan-Design und pures Android-Erlebnis.",
    imageUrl: categoryVisuals.moviles,
    galleryImages: gallery(categoryVisuals.moviles, productVisuals.iphone, productVisuals.galaxy),
    priceInCents: 109900,
    badge: "Neu"
  },
  {
    slug: "xiaomi-14t-pro",
    sku: "MM-MOB-004",
    categorySlug: "moviles",
    name: "Xiaomi 14T Pro 512 GB",
    description: "Leica-Optik, ultraschnelles Laden und starkes AMOLED-Display.",
    imageUrl: productVisuals.galaxy,
    galleryImages: gallery(productVisuals.galaxy, categoryVisuals.moviles, productVisuals.iphone),
    priceInCents: 89900,
    badge: null
  },
  {
    slug: "asus-zenbook-14-oled",
    sku: "MM-LAP-001",
    categorySlug: "portatiles",
    name: "ASUS Zenbook 14 OLED",
    description: "Schlankes Notebook für Produktivität und Präsentation.",
    imageUrl: productVisuals.asusLaptop,
    galleryImages: gallery(productVisuals.asusLaptop, productVisuals.macbook, categoryVisuals.portatiles),
    priceInCents: 109900,
    badge: "0% Finanzierung"
  },
  {
    slug: "macbook-air-m3",
    sku: "MM-LAP-002",
    categorySlug: "portatiles",
    name: "MacBook Air 13 M3",
    description: "Lange Laufzeit und leichtes Gehäuse.",
    imageUrl: productVisuals.macbook,
    galleryImages: gallery(productVisuals.macbook, productVisuals.asusLaptop, categoryVisuals.portatiles),
    priceInCents: 124900,
    badge: "Exklusives Angebot"
  },
  {
    slug: "lenovo-yoga-pro-7",
    sku: "MM-LAP-003",
    categorySlug: "portatiles",
    name: "Lenovo Yoga Pro 7 14\"",
    description: "Kreativ-Notebook mit hochauflösendem Display und Aluminium-Body.",
    imageUrl: categoryVisuals.portatiles,
    galleryImages: gallery(categoryVisuals.portatiles, productVisuals.asusLaptop, productVisuals.macbook),
    priceInCents: 149900,
    badge: "Creator Choice"
  },
  {
    slug: "hp-omen-16-ryzen-9",
    sku: "MM-LAP-004",
    categorySlug: "portatiles",
    name: "HP OMEN 16 Ryzen 9 RTX 4070",
    description: "Gaming-Laptop mit QHD-Display, RTX-Grafik und starker Kühlung.",
    imageUrl: productVisuals.asusLaptop,
    galleryImages: gallery(productVisuals.asusLaptop, categoryVisuals.portatiles, productVisuals.macbook),
    priceInCents: 189900,
    badge: "Gaming Deal"
  },
  {
    slug: "rowenta-silence-steam-pro",
    sku: "MM-APP-001",
    categorySlug: "small-appliances",
    name: "Rowenta Silence Steam Pro Dampfbügelstation",
    description: "Hohe Leistung und Dauerdampf.",
    imageUrl: productVisuals.rowenta,
    galleryImages: gallery(productVisuals.rowenta, productVisuals.cosori, categoryVisuals["small-appliances"]),
    priceInCents: 22900,
    badge: "Eintauschbonus -80€"
  },
  {
    slug: "cosori-dual-blaze-chef",
    sku: "MM-APP-002",
    categorySlug: "small-appliances",
    name: "Cosori Dual Blaze Chef Edition Heißluftfritteuse",
    description: "12 Programme und 360 ThermoIQ für die vernetzte Küche.",
    imageUrl: productVisuals.cosori,
    galleryImages: gallery(productVisuals.cosori, productVisuals.rowenta, categoryVisuals["small-appliances"]),
    priceInCents: 15900,
    badge: "Eintauschbonus -25€"
  },
  {
    slug: "dyson-v15-detect-absolute",
    sku: "MM-APP-003",
    categorySlug: "small-appliances",
    name: "Dyson V15 Detect Absolute",
    description: "Kabelloser Staubsauger mit Laser Slim Fluffy Bodendüse.",
    imageUrl: categoryVisuals["small-appliances"],
    galleryImages: gallery(categoryVisuals["small-appliances"], productVisuals.rowenta, productVisuals.cosori),
    priceInCents: 69900,
    badge: "Premium Reinigung"
  },
  {
    slug: "ninja-creami-deluxe",
    sku: "MM-APP-004",
    categorySlug: "small-appliances",
    name: "Ninja Creami Deluxe NC501EU",
    description: "Eis, Frozen Drinks und Sorbets mit 11 One-Touch Programmen.",
    imageUrl: productVisuals.cosori,
    galleryImages: gallery(productVisuals.cosori, categoryVisuals["small-appliances"], productVisuals.rowenta),
    priceInCents: 24900,
    badge: null
  },
  {
    slug: "lg-gbb62pzggn",
    sku: "MM-HOME-001",
    categorySlug: "electrodomesticos",
    name: "LG Kühl-Gefrierkombination GBB62PZGGN",
    description: "No Frost, DoorCooling+ und optimierter Stauraum.",
    imageUrl: productVisuals.lgFridge,
    galleryImages: gallery(productVisuals.lgFridge, productVisuals.samsungWasher, categoryVisuals.electrodomesticos),
    priceInCents: 59700,
    badge: "Eintauschbonus 1€ pro Kilo"
  },
  {
    slug: "samsung-ww90t534dtw",
    sku: "MM-HOME-002",
    categorySlug: "electrodomesticos",
    name: "Samsung Waschmaschine WW90T534DTW/S3",
    description: "9 kg, WiFi und automatische Dosierung.",
    imageUrl: productVisuals.samsungWasher,
    galleryImages: gallery(productVisuals.samsungWasher, productVisuals.lgFridge, categoryVisuals.electrodomesticos),
    priceInCents: 44400,
    badge: "Top-Seller"
  },
  {
    slug: "bosch-serie-6-geschirrspuler",
    sku: "MM-HOME-003",
    categorySlug: "electrodomesticos",
    name: "Bosch Serie 6 Geschirrspüler",
    description: "Home Connect, Extra Trocknen und leiser EcoSilence Drive.",
    imageUrl: categoryVisuals.electrodomesticos,
    galleryImages: gallery(categoryVisuals.electrodomesticos, productVisuals.lgFridge, productVisuals.samsungWasher),
    priceInCents: 67900,
    badge: "Haushaltsdeal"
  },
  {
    slug: "siemens-iq700-trockner",
    sku: "MM-HOME-004",
    categorySlug: "electrodomesticos",
    name: "Siemens iQ700 Wärmepumpentrockner",
    description: "AutoDry, smartFinish und besonders energieeffizient im Alltag.",
    imageUrl: productVisuals.samsungWasher,
    galleryImages: gallery(productVisuals.samsungWasher, categoryVisuals.electrodomesticos, productVisuals.lgFridge),
    priceInCents: 79900,
    badge: null
  },
  {
    slug: "playstation-5-slim",
    sku: "MM-GAME-001",
    categorySlug: "gaming",
    name: "PlayStation 5 Slim",
    description: "Konsole der neuen Generation.",
    imageUrl: productVisuals.ps5,
    galleryImages: gallery(productVisuals.ps5, productVisuals.sonySoundbar, categoryVisuals.gaming),
    priceInCents: 54900,
    badge: "Gaming-Bundle"
  },
  {
    slug: "sony-ht-s2000",
    sku: "MM-GAME-002",
    categorySlug: "gaming",
    name: "Sony Soundbar HT-S2000",
    description: "Dolby Atmos und Dual-Subwoofer.",
    imageUrl: productVisuals.sonySoundbar,
    galleryImages: gallery(productVisuals.sonySoundbar, productVisuals.ps5, categoryVisuals.gaming),
    priceInCents: 34900,
    badge: "Eintauschbonus -50€"
  },
  {
    slug: "nintendo-switch-oled",
    sku: "MM-GAME-003",
    categorySlug: "gaming",
    name: "Nintendo Switch OLED Weiß",
    description: "Handheld- und TV-Gaming mit OLED-Display und flexiblem Standfuß.",
    imageUrl: categoryVisuals.gaming,
    galleryImages: gallery(categoryVisuals.gaming, productVisuals.ps5, productVisuals.sonySoundbar),
    priceInCents: 31900,
    badge: "Family Favorite"
  },
  {
    slug: "meta-quest-3-512-gb",
    sku: "MM-GAME-004",
    categorySlug: "gaming",
    name: "Meta Quest 3 512 GB",
    description: "Mixed-Reality Headset mit starkem Chip und immersiven Erlebnissen.",
    imageUrl: productVisuals.ps5,
    galleryImages: gallery(productVisuals.ps5, categoryVisuals.gaming, productVisuals.sonySoundbar),
    priceInCents: 64900,
    badge: "VR Highlight"
  }
] as const;
