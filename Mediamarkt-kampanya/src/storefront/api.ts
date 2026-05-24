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

export async function fetchPanelProducts() {
  const response = await fetch("/api/panel/products", { cache: "no-store" });
  return handleResponse<any[]>(response);
}

export async function fetchPanelCategories() {
  const response = await fetch("/api/panel/categories", { cache: "no-store" });
  return handleResponse<{ id: number; name: string; slug: string }[]>(response);
}

export async function createPanelProduct(data: Record<string, unknown>) {
  const response = await fetch("/api/panel/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<any>(response);
}

export async function updatePanelProduct(id: number, data: Record<string, unknown>) {
  const response = await fetch(`/api/panel/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<any>(response);
}

export async function deletePanelProduct(id: number) {
  const response = await fetch(`/api/panel/products/${id}`, { method: "DELETE" });
  return handleResponse<{ ok: boolean }>(response);
}

export async function hardDeletePanelProduct(id: number) {
  const response = await fetch(`/api/panel/products/${id}?hard=true`, { method: "DELETE" });
  return handleResponse<{ ok: boolean }>(response);
}

export type BulkProductAction = "activate" | "deactivate" | "hard-delete";

export async function bulkPanelProducts(action: BulkProductAction, ids: number[]) {
  const response = await fetch("/api/panel/products/bulk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ids }),
  });
  return handleResponse<{ action: BulkProductAction; affected: number }>(response);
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
