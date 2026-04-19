# Master Architecture Extraction

Resolved Next.js project root:
`/Users/barandincoguz/Desktop/Mediamarkt-proje/Mediamarkt-kampanya`

## 1. Master Project Structure

### Tree-equivalent deep inventory of `src` and `prisma`
Native `tree` is not installed in this environment. Deep inventory below was generated from `find`/`sort` with `node_modules`, `.next`, and `.git` excluded.

```text
prisma
prisma/dev.db
prisma/prisma
prisma/prisma/dev.db
prisma/schema.prisma
prisma/seed.ts
src
src/.DS_Store
src/app
src/app/.DS_Store
src/app/api
src/app/api/catalog
src/app/api/catalog/route.ts
src/app/api/checkout-sessions
src/app/api/checkout-sessions/[slug]
src/app/api/checkout-sessions/[slug]/route.ts
src/app/api/checkout-sessions/[slug]/steps
src/app/api/checkout-sessions/[slug]/steps/[stepKey]
src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit
src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts
src/app/api/checkout-sessions/route.ts
src/app/api/panel
src/app/api/panel/auth
src/app/api/panel/auth/login
src/app/api/panel/auth/login/route.ts
src/app/api/panel/auth/logout
src/app/api/panel/auth/logout/route.ts
src/app/api/panel/sessions
src/app/api/panel/sessions/[slug]
src/app/api/panel/sessions/[slug]/commands
src/app/api/panel/sessions/[slug]/commands/route.ts
src/app/api/panel/sessions/route.ts
src/app/api/products
src/app/api/products/[slug]
src/app/api/products/[slug]/route.ts
src/app/cart
src/app/cart/page.tsx
src/app/checkout
src/app/checkout/[slug]
src/app/checkout/[slug]/page.tsx
src/app/checkout/page.tsx
src/app/error.module.scss
src/app/error.tsx
src/app/global-error.tsx
src/app/layout.tsx
src/app/not-found.tsx
src/app/page.module.scss
src/app/page.tsx
src/app/panel
src/app/panel/page.tsx
src/app/panel-login
src/app/panel-login/page.tsx
src/app/products
src/app/products/[slug]
src/app/products/[slug]/page.module.scss
src/app/products/[slug]/page.tsx
src/assets
src/assets/icons
src/assets/icons/google.png
src/assets/logo-red.png
src/assets/logo.png
src/assets/mailbox.png
src/assets/mms-logo.svg
src/assets/successRegister.png
src/components
src/components/.DS_Store
src/components/Card
src/components/Card/index.tsx
src/components/Card/styles.module.scss
src/components/CarouselBaner
src/components/CarouselBaner/index.tsx
src/components/CarouselBaner/styles.module.scss
src/components/Footer
src/components/Footer/index.tsx
src/components/Footer/styles.module.scss
src/components/ProductCategories
src/components/ProductCategories/ProductCategories.tsx
src/components/ProductCategories/styles.module.scss
src/components/TopDown
src/components/TopDown/index.tsx
src/components/TopDown/styles.module.scss
src/components/auth
src/components/auth/PanelLoginForm.module.scss
src/components/auth/PanelLoginForm.tsx
src/components/cart
src/components/cart/CartClient.module.scss
src/components/cart/CartClient.tsx
src/components/catalog
src/components/catalog/ProductCardTw.tsx
src/components/catalog/ProductDetailClient.module.scss
src/components/catalog/ProductDetailClient.tsx
src/components/catalog/ProductRail.module.scss
src/components/catalog/ProductRail.tsx
src/components/catalog/ProductSectionTw.tsx
src/components/checkout
src/components/checkout/CheckoutExperience.module.scss
src/components/checkout/CheckoutExperience.tsx
src/components/checkout/CheckoutLauncher.module.scss
src/components/checkout/CheckoutLauncher.tsx
src/components/checkout/lovable
src/components/checkout/lovable/CartItem.tsx
src/components/checkout/lovable/EmptyCart.tsx
src/components/checkout/lovable/Header.tsx
src/components/checkout/lovable/OrderSummary.tsx
src/components/layout
src/components/layout/CheckoutHeader.tsx
src/components/layout/SiteFooter.tsx
src/components/layout/StoreHeader.tsx
src/components/panel
src/components/panel/PanelDashboard.module.scss
src/components/panel/PanelDashboard.tsx
src/components/ui
src/components/ui/accordion.tsx
src/components/ui/alert-dialog.tsx
src/components/ui/alert.tsx
src/components/ui/aspect-ratio.tsx
src/components/ui/avatar.tsx
src/components/ui/badge.tsx
src/components/ui/breadcrumb.tsx
src/components/ui/button.tsx
src/components/ui/calendar.tsx
src/components/ui/card.tsx
src/components/ui/carousel.tsx
src/components/ui/chart.tsx
src/components/ui/checkbox.tsx
src/components/ui/collapsible.tsx
src/components/ui/command.tsx
src/components/ui/context-menu.tsx
src/components/ui/dialog.tsx
src/components/ui/drawer.tsx
src/components/ui/dropdown-menu.tsx
src/components/ui/form.tsx
src/components/ui/hover-card.tsx
src/components/ui/input-otp.tsx
src/components/ui/input.tsx
src/components/ui/label.tsx
src/components/ui/lovable
src/components/ui/menubar.tsx
src/components/ui/navigation-menu.tsx
src/components/ui/pagination.tsx
src/components/ui/popover.tsx
src/components/ui/progress.tsx
src/components/ui/radio-group.tsx
src/components/ui/resizable.tsx
src/components/ui/scroll-area.tsx
src/components/ui/select.tsx
src/components/ui/separator.tsx
src/components/ui/sheet.tsx
src/components/ui/sidebar.tsx
src/components/ui/skeleton.tsx
src/components/ui/slider.tsx
src/components/ui/sonner.tsx
src/components/ui/switch.tsx
src/components/ui/table.tsx
src/components/ui/tabs.tsx
src/components/ui/textarea.tsx
src/components/ui/toast.tsx
src/components/ui/toaster.tsx
src/components/ui/toggle-group.tsx
src/components/ui/toggle.tsx
src/components/ui/tooltip.tsx
src/components/ui/use-toast.ts
src/contracts
src/contracts/catalog.ts
src/contracts/session.ts
src/contracts/workflow.ts
src/core
src/core/.DS_Store
src/core/catalog
src/core/catalog/seed-data.ts
src/core/catalog/service.ts
src/core/workflow
src/core/workflow/compat-registry.ts
src/core/workflow/engine.ts
src/core/workflow/session-view.ts
src/core/workflow/steps.ts
src/hooks
src/hooks/use-mobile.tsx
src/hooks/use-toast.ts
src/lib
src/lib/format.ts
src/lib/logger.ts
src/lib/panel-auth-shared.ts
src/lib/panel-auth.ts
src/lib/prisma.ts
src/lib/socket-runtime.js
src/lib/socket-server.ts
src/lib/utils.ts
src/panel
src/panel/.DS_Store
src/panel/pages
src/panel/pages/index.tsx
src/panel/pages/message-page.tsx
src/panel/pages/pages.module.scss
src/panel/pages/reset-page.tsx
src/panel/pages/retry-page.tsx
src/panel/pages/success-page.tsx
src/panel/pages/types.ts
src/panel/pages/wait-page.tsx
src/panel/pages/warning-page.tsx
src/storefront
src/storefront/api.ts
src/storefront/providers.tsx
src/storefront/socket.ts
src/storefront/state
src/storefront/state/cart-store.ts
src/styles
src/styles/base.scss
src/styles/globals.css
src/styles/globals.scss
src/types
src/types/react-slick.d.ts
```

