import Footer from "@/components/Footer";
import Top from "@/components/TopDown";
import { CartClient } from "@/components/cart/CartClient";
import { StoreHeader } from "@/components/layout/StoreHeader";

export default function CartPage() {
  return (
    <main>
      <StoreHeader />
      <Top />
      <CartClient />
      <Footer />
    </main>
  );
}
