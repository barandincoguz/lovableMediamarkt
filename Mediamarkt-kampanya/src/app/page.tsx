import { SiteFooter } from "@/components/layout/SiteFooter";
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

      {/* Red hero banner — matches Lovable's "Die besten Angebote & Aktionen" */}
      <section className="bg-[hsl(var(--header-bg))] text-white">
        <div className="container mx-auto px-4 py-10">
          <h1 className="italic font-black text-3xl md:text-4xl">
            Die besten Angebote &amp; Aktionen
          </h1>
        </div>
      </section>

      <ProductRail products={products} />
      <SiteFooter />
    </main>
  );
}