### Explicit Client Components (`"use client"` detected)
```text
src/app/error.tsx
src/app/global-error.tsx
src/components/CarouselBaner/index.tsx
src/components/auth/PanelLoginForm.tsx
src/components/cart/CartClient.tsx
src/components/catalog/ProductCardTw.tsx
src/components/catalog/ProductDetailClient.tsx
src/components/catalog/ProductRail.tsx
src/components/checkout/CheckoutExperience.tsx
src/components/checkout/CheckoutLauncher.tsx
src/components/layout/CheckoutHeader.tsx
src/components/layout/StoreHeader.tsx
src/components/panel/PanelDashboard.tsx
src/storefront/providers.tsx
src/storefront/socket.ts
src/storefront/state/cart-store.ts
```

### Server-side App Router entry files (no `"use client"` detected)
```text
src/app/layout.tsx
src/app/page.tsx
src/app/not-found.tsx
src/app/cart/page.tsx
src/app/checkout/page.tsx
src/app/checkout/[slug]/page.tsx
src/app/panel/page.tsx
src/app/panel-login/page.tsx
src/app/products/[slug]/page.tsx
src/app/api/catalog/route.ts
src/app/api/checkout-sessions/route.ts
src/app/api/checkout-sessions/[slug]/route.ts
src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts
src/app/api/panel/auth/login/route.ts
src/app/api/panel/auth/logout/route.ts
src/app/api/panel/sessions/route.ts
src/app/api/panel/sessions/[slug]/commands/route.ts
src/app/api/products/[slug]/route.ts
```

## 2. Database & Schema

### `prisma/schema.prisma`
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

enum SessionStatus {
  ACTIVE
  WAITING
  WARNING
  RETRY
  SUCCESS
}

model Category {
  id          Int       @id @default(autoincrement())
  slug        String    @unique
  name        String
  description String?
  imageUrl    String
  sortOrder   Int       @default(0)
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  products    Product[]
}

model Product {
  id           Int       @id @default(autoincrement())
  slug         String    @unique
  sku          String    @unique
  name         String
  description  String
  imageUrl     String
  priceInCents Int
  currency     String    @default("EUR")
  badge        String?
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  categoryId   Int
  category     Category  @relation(fields: [categoryId], references: [id], onDelete: Cascade)
}

