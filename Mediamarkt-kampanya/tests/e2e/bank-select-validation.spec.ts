import { test, expect } from "@playwright/test";
import { createCheckoutSession, deleteCheckoutSession, setStep } from "./fixtures/checkout";

test.describe("Submit-route validation: select-provider", () => {
  test("rejects inactive provider id with 400", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-provider" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-provider/submit`,
        { data: { rawInput: { provider: "klarna" } } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("accepts direktueberweisung and advances to select-bank", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-provider" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-provider/submit`,
        { data: { rawInput: { provider: "direktueberweisung" } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("select-bank");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Submit-route validation: select-bank", () => {
  test("forward path: valid bankSlug advances to processing-loading and writes selectedBank", async ({
    request,
  }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("processing-loading");
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("rejects unknown bankSlug with 400", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "not-a-real-bank" } } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("rejects body with both bankSlug and cancel", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse", cancel: true } } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("rejects empty body (neither field)", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: {} } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("cancel sentinel: reverses to select-provider and removes selectedBank key", async ({
    request,
  }) => {
    // First seed a session that already has selectedBank set.
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      // Seed selectedBank via forward path
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      // Reset back to select-bank to test cancel
      await setStep(session.slug, "select-bank");

      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { cancel: true } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("select-provider");
      // Key should be ABSENT, not just undefined-valued. Read after cancel:
      expect(body.uiMeta).not.toHaveProperty("selectedBank");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Lazy-fetch endpoint: GET /bank-regions/[parentSlug]", () => {
  test("returns 200 with Sparkasse region list", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.get(
        `/api/checkout-sessions/${session.slug}/bank-regions/sparkasse`,
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(Array.isArray(body.regions)).toBe(true);
      expect(body.regions.length).toBeGreaterThan(200);
      // Sanity: every region has slug + name strings
      for (const r of body.regions.slice(0, 5)) {
        expect(typeof r.slug).toBe("string");
        expect(typeof r.name).toBe("string");
      }
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("returns 404 for non-region bank (postbank)", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.get(
        `/api/checkout-sessions/${session.slug}/bank-regions/postbank`,
      );
      expect(res.status()).toBe(404);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("select-bank conditional branch on hasRegions", () => {
  test("Sparkasse (hasRegions=true) advances to select-bank-region", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("select-bank-region");
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Postbank (hasRegions undefined) advances to processing-loading (no regression)", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "postbank" } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("processing-loading");
      expect(body.uiMeta?.selectedBank).toBe("postbank");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
