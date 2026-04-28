import { redirect } from "next/navigation";
import { PanelDashboard } from "@/components/panel/PanelDashboard";
import { isPanelAuthorized } from "@/lib/panel-auth";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { PanelErrorFallback } from "@/components/common/PanelErrorFallback";

export default async function PanelPage() {
  if (!(await isPanelAuthorized())) {
    redirect("/panel-login");
  }

  return (
    <ErrorBoundary FallbackComponent={PanelErrorFallback} context="panel">
      <PanelDashboard />
    </ErrorBoundary>
  );
}