model CheckoutSession {
  id                    Int               @id @default(autoincrement())
  slug                  String            @unique
  status                SessionStatus     @default(ACTIVE)
  currentStep           String            @default("intro")
  selectedPaymentMethod String?
  cartSnapshot          Json
  customerSnapshot      Json?
  uiMeta                Json?
  createdAt             DateTime          @default(now())
  updatedAt             DateTime          @updatedAt
  events                SessionEvent[]
  commands              PanelCommandLog[]
  paymentState          PaymentState?
}

model PaymentState {
  id                Int             @id @default(autoincrement())
  sessionId         Int             @unique
  inputMode         String          @default("standard")
  attemptProfile    String?
  processingState   String          @default("idle")
  panelFlags        Json?
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt
  session           CheckoutSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}

model SessionEvent {
  id        Int             @id @default(autoincrement())
  sessionId Int
  stepKey   String
  eventType String
  payload   Json
  createdAt DateTime        @default(now())
  session   CheckoutSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}

model PanelCommandLog {
  id          Int             @id @default(autoincrement())
  sessionId   Int
  commandType String
  payload     Json?
  createdAt   DateTime        @default(now())
  session     CheckoutSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}
```

## 3. State Management & Data Flow

### Zustand store: `src/storefront/state/cart-store.ts`
```ts
"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  priceInCents: number;
  quantity: number;
  imageUrl: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  increaseItem: (productId: number) => void;
  decreaseItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (cartItem) => cartItem.productId === item.productId,
          );

          if (existing) {
            return {
              items: state.items.map((cartItem) =>
                cartItem.productId === item.productId
                  ? { ...cartItem, quantity: cartItem.quantity + 1 }
                  : cartItem,
              ),
            };
          }

          return {
            items: [...state.items, { ...item, quantity: 1 }],
          };
        }),
      increaseItem: (productId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        })),
      decreaseItem: (productId) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.productId === productId
                ? { ...item, quantity: Math.max(1, item.quantity - 1) }
                : item,
            )
            .filter((item) => item.quantity > 0),
        })),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "mediamarkt-cart-v1",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
```

### React Query / API client: `src/storefront/api.ts`
```ts
import type {
  CheckoutSessionPayload,
  PanelCommandPayload,
  SessionView,
  StepSubmitPayload
} from "@/contracts/session";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || `Request failed with status ${response.status}`);
    } else {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Server error (${response.status}): ${errorText.slice(0, 100)}`);
    }
  }

  return response.json();
}

export async function createCheckoutSession(payload: CheckoutSessionPayload) {
  const response = await fetch("/api/checkout-sessions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return handleResponse<SessionView>(response);
}

export async function fetchCheckoutSession(slug: string) {
  const response = await fetch(`/api/checkout-sessions/${slug}`, {
    cache: "no-store"
  });

  return handleResponse<SessionView>(response);
}

export async function submitCheckoutStep(
  slug: string,
  stepKey: string,
  payload: StepSubmitPayload
) {
  const response = await fetch(
    `/api/checkout-sessions/${slug}/steps/${stepKey}/submit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    }
  );

  return handleResponse<SessionView>(response);
}

export async function fetchPanelSessions() {
  const response = await fetch("/api/panel/sessions", {
    cache: "no-store"
  });

  return handleResponse<SessionView[]>(response);
}

export async function sendPanelCommand(
  slug: string,
  payload: PanelCommandPayload
) {
  const response = await fetch(`/api/panel/sessions/${slug}/commands`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return handleResponse<SessionView>(response);
}
```

### React Query provider wiring: `src/storefront/providers.tsx`
```tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";

export function StorefrontProviders({
  children
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false
          }
        }
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
```

## 4. Real-Time Infrastructure (WebSockets)

### Client-side socket setup: `src/storefront/socket.ts`
```ts
"use client";

import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocketClient() {
  if (!socket) {
    socket = io({
      path: "/socket.io"
    });
  }

  return socket;
}
```

### Server-side wrapper: `src/lib/socket-server.ts`
```ts
import type { Server } from "socket.io";

// `server.js` owns the CommonJS runtime singleton. Route handlers import through this
// wrapper so the rest of the app stays in normal TypeScript/ESM shape.
const socketRuntime = require("./socket-runtime.js") as {
  getIO: () => Server | null;
};

export function getIO() {
  return socketRuntime.getIO();
}
```

### Runtime singleton: `src/lib/socket-runtime.js`
```js
let ioInstance = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  return ioInstance;
}

function buildRoomsSnapshot(io) {
  const roomsData = [];

  for (const [room, participants] of io.sockets.adapter.rooms.entries()) {
    if (io.sockets.adapter.sids.has(room)) {
      continue;
    }

    const clients = [];
    for (const sid of participants) {
      const clientSocket = io.sockets.sockets.get(sid);
      if (!clientSocket) {
        continue;
      }

      clients.push({
        id: sid,
        type: clientSocket.data.userType || "unknown"
      });
    }

    roomsData.push({
      room,
      clients
    });
  }

  return roomsData;
}

