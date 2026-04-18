import Footer from "@/components/Footer";
import { ProductRail } from "@/components/catalog/ProductRail";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { getHomepageCatalog } from "@/core/catalog/service";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products } = await getHomepageCatalog();

  return (
    <main className={styles.page}>
      <StoreHeader />
      <ProductRail products={products} />
      <Footer />
    </main>
  );
}
