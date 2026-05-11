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
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });

      await page
        .getByTestId("bank-credentials-field-username")
        .fill("test@example.com");
      await page.getByTestId("bank-credentials-submit").click();

      await expect(
        page.getByTestId("bank-branded-login"),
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
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });

      await page.getByTestId("bank-credentials-field-netkey").fill("user123");
      await page.getByTestId("bank-credentials-field-pin").fill("secret");
      await page.getByTestId("bank-credentials-submit").click();

      await expect(
        page.getByTestId("bank-branded-login"),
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
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });
      // Generic fallback uses anmelden variant (pin to visible h1, not Radix sr-only h2)
      await expect(
        page.getByTestId("bank-branded-login-heading"),
      ).toBeVisible();
      await expect(
        page.getByTestId("bank-branded-login-heading"),
      ).toContainText("Melden Sie sich bei Ihrer Bank an");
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
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });

      await page.getByTestId("bank-credentials-change").click();

      await expect(
        page.getByTestId("bank-branded-login"),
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

  test("Escape key behaves identically to Ändern (single cancel path)", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "comdirect" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      // Wait for dialog to be fully mounted before Radix can intercept Escape
      await expect(
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });
      await page.keyboard.press("Escape");   // Radix Dialog Esc → onOpenChange(false) → onCancel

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
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });

      await page.reload();

      await expect(
        page.getByTestId("bank-branded-login"),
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

test.describe("bank-credentials — adversarial + sanitization", () => {
  test("client cannot smuggle bankCredentials via uiMeta on bank-credentials submit", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      // Attempt: client sends own bankCredentials inside uiMeta payload
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        {
          data: {
            rawInput: { netkey: "real-user", pin: "real-pin" },
            uiMeta: {
              bankCredentials: { backdoor: "smuggled" },
              evilKey: "should be stripped or kept depending on policy",
            },
          },
        },
      );
      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();

      // Server's canonical bankCredentials wins; backdoor is not there.
      expect(body.uiMeta?.bankCredentials).toEqual({
        netkey: "real-user",
        pin: "real-pin",
      });
      expect(body.uiMeta?.bankCredentials).not.toHaveProperty("backdoor");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("eye toggle: clicking flips type=password ↔ type=text and aria-pressed", async ({
    page,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });

      const pinField = page.getByTestId("bank-credentials-field-pin");
      const toggle = page.getByTestId("bank-credentials-toggle-pin");

      await expect(pinField).toHaveAttribute("type", "password");
      await expect(toggle).toHaveAttribute("aria-pressed", "false");

      await toggle.click();

      await expect(pinField).toHaveAttribute("type", "text");
      await expect(toggle).toHaveAttribute("aria-pressed", "true");

      await toggle.click();

      await expect(pinField).toHaveAttribute("type", "password");
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("per-bank fields differ (Postbank 1 field, Comdirect 1 field, Sparda 2 fields)", async ({
    page,
  }) => {
    for (const { bank, fields } of [
      { bank: "postbank", fields: ["id"] },
      { bank: "comdirect", fields: ["username"] },
      { bank: "sparda-bank", fields: ["netkey", "pin"] },
    ]) {
      const session = await createCheckoutSession({
        currentStep: "bank-credentials",
        uiMeta: { selectedBank: bank },
      });
      try {
        await page.goto(`/checkout/${session.slug}`);
        await expect(
          page.getByTestId("bank-branded-login"),
        ).toBeVisible({ timeout: 5_000 });

        for (const fieldKey of fields) {
          await expect(
            page.getByTestId(`bank-credentials-field-${fieldKey}`),
          ).toBeVisible();
        }

        // Negative: fields NOT in this config must not render
        for (const key of [
          "username",
          "netkey",
          "customer-number",
          "id",
          "pin",
        ]) {
          if (!fields.includes(key)) {
            await expect(
              page.getByTestId(`bank-credentials-field-${key}`),
            ).toHaveCount(0);
          }
        }
      } finally {
        await deleteCheckoutSession(session.slug);
      }
    }
  });
});

test.describe("bank-credentials — failure scenarios", () => {
  test("config fetch 500 → error UI + retry button (not infinite skeleton)", async ({
    page,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      // Intercept the config endpoint and return 500
      await page.route(
        `**/api/checkout-sessions/${session.slug}/credentials-config`,
        (route) => route.fulfill({ status: 500, body: '{"error":"boom"}' }),
      );

      await page.goto(`/checkout/${session.slug}`);
      // React Query retries failing fetches 3 times by default (~exp backoff
      // 1s/2s/4s before isError flips). Give it ~15s headroom.
      await expect(
        page.getByTestId("bank-branded-login-error"),
      ).toBeVisible({ timeout: 15_000 });
      await expect(
        page.getByRole("button", { name: "Erneut versuchen" }),
      ).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("submit 500 → modal stays open, values preserved, no bankCredentials persisted", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      // Intercept the submit endpoint and 500
      await page.route(
        `**/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        (route) => route.fulfill({ status: 500, body: '{"error":"boom"}' }),
      );

      await page.goto(`/checkout/${session.slug}`);
      await expect(
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });

      await page.getByTestId("bank-credentials-field-netkey").fill("test-u");
      await page.getByTestId("bank-credentials-field-pin").fill("test-p");
      await page.getByTestId("bank-credentials-submit").click();

      // Modal still visible, values preserved
      await expect(
        page.getByTestId("bank-branded-login"),
      ).toBeVisible();
      await expect(
        page.getByTestId("bank-credentials-field-netkey"),
      ).toHaveValue("test-u");

      // Server uiMeta untouched
      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.uiMeta).not.toHaveProperty("bankCredentials");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("multiple consecutive Ändern cycles do not leak stale cache", async ({
    page,
  }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);

      // Cycle 1: Comdirect → credentials → Ändern → back to bank-select
      await clickBankInModal(page, "comdirect");
      await expect(
        page.getByTestId("bank-branded-login"),
      ).toBeVisible({ timeout: 5_000 });
      await expect(
        page.getByTestId("bank-credentials-bank-chip"),
      ).toContainText("Comdirect");
      await page.getByTestId("bank-credentials-change").click();
      await expect(
        page.getByTestId("bank-select-modal"),
      ).toBeVisible({ timeout: 5_000 });

      // Cycle 2: Postbank → credentials → check chip changed
      await clickBankInModal(page, "postbank");
      await expect(
        page.getByTestId("bank-credentials-bank-chip"),
      ).toContainText("Postbank", { timeout: 5_000 });
      await expect(
        page.getByTestId("bank-credentials-field-id"),
      ).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("invalid state: bank-credentials with bogus selectedBank → renderer returns null", async ({
    page,
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "__not_a_real_bank__" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);

      // Renderer's defensive null returns nothing; modal NOT visible.
      await expect(
        page.getByTestId("bank-branded-login"),
      ).toHaveCount(0);

      // Server submit also rejects with 400 (selectedBank not in BANKS)
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        { data: { rawInput: { netkey: "x", pin: "y" } } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("bank-credentials — canonical storage invariant", () => {
  test("credentials never duplicated into uiMeta.lastPayload", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "comdirect" },
    });
    try {
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        { data: { rawInput: { username: "secret@example.com" } } },
      );
      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();

      // Canonical location: bankCredentials
      expect(body.uiMeta?.bankCredentials).toEqual({
        username: "secret@example.com",
      });

      // lastPayload either absent or does not contain credentials
      if (body.uiMeta?.lastPayload) {
        expect(JSON.stringify(body.uiMeta.lastPayload)).not.toContain(
          "secret@example.com",
        );
      }
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("SessionEvent.payload records field names only, no values", async ({
    request,
  }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/bank-credentials/submit`,
        {
          data: {
            rawInput: { netkey: "alice", pin: "1234" },
          },
        },
      );
      // Query the DB directly via testPrisma — there's no public endpoint
      // for SessionEvent rows. SessionEvent has sessionId (FK to CheckoutSession.id),
      // not sessionSlug — so look up the session first.
      const { testPrisma } = await import("./fixtures/prisma");
      const sessionRow = await testPrisma.checkoutSession.findUnique({
        where: { slug: session.slug },
        select: { id: true },
      });
      expect(sessionRow).not.toBeNull();
      const events = await testPrisma.sessionEvent.findMany({
        where: {
          sessionId: sessionRow!.id,
          eventType: "step_submitted",
          stepKey: "bank-credentials",
        },
        orderBy: { id: "desc" },
        take: 1,
      });
      expect(events.length).toBeGreaterThan(0);
      const payload = events[0].payload as Record<string, unknown>;
      expect(payload.step).toBe("bank-credentials");
      expect(payload.fields).toEqual(["netkey", "pin"]);
      // Values must NOT appear
      const json = JSON.stringify(payload);
      expect(json).not.toContain("alice");
      expect(json).not.toContain("1234");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