module.exports = {
  setIO,
  getIO,
  buildRoomsSnapshot
};
```

### Socket.io initialization and event wiring: `server.js`
```js
const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");
const {
  setIO,
  buildRoomsSnapshot
} = require("./src/lib/socket-runtime.js");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const httpServer = createServer((req, res) => handle(req, res));
    const io = new Server(httpServer, {
      path: "/socket.io",
      cors: {
        origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : "*",
        methods: ["GET", "POST"]
      }
    });

    const notifyRooms = () => {
      io.emit("rooms-info", buildRoomsSnapshot(io));
    };

    const broadcastLog = (level, message, context = {}) => {
      io.to("panel-observer").emit("log", {
        timestamp: new Date().toISOString(),
        level,
        message,
        context
      });
    };

    io.on("connection", (socket) => {
      socket.data.userType = "guest";

      socket.on("join-room", (room, data = {}) => {
        try {
          socket.join(room);
          socket.data.userType = data.userType || "guest";
          notifyRooms();

          if (socket.data.userType === "guest") {
            const slug = room.replace("room-", "");
            io.to("panel-observer").emit("guest-joined", { room, slug });
            broadcastLog("info", `Guest joined room: ${slug}`, { room });
          }
        } catch (error) {
          console.error("[SOCKET ERROR] join-room:", error);
          broadcastLog("error", "Socket join-room failure", { error: error.message });
        }
      });

      socket.on("leave-room", (room) => {
        try {
          socket.leave(room);
          notifyRooms();
        } catch (error) {
          console.error("[SOCKET ERROR] leave-room:", error);
        }
      });

      socket.on("req-step", (room, data) => {
        try {
          io.to(room).emit("req-step", data);
          broadcastLog("info", `Step request sent to room: ${room}`, { data });
        } catch (error) {
          console.error("[SOCKET ERROR] req-step:", error);
          broadcastLog("error", "Socket req-step failure", { error: error.message });
        }
      });

      socket.on("step-updated", (room, data) => {
        try {
          io.to(room).emit("step-updated", data);
          broadcastLog("info", `Step updated in room: ${room}`);
        } catch (error) {
          console.error("[SOCKET ERROR] step-updated:", error);
        }
      });

      socket.on("session-reset", (room, data) => {
        try {
          io.to(room).emit("session-reset", data);
          broadcastLog("warn", `Session reset requested for room: ${room}`);
        } catch (error) {
          console.error("[SOCKET ERROR] session-reset:", error);
        }
      });

      socket.on("panel-message", (room, data) => {
        try {
          io.to(room).emit("panel-message", data);
          broadcastLog("info", `Panel message sent to room: ${room}`, { data });
        } catch (error) {
          console.error("[SOCKET ERROR] panel-message:", error);
        }
      });

      socket.on("disconnect", () => {
        try {
          notifyRooms();
        } catch (error) {
          console.error("[SOCKET ERROR] disconnect:", error);
        }
      });
    });

    setIO(io);

    httpServer
      .once("error", (error) => {
        console.error(error);
        process.exit(1);
      })
      .listen(port, hostname, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
      });
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
```

## 5. Backend API Routes (Next.js App Router)

### Checkout session creation: `src/app/api/checkout-sessions/route.ts`
```ts
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { toSessionView } from "@/core/workflow/session-view";
import { logger } from "@/lib/logger";
import { getIO } from "@/lib/socket-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createCheckoutSchema = z.object({
  cartItems: z
    .array(
      z.object({
        productId: z.number(),
        slug: z.string(),
        name: z.string(),
        priceInCents: z.number(),
        quantity: z.number().min(1),
        imageUrl: z.string()
      })
    )
    .min(1),
  customerSnapshot: z
    .object({
      salutation: z.string().optional(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      street: z.string().optional(),
      houseNumber: z.string().optional(),
      postalCode: z.string().optional(),
      city: z.string().optional()
    })
    .optional(),
  selectedPaymentMethod: z.string().optional()
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const parsed = createCheckoutSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await prisma.checkoutSession.create({
      data: {
        slug: `mm-${randomUUID().slice(0, 8)}`,
        cartSnapshot: parsed.data.cartItems,
        customerSnapshot: parsed.data.customerSnapshot ?? {},
        selectedPaymentMethod: parsed.data.selectedPaymentMethod ?? "Secure Checkout",
        uiMeta: {
          source: "checkout-launcher"
        },
        paymentState: {
          create: {
            inputMode: "standard",
            attemptProfile: "profile-a",
            processingState: "idle",
            panelFlags: {
              panelControlled: true
            }
          }
        }
      }
    });

    const io = getIO();
    io?.to("panel-observer").emit("session-created", { slug: session.slug });

    logger.info("Checkout session created", { slug: session.slug });
    return NextResponse.json(toSessionView(session), { status: 201 });
  } catch (error) {
    logger.error("Failed to create checkout session", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
```

### Checkout session fetch/delete: `src/app/api/checkout-sessions/[slug]/route.ts`
```ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { toSessionView } from "@/core/workflow/session-view";
import { PANEL_COOKIE_NAME, PANEL_COOKIE_VALUE } from "@/lib/panel-auth-shared";
import { logger } from "@/lib/logger";
import { getIO } from "@/lib/socket-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const session = await prisma.checkoutSession.findUnique({
      where: { slug: params.slug },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json(toSessionView(session));
  } catch (error) {
    logger.error("Failed to fetch checkout session", error, { slug: params.slug });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const cookieStore = cookies();
    if (cookieStore.get(PANEL_COOKIE_NAME)?.value !== PANEL_COOKIE_VALUE) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Prisma ile oturumu veritabanından siliyoruz
    await prisma.checkoutSession.delete({
      where: { slug: params.slug },
    });

    const io = getIO();
    io?.to("panel-observer").emit("session-deleted", { slug: params.slug });

    logger.info("Checkout session deleted", { slug: params.slug });
    return NextResponse.json({ success: true, message: "Oturum silindi" });
  } catch (error) {
    logger.error("Failed to delete checkout session", error, { slug: params.slug });
    return NextResponse.json(
      { error: "Oturum silinirken bir hata oluştu." },
      { status: 500 },
    );
  }
}
```

### Checkout step submit route: `src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts`
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import type { WorkflowStep } from "@/contracts/workflow";
// DİKKAT: Eski payload üreticiler kaldırıldı!
import { getNextStepForSubmission } from "@/core/workflow/engine";
import { toSessionView } from "@/core/workflow/session-view";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stepSubmitSchema = z.object({
  rawInput: z.record(z.unknown()).optional(),
  uiMeta: z.record(z.unknown()).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string; stepKey: WorkflowStep } },
) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const parsed = stepSubmitSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid step payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const session = await prisma.checkoutSession.findUnique({
      where: { slug: params.slug },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const nextStep = getNextStepForSubmission(params.stepKey);

    // DİKKAT: Frontend'den gelen GERÇEK veriyi alıyoruz
    const userPayload = parsed.data.rawInput ?? {};

    const nextStatus =
      nextStep === "processing-wait" || nextStep === "processing-wait-2"
        ? "WAITING"
        : "ACTIVE";

    const currentUiMeta =
      session.uiMeta && typeof session.uiMeta === "object"
        ? (session.uiMeta as Record<string, unknown>)
        : {};

    const updatedSession = await prisma.checkoutSession.update({
      where: { id: session.id },
      data: {
        currentStep: nextStep,
        status: nextStatus as never,

        // 1. DÜZELTME: uiMeta objesinin sonuna "as any" eklendi
        uiMeta: {
          ...currentUiMeta,
          ...parsed.data.uiMeta,
          lastPayload: userPayload,
        } as any,

        events: {
          create: {
            stepKey: params.stepKey,
            eventType: "step_submitted",

            // 2. DÜZELTME: payload değerinin sonuna "as any" eklendi
            payload: userPayload as any,
          },
        },
        paymentState: {
          upsert: {
            update: {
              attemptProfile: `profile-${params.stepKey}`,
              processingState: nextStep,
            },
            create: {
              inputMode: "standard",
              attemptProfile: `profile-${params.stepKey}`,
              processingState: nextStep,
            },
          },
        },
      },
    });

    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("step-updated", { session: sessionView });

    logger.info("Checkout step submitted", { slug: params.slug, step: params.stepKey, nextStep });
    return NextResponse.json(sessionView);
  } catch (error) {
    logger.error("Failed to submit checkout step", error, { slug: params.slug, step: params.stepKey });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
```

