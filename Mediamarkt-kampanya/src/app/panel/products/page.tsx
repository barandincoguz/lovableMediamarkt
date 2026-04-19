import { redirect } from "next/navigation";
import { isPanelAuthorized } from "@/lib/panel-auth";
import { ProductsPage } from "@/components/panel/products/ProductsPage";

export default async function PanelProductsPage() {
  if (!(await isPanelAuthorized())) {
    redirect("/panel-login");
  }

  return <ProductsPage />;
}
