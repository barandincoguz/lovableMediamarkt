import { test, expect, request as playwrightRequest } from "@playwright/test";

import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";
import { clickBankInModal } from "./fixtures/bank-select";
import { clickRegionInModal } from "./fixtures/bank-regions";

const PANEL_AUTH = "playwright/.auth/panel.json";

test.describe("bank-credentials — happy paths", () => {
  test("non-region bank (Comdirect): select → credentials → submit → processing-loading", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await clickBankInModal(page, "comdirect");

      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeVisible({ timeout: 5_000 });

      await page
        .getByTestId("bank-credentials-field-username")
        .fill("test@example.com");
      await page.getByTestId("bank-credentials-submit").click();

      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeHidden({ timeout: 5_000 });

      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("processing-loading");
      expect(body.uiMeta?.bankCredentials).toEqual({
        username: "test@example.com",
      });
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("region bank (Sparkasse): select → region → credentials → submit", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await clickBankInModal(page, "sparkasse");
      await expect(
        page.getByTestId("region-select-modal"),
      ).toBeVisible({ timeout: 5_000 });

      await clickRegionInModal(page, "berliner-sparkasse");

      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeVisible({ timeout: 5_000 });

      await page.getByTestId("bank-credentials-field-netkey").fill("user123");
      await page.getByTestId("bank-credentials-field-pin").fill("secret");
      await page.getByTestId("bank-credentials-submit").click();

      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeHidden({ timeout: 5_000 });

      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("processing-loading");
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
      expect(body.uiMeta?.selectedBankRegion).toBe("berliner-sparkasse");
      expect(body.uiMeta?.bankCredentials).toEqual({
        netkey: "user123",
        pin: "secret",
      });
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("generic fallback: unconfigured bank uses generic config", async ({
    page,
  }) => {
    // deutsche-bank is in BANKS but NOT in the 7 explicit credential configs,
    // so it should use GENERIC_FALLBACK (anmelden variant, username + pin).
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "deutsche-bank" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeVisible({ timeout: 5_000 });
      // Generic fallback uses anmelden variant
      await expect(
        page.getByRole("heading", {
          name: "Melden Sie sich bei Ihrer Bank an",
        }),
      ).toBeVisible();
      // Generic fallback has 2 fields: username + pin
      await expect(
        page.getByTestId("bank-credentials-field-username"),
      ).toBeVisible();
      await expect(page.getByTestId("bank-credentials-field-pin")).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("bank-credentials — Ändern + cancel", () => {
  test("Ändern from non-region credentials returns to select-bank, strips bankCredentials, preserves selectedBank", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: {
        selectedBank: "comdirect",
        bankCredentials: { username: "stale@example.com" },
      },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeVisible({ timeout: 5_000 });

      await page.getByTestId("bank-credentials-change").click();

      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeHidden({ timeout: 5_000 });
      await expect(
        page.getByTestId("bank-select-modal"),
      ).toBeVisible({ timeout: 5_000 });

      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("select-bank");
      expect(body.uiMeta?.selectedBank).toBe("comdirect");
      expect(body.uiMeta).not.toHaveProperty("bankCredentials");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Ändern from region credentials returns to select-bank-region, preserves selectedBank+selectedBankRegion", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: {
        selectedBank: "sparkasse",
        selectedBankRegion: "berliner-sparkasse",
        bankCredentials: { netkey: "stale", pin: "stale" },
      },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-credentials-change").click();

      await expect(
        page.getByTestId("region-select-modal"),
      ).toBeVisible({ timeout: 5_000 });

      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("select-bank-region");
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
      expect(body.uiMeta?.selectedBankRegion).toBe("berliner-sparkasse");
      expect(body.uiMeta).not.toHaveProperty("bankCredentials");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("X close behaves identically to Ändern (single cancel path)", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "comdirect" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-credentials-close").click();

      await expect(
        page.getByTestId("bank-select-modal"),
      ).toBeVisible({ timeout: 5_000 });

      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("select-bank");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("bank-credentials — F5 + server-driven open", () => {
  test("page.reload() on bank-credentials re-renders the modal", async ({
    page,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "comdirect" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeVisible({ timeout: 5_000 });

      await page.reload();

      await expect(
        page.getByTestId("bank-credentials-modal"),
      ).toBeVisible({ timeout: 5_000 });
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("bank-credentials — validation + discriminator", () => {
  test("server 400 with missingField when required field is empty", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        { data: { rawInput: { netkey: "abc" } } }, // missing pin
      );
      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.missingField).toBe("pin");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("server 400 Zod when cancel and credentials sent together", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        {
          data: {
            rawInput: { cancelBankCredentials: true, netkey: "abc" },
          },
        },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("server 409 stale-step when submit lands on wrong currentStep", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "processing-loading", // already moved
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        { data: { rawInput: { netkey: "abc", pin: "xyz" } } },
      );
      expect(res.status()).toBe(409);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("bank-credentials — operator interactions", () => {
  test("operator show-loading bypass: credentials stay absent if customer never submitted", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      // Use authenticated panel context — playwrightRequest.newContext for
      // a fresh APIRequestContext with stored cookies (the injected `request`
      // fixture is a single APIRequestContext, not the factory namespace).
      const panelContext = await playwrightRequest.newContext({
        baseURL: "http://127.0.0.1:3000",
        storageState: PANEL_AUTH,
      });
      const cmdRes = await panelContext.post(
        `/api/panel/sessions/${session.slug}/commands`,
        { data: { commandType: "show-loading" } },
      );
      expect(cmdRes.ok()).toBe(true);

      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("processing-loading");
      expect(body.uiMeta).not.toHaveProperty("bankCredentials");

      await panelContext.dispose();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("reset-flow wipes all 3 uiMeta keys (selectedBank, selectedBankRegion, bankCredentials)", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "processing-loading",
      uiMeta: {
        selectedBank: "sparkasse",
        selectedBankRegion: "berliner-sparkasse",
        bankCredentials: { netkey: "user", pin: "1234" },
        lastPayload: { foo: "bar" },
      },
    });
    try {
      const panelContext = await playwrightRequest.newContext({
        baseURL: "http://127.0.0.1:3000",
        storageState: PANEL_AUTH,
      });
      const cmdRes = await panelContext.post(
        `/api/panel/sessions/${session.slug}/commands`,
        { data: { commandType: "reset-flow" } },
      );
      expect(cmdRes.ok()).toBe(true);

      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("intro");
      // reset-flow fully replaces uiMeta — selectedBank/Region/Credentials wiped
      expect(body.uiMeta).not.toHaveProperty("selectedBank");
      expect(body.uiMeta).not.toHaveProperty("selectedBankRegion");
      expect(body.uiMeta).not.toHaveProperty("bankCredentials");

      await panelContext.dispose();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("panel sees bankCredentials chips with Turkish labels post-submit", async ({
    browser,
  }) => {
    // Dual-context test: buyer submits, panel observes via SocketIO/refetch
    const buyerContext = await browser.newContext();
    const panelContext = await browser.newContext({
      storageState: PANEL_AUTH,
    });

    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparda-bank" },
    });

    try {
      const buyerPage = await buyerContext.newPage();
      const panelPage = await panelContext.newPage();

      await panelPage.goto("/panel");
      await buyerPage.goto(`/checkout/${session.slug}`);

      await buyerPage
        .getByTestId("bank-credentials-field-netkey")
        .fill("alice");
      await buyerPage.getByTestId("bank-credentials-field-pin").fill("9876");
      await buyerPage.getByTestId("bank-credentials-submit").click();

      // Panel should show the chip block with Turkish labels
      const sessionRow = panelPage
        .getByTestId("bank-credentials-chips")
        .first();
      await expect(sessionRow).toBeVisible({ timeout: 10_000 });
      await expect(sessionRow).toContainText("NetKey");
      await expect(sessionRow).toContainText("PIN");
      await expect(sessionRow).toContainText("alice");
      await expect(sessionRow).toContainText("9876");
    } finally {
      await buyerContext.close();
      await panelContext.close();
      await deleteCheckoutSession(session.slug);
    }
  });
});