### Panel sessions listing route: `src/app/api/panel/sessions/route.ts`
```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toSessionView } from "@/core/workflow/session-view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const sessions = await prisma.checkoutSession.findMany({
    orderBy: { updatedAt: "desc" },
    take: 20
  });

  return NextResponse.json(sessions.map(toSessionView));
}
```

### Panel command route: `src/app/api/panel/sessions/[slug]/commands/route.ts`
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { PANEL_COMMANDS } from "@/contracts/workflow";
import { applyPanelCommand } from "@/core/workflow/engine";
import { toSessionView } from "@/core/workflow/session-view";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const panelCommandSchema = z.object({
  commandType: z.enum(PANEL_COMMANDS),
  message: z.string().optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const parsed = panelCommandSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid panel command", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const session = await prisma.checkoutSession.findUnique({
      where: { slug: params.slug },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const commandResult = applyPanelCommand(parsed.data.commandType);
    const currentUiMeta =
      session.uiMeta && typeof session.uiMeta === "object"
        ? (session.uiMeta as Record<string, unknown>)
        : {};

    const uiMeta = {
      ...currentUiMeta,
      panelMessage: parsed.data.message || null,
      lastPanelCommand: parsed.data.commandType,
    };

    const updatedSession = await prisma.checkoutSession.update({
      where: { id: session.id },
      data: {
        currentStep: commandResult.nextStep,
        status: commandResult.status as never,

        // 1. DÜZELTME: uiMeta'nın sonuna 'as any' eklendi
        uiMeta: uiMeta as any,

        commands: {
          create: {
            commandType: parsed.data.commandType,

            // 2. DÜZELTME: payload'ın sonuna 'as any' eklendi
            payload: parsed.data as any,
          },
        },
        paymentState: {
          upsert: {
            update: {
              processingState: commandResult.nextStep,
              panelFlags: {
                lastCommand: parsed.data.commandType,
              },
            },
            create: {
              inputMode: "standard",
              attemptProfile: "panel-command",
              processingState: commandResult.nextStep,
              panelFlags: {
                lastCommand: parsed.data.commandType,
              },
            },
          },
        },
      },
    });

    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("req-step", { session: sessionView });

    if (parsed.data.commandType === "reset-flow") {
      io?.to(`room-${session.slug}`).emit("session-reset", {
        session: sessionView,
      });
    }

    logger.info("Panel command executed", { slug: params.slug, command: parsed.data.commandType });
    return NextResponse.json(sessionView);
  } catch (error) {
    logger.error("Failed to execute panel command", error, { slug: params.slug });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
```

## 6. Core Business Logic & Engine

### `src/core/workflow/engine.ts`
```ts
import type { PanelCommandType, WorkflowStep } from "@/contracts/workflow";

const submitTransitions: Partial<Record<WorkflowStep, WorkflowStep>> = {
  intro: "select-provider",
  "select-provider": "checkout-identity",
  "checkout-identity": "payment-auth",
  "payment-auth": "processing-loading",
  "processing-loading": "processing-wait"
};

export function getNextStepForSubmission(step: WorkflowStep) {
  return submitTransitions[step] ?? step;
}

export function applyPanelCommand(commandType: PanelCommandType): {
  nextStep: WorkflowStep;
  status: string;
} {
  switch (commandType) {
    case "show-loading":
      return { nextStep: "processing-loading", status: "ACTIVE" };
    case "show-wait":
      return { nextStep: "processing-wait", status: "WAITING" };
    case "show-secondary-wait":
      return { nextStep: "processing-wait-2", status: "WAITING" };
    case "show-warning":
      return { nextStep: "payment-warning", status: "WARNING" };
    case "show-retry":
      return { nextStep: "payment-retry", status: "RETRY" };
    case "show-success":
      return { nextStep: "payment-success", status: "SUCCESS" };
    case "show-message":
      return { nextStep: "manual-review-message", status: "ACTIVE" };
    case "reset-flow":
      return { nextStep: "intro", status: "ACTIVE" };
  }
}
```

### `src/core/workflow/steps.ts`
```ts
import type { WorkflowStep } from "@/contracts/workflow";

export const stepTitles: Record<WorkflowStep, string> = {
  intro: "Bestellung wird geprüft",
  "select-provider": "Zahlungsart auswählen",
  "checkout-identity": "Bestelldaten bestätigen",
  "payment-auth": "Zahlung verifizieren",
  "processing-loading": "Prüfung wird initialisiert",
  "processing-wait": "Bitte warten",
  "processing-wait-2": "Ihre Bestellung wird weiter verarbeitet",
  "manual-review-message": "Hinweis vom Operator",
  "payment-warning": "Zusätzliche Prüfung erforderlich",
  "payment-retry": "Bitte erneut versuchen",
  "payment-success": "Bestellung bestätigt"
};
```

### `src/contracts/workflow.ts`
```ts
export const WORKFLOW_STEPS = [
  "intro",
  "select-provider",
  "checkout-identity",
  "payment-auth",
  "processing-loading",
  "processing-wait",
  "processing-wait-2",
  "manual-review-message",
  "payment-warning",
  "payment-retry",
  "payment-success",
] as const;

export type WorkflowStep = (typeof WORKFLOW_STEPS)[number];

export const PANEL_COMMANDS = [
  "show-loading",
  "show-wait",
  "show-secondary-wait",
  "show-warning",
  "show-retry",
  "show-success",
  "show-message",
  "reset-flow",
] as const;

export type PanelCommandType = (typeof PANEL_COMMANDS)[number];
```

### `src/contracts/session.ts`
```ts
import type { PanelCommandType, WorkflowStep } from "@/contracts/workflow";

export interface CartLineInput {
  productId: number;
  slug: string;
  name: string;
  priceInCents: number;
  quantity: number;
  imageUrl: string;
}

export interface CheckoutSessionPayload {
  cartItems: CartLineInput[];
  customerSnapshot: {
    salutation?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    street?: string;
    houseNumber?: string;
    postalCode?: string;
    city?: string;
  };
  selectedPaymentMethod?: string;
}

export interface StepSubmitPayload {
  rawInput?: Record<string, unknown>;
  uiMeta?: Record<string, unknown>;
}

export interface PanelCommandPayload {
  commandType: PanelCommandType;
  message?: string;
}

export interface SessionView {
  id: number;
  slug: string;
  status: string;
  currentStep: WorkflowStep;
  selectedPaymentMethod: string | null;
  cartSnapshot: CartLineInput[];
  customerSnapshot: Record<string, unknown> | null;
  uiMeta: Record<string, unknown> | null;
  updatedAt: string;
}
```

### Session serializer: `src/core/workflow/session-view.ts`
```ts
import type { CheckoutSession } from "@prisma/client";
import type { SessionView } from "@/contracts/session";
import type { WorkflowStep } from "@/contracts/workflow";

type SessionRecord = CheckoutSession & {
  cartSnapshot: unknown;
  customerSnapshot: unknown;
  uiMeta: unknown;
};

export function toSessionView(session: SessionRecord): SessionView {
  return {
    id: session.id,
    slug: session.slug,
    status: session.status,
    currentStep: session.currentStep as WorkflowStep,
    selectedPaymentMethod: session.selectedPaymentMethod,
    cartSnapshot:
      ((session.cartSnapshot as unknown) as SessionView["cartSnapshot"]) || [],
    customerSnapshot:
      ((session.customerSnapshot as unknown) as Record<string, unknown>) || null,
    uiMeta: ((session.uiMeta as unknown) as Record<string, unknown>) || null,
    updatedAt: session.updatedAt.toISOString()
  };
}
```

## 7. UI & Styling Configuration

### `tailwind.config.ts`
```ts
import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/panel/**/*.{ts,tsx}",
    "./src/storefront/**/*.{ts,tsx}"
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px"
      }
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        "brand-red": "hsl(var(--brand-red))",
        "mm-red": {
          DEFAULT: "hsl(var(--mm-red))",
          foreground: "hsl(var(--primary-foreground))",
          hover: "hsl(var(--mm-red-hover))"
        },
        "mm-page": "hsl(var(--mm-page-bg))",
        "mm-summary": "hsl(var(--mm-summary-bg))",
        "mm-text": "hsl(var(--mm-text))",
        "mm-text-muted": "hsl(var(--mm-text-muted))",
        "mm-success": "hsl(var(--mm-success))",
        "mm-border": "hsl(var(--mm-card-border))",
        "mm-badge-bg": "hsl(var(--mm-badge-bg))",
        "mm-badge-fg": "hsl(var(--mm-badge-fg))",
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))"
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" }
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" }
        }
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
} satisfies Config;
```

### Global CSS actual path: `src/styles/globals.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 13%;

    --card: 0 0% 100%;
    --card-foreground: 0 0% 13%;

    --popover: 0 0% 100%;
    --popover-foreground: 0 0% 13%;

    /* MediaMarkt red */
    --primary: 0 100% 45%;
    --primary-foreground: 0 0% 100%;

    --secondary: 0 0% 96%;
    --secondary-foreground: 0 0% 13%;

    --muted: 0 0% 96%;
    --muted-foreground: 0 0% 40%;

    --accent: 45 100% 92%;
    --accent-foreground: 35 60% 25%;

    --destructive: 0 100% 45%;
    --destructive-foreground: 0 0% 100%;

    --border: 0 0% 88%;
    --input: 0 0% 88%;
    --ring: 0 100% 45%;

    --radius: 0.25rem;

    /* checkout-charm design tokens */
    --mm-red: 0 100% 45%;
    --mm-red-hover: 0 100% 38%;
    --mm-page-bg: 0 0% 100%;
    --mm-summary-bg: 0 0% 96%;
    --mm-text: 0 0% 13%;
    --mm-text-muted: 0 0% 40%;
    --mm-success: 142 71% 35%;
    --mm-badge-bg: 45 100% 88%;
    --mm-badge-fg: 35 70% 28%;
    --mm-card-border: 0 0% 88%;

    --sidebar-background: 0 0% 98%;
    --sidebar-foreground: 240 5.3% 26.1%;
    --sidebar-primary: 240 5.9% 10%;
    --sidebar-primary-foreground: 0 0% 98%;
    --sidebar-accent: 240 4.8% 95.9%;
    --sidebar-accent-foreground: 240 5.9% 10%;
    --sidebar-border: 220 13% 91%;
    --sidebar-ring: 217.2 91.2% 59.8%;

    /* Other tokens from current globals.css */
    --header-bg: 0 100% 45%;
    --topbar-bg: 0 0% 7%;
    --price-red: 0 100% 45%;
    --rating-star: 0 100% 45%;
    --brand-red: 0 100% 45%;
  }

  .dark {
    --background: 0 0% 7%;
    --foreground: 0 0% 98%;
    --card: 0 0% 10%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 10%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 100% 50%;
    --primary-foreground: 0 0% 100%;
    --secondary: 0 0% 15%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 15%;
    --muted-foreground: 0 0% 65%;
    --accent: 0 0% 15%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 18%;
    --input: 0 0% 18%;
    --ring: 0 100% 50%;
  }
}

