import { testPrisma } from "./prisma";

type CartItem = {
  productId: number;
  slug: string;
  name: string;
  priceInCents: number;
  imageUrl: string;
  quantity: number;
};

const DEFAULT_CART: CartItem[] = [
  {
    productId: 9001,
    slug: "sample-9001",
    name: "TEST – Beispielprodukt",
    priceInCents: 19900,
    imageUrl: "https://example.com/test.png",
    quantity: 1,
  },
];

export async function createCheckoutSession(opts: {
  slug?: string;
  cart?: CartItem[];
  currentStep?: string;
  uiMeta?: Record<string, unknown>;
} = {}) {
  const slug = opts.slug ?? `e2e-${Math.random().toString(36).slice(2, 10)}`;
  return testPrisma.checkoutSession.create({
    data: {
      slug,
      currentStep: opts.currentStep ?? "intro",
      selectedPaymentMethod: "Kreditkarte",
      cartSnapshot: opts.cart ?? DEFAULT_CART,
      customerSnapshot: {},
      uiMeta: (opts.uiMeta ?? {}) as never,
    },
  });
}

export async function setStep(slug: string, step: string) {
  return testPrisma.checkoutSession.update({
    where: { slug },
    data: { currentStep: step },
  });
}

export async function deleteCheckoutSession(slug: string) {
  // Schema declares onDelete: Cascade for SessionEvent, PaymentState,
  // and PanelCommandLog, so a single delete is enough.
  await testPrisma.checkoutSession
    .delete({ where: { slug } })
    .catch(() => null);
}
