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