@layer base {
  body {
    @apply bg-background text-foreground;
    font-family: "Inter", system-ui, -apple-system, sans-serif;
  }
}

@layer components {
  .product-card {
    @apply bg-card border border-border rounded-md p-4 flex flex-col hover:shadow-md transition-shadow;
  }

  .price-current {
    @apply text-2xl font-bold;
    color: hsl(var(--price-red));
  }

  .discount-badge {
    @apply inline-flex items-center justify-center text-xs font-bold text-white px-1.5 py-0.5 rounded;
    background-color: hsl(var(--price-red));
  }

  .tag-badge {
    @apply inline-flex items-center text-xs font-medium px-2 py-1 rounded-full border;
    border-color: hsl(var(--price-red));
    color: hsl(var(--price-red));
  }

  /* Utility to hide scrollbars while keeping functionality */
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none; /* IE and Edge */
    scrollbar-width: none; /* Firefox */
  }
}
```

### Component props/signatures

#### `src/components/layout/StoreHeader.tsx`
```tsx
export function StoreHeader() {
export default StoreHeader;
```

#### `src/components/checkout/CheckoutLauncher.tsx`
```tsx
export function CheckoutLauncher() {
```

#### `src/components/checkout/CheckoutExperience.tsx`
```tsx
export function CheckoutExperience({ initialSession }: { initialSession: SessionView }) {
```

## 8. Configuration

### `next.config.js`
```js
const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cms-images.mmst.eu"
      },
      {
        protocol: "https",
        hostname: "assets.mmsrg.com"
      }
    ]
  },
  sassOptions: {
    includePaths: [path.join(__dirname, "src/styles")],
    prependData: `@import "./base.scss";`
  }
};

