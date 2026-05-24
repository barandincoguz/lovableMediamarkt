import { test, expect } from "@playwright/test";
import { testPrisma } from "./fixtures/prisma";

async function createProduct(request: any, overrides: Record<string, unknown> = {}) {
  const unique = Date.now() + Math.floor(Math.random() * 1e6);
  const res = await request.post("/api/panel/products", {
    data: {
      name: `Bulk Test ${unique}`,
      sku: `BULK-${unique}`,
      description: "bulk test product",
      imageUrl: "https://assets.mmsrg.com/test.jpg",
      priceEur: "9.99",
      categoryId: 1,
      isActive: true,
      ...overrides,
    },
  });
  expect(res.status()).toBe(201);
  return res.json();
}

test.describe("Panel products: bulk endpoint (API)", () => {
  test("activate sets isActive true for all ids, atomic", async ({ request }) => {
    const a = await createProduct(request, { isActive: false });
    const b = await createProduct(request, { isActive: false });
    try {
      const res = await request.post("/api/panel/products/bulk", {
        data: { action: "activate", ids: [a.id, b.id] },
      });
      expect(res.status()).toBe(200);
      expect(await res.json()).toMatchObject({ action: "activate", affected: 2 });

      const rows = await testPrisma.product.findMany({ where: { id: { in: [a.id, b.id] } } });
      expect(rows.every((r) => r.isActive)).toBe(true);
    } finally {
      await testPrisma.product.deleteMany({ where: { id: { in: [a.id, b.id] } } });
    }
  });

  test("deactivate sets isActive false for all ids", async ({ request }) => {
    const a = await createProduct(request, { isActive: true });
    try {
      const res = await request.post("/api/panel/products/bulk", {
        data: { action: "deactivate", ids: [a.id] },
      });
      expect(res.status()).toBe(200);
      expect(await res.json()).toMatchObject({ action: "deactivate", affected: 1 });
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row?.isActive).toBe(false);
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("hard-delete removes all ids", async ({ request }) => {
    const a = await createProduct(request);
    try {
      const res = await request.post("/api/panel/products/bulk", {
        data: { action: "hard-delete", ids: [a.id] },
      });
      expect(res.status()).toBe(200);
      expect(await res.json()).toMatchObject({ action: "hard-delete", affected: 1 });
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row).toBeNull();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("empty ids array is rejected 400", async ({ request }) => {
    const res = await request.post("/api/panel/products/bulk", {
      data: { action: "activate", ids: [] },
    });
    expect(res.status()).toBe(400);
  });

  test("unknown action is rejected 400", async ({ request }) => {
    const res = await request.post("/api/panel/products/bulk", {
      data: { action: "frobnicate", ids: [1] },
    });
    expect(res.status()).toBe(400);
  });
});
