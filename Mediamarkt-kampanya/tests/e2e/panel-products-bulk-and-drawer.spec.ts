import { test, expect } from "@playwright/test";
import { testPrisma } from "./fixtures/prisma";
import { PANEL_TR } from "./fixtures/selectors";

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

test.describe("Panel products: bulk + drawer (UI)", () => {
  test("select-all checkbox toggles every row", async ({ page, request }) => {
    const a = await createProduct(request);
    const b = await createProduct(request);
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).waitFor();
      await page.getByTestId(PANEL_TR.products.selectAll).check();
      await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(a.id))).toBeChecked();
      await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(b.id))).toBeChecked();
      await expect(page.getByTestId(PANEL_TR.products.bulkBar)).toBeVisible();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: { in: [a.id, b.id] } } });
    }
  });

  test("bulk deactivate flips rows to Pasif and clears selection", async ({ page, request }) => {
    const a = await createProduct(request, { isActive: true });
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).waitFor();
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).check();
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/api/panel/products/bulk") && r.request().method() === "POST"),
        page.getByTestId(PANEL_TR.products.bulkDeactivate).click(),
      ]);
      await expect(page.getByTestId(PANEL_TR.products.bulkBar)).toBeHidden();
      await expect(page.getByTestId(PANEL_TR.products.statusToggle(a.id))).toHaveText("Pasif");
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row?.isActive).toBe(false);
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("bulk activate flips rows to Aktif and clears selection", async ({ page, request }) => {
    const a = await createProduct(request, { isActive: false });
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).waitFor();
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).check();
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/api/panel/products/bulk") && r.request().method() === "POST"),
        page.getByTestId(PANEL_TR.products.bulkActivate).click(),
      ]);
      await expect(page.getByTestId(PANEL_TR.products.bulkBar)).toBeHidden();
      await expect(page.getByTestId(PANEL_TR.products.statusToggle(a.id))).toHaveText("Aktif");
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row?.isActive).toBe(true);
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("bulk hard-delete confirm OK removes rows", async ({ page, request }) => {
    const a = await createProduct(request);
    page.on("dialog", (d) => d.accept());
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).waitFor();
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).check();
      await page.getByTestId(PANEL_TR.products.bulkHardDelete).click();
      await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(a.id))).toBeHidden();
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row).toBeNull();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("bulk hard-delete confirm Cancel keeps rows", async ({ page, request }) => {
    const a = await createProduct(request);
    page.on("dialog", (d) => d.dismiss());
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).waitFor();
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).check();
      await page.getByTestId(PANEL_TR.products.bulkHardDelete).click();
      await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(a.id))).toBeVisible();
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row).not.toBeNull();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("inline status toggle flips and persists across reload", async ({ page, request }) => {
    const a = await createProduct(request, { isActive: true });
    try {
      await page.goto("/panel/products");
      const toggle = page.getByTestId(PANEL_TR.products.statusToggle(a.id));
      await toggle.waitFor();
      await expect(toggle).toHaveText("Aktif");
      // Wait for both the click AND the PATCH response to settle before reload
      const [patchResponse] = await Promise.all([
        page.waitForResponse((res) => res.url().includes(`/api/panel/products/${a.id}`) && res.request().method() === "PATCH"),
        toggle.click(),
      ]);
      expect(patchResponse.status()).toBe(200);
      // Optimistic update should already show Pasif; wait for invalidation refetch to complete
      await expect(toggle).toHaveText("Pasif");
      await page.reload();
      await expect(page.getByTestId(PANEL_TR.products.statusToggle(a.id))).toHaveText("Pasif");
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("drawer create adds a product", async ({ page }) => {
    const unique = Date.now();
    const name = `Drawer Create ${unique}`;
    try {
      await page.goto("/panel/products");
      await page.getByRole("button", { name: PANEL_TR.products.newButton }).click();
      const drawer = page.getByTestId(PANEL_TR.products.drawer);
      await expect(drawer).toBeVisible();
      await drawer.getByPlaceholder("Samsung Galaxy S24").fill(name);
      await drawer.getByPlaceholder("SAM-S24-256").fill(`DRW-${unique}`);
      await drawer.getByPlaceholder("Ürün açıklaması...").fill("drawer created");
      await drawer.getByPlaceholder("https://...").fill("https://assets.mmsrg.com/x.jpg");
      await drawer.getByPlaceholder("299.99").fill("19.99");
      await drawer.getByRole("combobox").selectOption({ index: 1 });
      await Promise.all([
        page.waitForResponse((r) => /\/api\/panel\/products$/.test(r.url()) && r.request().method() === "POST"),
        page.getByTestId(PANEL_TR.products.drawerSubmit).click(),
      ]);
      await expect(page.getByText(name, { exact: true })).toBeVisible();
      await expect(page.getByTestId(PANEL_TR.products.drawer)).toBeHidden();
    } finally {
      await testPrisma.product.deleteMany({ where: { sku: `DRW-${unique}` } });
    }
  });

  test("drawer edit updates a product", async ({ page, request }) => {
    const a = await createProduct(request);
    const newName = `${a.name} EDITED`;
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.editButton(a.id)).waitFor();
      await page.getByTestId(PANEL_TR.products.editButton(a.id)).click();
      const drawer = page.getByTestId(PANEL_TR.products.drawer);
      await expect(drawer).toBeVisible();
      await drawer.getByPlaceholder("Samsung Galaxy S24").fill(newName);
      await Promise.all([
        page.waitForResponse((r) => r.url().includes(`/api/panel/products/${a.id}`) && r.request().method() === "PATCH"),
        page.getByTestId(PANEL_TR.products.drawerSubmit).click(),
      ]);
      await expect(page.getByText(newName, { exact: true })).toBeVisible();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });
});
