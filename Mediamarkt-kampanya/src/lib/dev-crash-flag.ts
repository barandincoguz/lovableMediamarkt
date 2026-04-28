// Dev-only test instrumentation. Lets E2E tests (and humans) trigger a render
// crash inside CheckoutExperience or PanelDashboard via ?__force_crash to
// verify the surrounding ErrorBoundary catches it.
//
// Constant-folded to `false` in production bundles (NODE_ENV === "production"),
// so the entire branch is dead-code eliminated by Webpack — zero runtime cost
// in the production bundle.
export function shouldForceCrashForTest(): boolean {
  if (typeof window === "undefined") return false;
  if (process.env.NODE_ENV === "production") return false;
  return new URLSearchParams(window.location.search).has("__force_crash");
}