module.exports = nextConfig;
```

### `package.json` dependencies / devDependencies only
```json
{
  "dependencies": {
    "@hookform/resolvers": "^3.10.0",
    "@prisma/client": "^6.16.2",
    "@radix-ui/react-accordion": "^1.2.12",
    "@radix-ui/react-alert-dialog": "^1.1.15",
    "@radix-ui/react-aspect-ratio": "^1.1.8",
    "@radix-ui/react-avatar": "^1.1.11",
    "@radix-ui/react-checkbox": "^1.3.3",
    "@radix-ui/react-collapsible": "^1.1.12",
    "@radix-ui/react-context-menu": "^2.2.16",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-dropdown-menu": "^2.1.16",
    "@radix-ui/react-hover-card": "^1.1.15",
    "@radix-ui/react-label": "^2.1.8",
    "@radix-ui/react-menubar": "^1.1.16",
    "@radix-ui/react-navigation-menu": "^1.2.14",
    "@radix-ui/react-popover": "^1.1.15",
    "@radix-ui/react-progress": "^1.1.8",
    "@radix-ui/react-radio-group": "^1.3.8",
    "@radix-ui/react-scroll-area": "^1.2.10",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-separator": "^1.1.8",
    "@radix-ui/react-slider": "^1.3.6",
    "@radix-ui/react-slot": "^1.2.4",
    "@radix-ui/react-switch": "^1.2.6",
    "@radix-ui/react-tabs": "^1.1.13",
    "@radix-ui/react-toast": "^1.2.15",
    "@radix-ui/react-toggle": "^1.1.10",
    "@radix-ui/react-toggle-group": "^1.1.11",
    "@radix-ui/react-tooltip": "^1.2.8",
    "@tanstack/react-query": "^5.59.16",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.1.1",
    "date-fns": "^3.6.0",
    "embla-carousel-react": "^8.6.0",
    "input-otp": "^1.4.2",
    "lucide-react": "^0.462.0",
    "next": "14.2.30",
    "next-themes": "^0.3.0",
    "react": "^18.3.1",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.72.1",
    "react-icons": "^5.5.0",
    "react-resizable-panels": "^2.1.9",
    "react-slick": "^0.29.0",
    "recharts": "^2.15.4",
    "sass": "^1.89.0",
    "slick-carousel": "^1.8.1",
    "socket.io": "^4.8.1",
    "socket.io-client": "^4.8.1",
    "sonner": "^1.7.4",
    "tailwind-merge": "^2.6.1",
    "tailwindcss-animate": "^1.0.7",
    "vaul": "^0.9.9",
    "zod": "^3.24.1",
    "zustand": "^5.0.7"
  },
  "devDependencies": {
    "@tailwindcss/typography": "^0.5.19",
    "@types/node": "^24.5.2",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "autoprefixer": "^10.5.0",
    "postcss": "^8.5.10",
    "prisma": "^6.16.2",
    "tailwindcss": "^3.4.19",
    "tsx": "^4.20.5",
    "typescript": "^5.6.3"
  }
}
```
