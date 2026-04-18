import Image from "next/image";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Top from "@/components/TopDown";
import { ProductDetailClient } from "@/components/catalog/ProductDetailClient";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { getProductBySlug } from "@/core/catalog/service";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params
}: {
  params: { slug: string };
}) {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  return (
    <main>
      <StoreHeader />
      <Top />
      <section className={styles.page}>
        <div className={styles.media}>
          <Image src={product.imageUrl} alt={product.name} width={640} height={440} />
        </div>
        <div className={styles.content}>
          <p className={styles.category}>{product.category.name}</p>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <ProductDetailClient product={product} />
        </div>
      </section>
      <Footer />
    </main>
  );
}
