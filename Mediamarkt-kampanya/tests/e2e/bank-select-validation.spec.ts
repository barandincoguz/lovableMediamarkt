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
  test("forward path: non-region bank (postbank) advances directly to processing-loading and writes selectedBank", async ({
    request,
  }) => {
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

test.describe("Submit-route validation: select-bank-region", () => {
  test("forward valid region advances to processing-loading and writes selectedBankRegion", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      // First submit forward to select-bank-region (Sparkasse).
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      // Then submit forward in the region step.
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse" } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("processing-loading");
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
      expect(body.uiMeta?.selectedBankRegion).toBe("berliner-sparkasse");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("rejects unknown region for parent with 400", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "not-a-real-region" } } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("rejects when no parent bank in session", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank-region" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse" } } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("back returns to select-bank, removes only selectedBankRegion, preserves selectedBank", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      // Forward through select-bank → region.
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      // Pre-write selectedBankRegion via region forward.
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse" } } },
      );
      // Reset to select-bank-region for the back test.
      await setStep(session.slug, "select-bank-region");

      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { back: true } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("select-bank");
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
      expect(body.uiMeta).not.toHaveProperty("selectedBankRegion");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("cancel returns to select-provider, removes both keys", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse" } } },
      );
      await setStep(session.slug, "select-bank-region");

      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { cancel: true } } },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("select-provider");
      expect(body.uiMeta).not.toHaveProperty("selectedBank");
      expect(body.uiMeta).not.toHaveProperty("selectedBankRegion");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("rejects body with multiple flags (regionSlug + back) with 400", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      await setStep(session.slug, "select-bank-region");

      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse", back: true } } },
      );
      expect(res.status()).toBe(400);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("cancel with adversarial uiMeta cannot reintroduce selectedBank", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse" } } },
      );
      await setStep(session.slug, "select-bank-region");

      // Adversarial body: cancel + try to reintroduce selectedBank via uiMeta.
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        {
          data: {
            rawInput: { cancel: true },
            uiMeta: { selectedBank: "deutsche-bank", selectedBankRegion: "evil" },
          },
        },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.uiMeta).not.toHaveProperty("selectedBank");
      expect(body.uiMeta).not.toHaveProperty("selectedBankRegion");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("back with adversarial uiMeta cannot reintroduce selectedBankRegion", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse" } } },
      );
      await setStep(session.slug, "select-bank-region");

      // Adversarial body: back + try to reintroduce selectedBankRegion via uiMeta.
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        {
          data: {
            rawInput: { back: true },
            uiMeta: { selectedBankRegion: "evil" },
          },
        },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.currentStep).toBe("select-bank");
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
      expect(body.uiMeta).not.toHaveProperty("selectedBankRegion");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Adversarial uiMeta on forward/default paths (Codex catch)", () => {
  test("select-bank-region forward cannot poison selectedBank via client uiMeta", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      // Set up: bank picked legitimately.
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      // Adversarial region forward with poisoned uiMeta.
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        {
          data: {
            rawInput: { regionSlug: "berliner-sparkasse" },
            uiMeta: { selectedBank: "__proto__" },
          },
        },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      // selectedBank must remain the validated parent, not the poisoned value.
      expect(body.uiMeta?.selectedBank).toBe("sparkasse");
      expect(body.uiMeta?.selectedBankRegion).toBe("berliner-sparkasse");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("select-bank forward cannot smuggle selectedBankRegion via client uiMeta", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        {
          data: {
            rawInput: { bankSlug: "postbank" },
            uiMeta: { selectedBankRegion: "evil-region" },
          },
        },
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.uiMeta?.selectedBank).toBe("postbank");
      // selectedBankRegion must NOT be present — client cannot inject it on a non-region bank submit.
      expect(body.uiMeta).not.toHaveProperty("selectedBankRegion");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("bank-regions endpoint rejects __proto__ with 404", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      const res = await request.get(
        `/api/checkout-sessions/${session.slug}/bank-regions/__proto__`,
      );
      expect(res.status()).toBe(404);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Stale-submit 409 guard", () => {
  test("select-bank-region forward when session has moved to intro returns 409", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank-region" });
    try {
      // Operator moves the session back to intro (e.g. via reset-flow).
      await setStep(session.slug, "intro");

      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { regionSlug: "berliner-sparkasse" } } },
      );
      expect(res.status()).toBe(409);
      // uiMeta untouched — verify by GET
      const fetchRes = await request.get(`/api/checkout-sessions/${session.slug}`);
      const sessionAfter = await fetchRes.json();
      expect(sessionAfter.uiMeta).not.toHaveProperty("selectedBankRegion");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("select-bank-region back when session has moved to payment-warning returns 409", async ({ request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      // Set up a realistic state: bank picked, on region step.
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      // Operator pushes to payment-warning while customer's tab is still on region step.
      await setStep(session.slug, "payment-warning");

      const res = await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank-region/submit`,
        { data: { rawInput: { back: true } } },
      );
      expect(res.status()).toBe(409);
      // currentStep unchanged
      const fetchRes = await request.get(`/api/checkout-sessions/${session.slug}`);
      const sessionAfter = await fetchRes.json();
      expect(sessionAfter.currentStep).toBe("payment-warning");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
