import { redirect } from "next/navigation";
import { PanelDashboard } from "@/components/panel/PanelDashboard";
import { isPanelAuthorized } from "@/lib/panel-auth";

export default async function PanelPage() {
  if (!(await isPanelAuthorized())) {
    redirect("/panel-login");
  }

  return <PanelDashboard />;
}
