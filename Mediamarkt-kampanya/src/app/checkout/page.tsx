import Footer from "@/components/Footer";
import Top from "@/components/TopDown";
import { CheckoutLauncher } from "@/components/checkout/CheckoutLauncher";
import { StoreHeader } from "@/components/layout/StoreHeader";

export default function CheckoutPage() {
  return (
    <main>
      <StoreHeader />
      <Top />
      <CheckoutLauncher />
      <Footer />
    </main>
  );
}
