import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Home, Share2, Star } from "lucide-react";
import Footer from "@/components/Footer";
import Top from "@/components/TopDown";
import {
  ProductDetailClient,
  ProductImageGallery
} from "@/components/catalog/ProductDetailClient";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { getProductBySlug } from "@/core/catalog/service";
import {
  getRating,
  getReviewCount
} from "@/components/catalog/product-presentation";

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

  const rating = getRating(product.id);
  const reviewCount = getReviewCount(product.id);

  return (
    <main className="bg-background text-mm-text">
      <StoreHeader />
      <Top />
      <section className="mx-auto max-w-[1400px] px-4 pb-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="py-3 font-sans">
          <ol className="flex flex-wrap items-center gap-1 text-[14px] leading-5 text-mm-text">
            <li className="flex items-center">
              <Link href="/" aria-label="Startseite" className="p-1 hover:text-mm-red">
                <Home className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4 text-mm-text-muted" strokeWidth={1.5} />
              <span className="font-medium underline underline-offset-2">
                {product.category.name}
              </span>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4 text-mm-text-muted" strokeWidth={1.5} />
              <span className="font-semibold underline underline-offset-2">
                {product.name}
              </span>
            </li>
          </ol>
        </nav>

        <div
          id="pdp-overview"
          className="grid grid-cols-1 gap-8 pb-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10"
        >
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-3">
                  <h1 className="font-sans text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-mm-text md:text-[32px] md:leading-[38px]">
                    {product.name}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] leading-5">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${rating.toFixed(1)} von 5 Sternen`}
                    >
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className="h-[18px] w-[18px] fill-current text-mm-red"
                          strokeWidth={0}
                        />
                      ))}
                    </div>
                    <span className="font-semibold text-mm-text">
                      {rating.toFixed(1)} ({reviewCount} Bewertungen)
                    </span>
                  </div>

                  {product.badge ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="rounded-full bg-mm-badge-bg px-3 py-[5px] text-[13px] font-bold uppercase tracking-wide text-mm-badge-fg">
                        {product.badge}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-full p-2 text-mm-text-muted">
                  <Share2 className="h-5 w-5" strokeWidth={1.75} />
                </div>
              </div>
            </div>

            <ProductImageGallery product={product} />

            <section
              id="product-description"
              className="rounded-md bg-white p-6 shadow-sm ring-1 ring-mm-border"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-full bg-mm-summary px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-mm-text-muted">
                  {product.category.name}
                </span>
                <span className="text-sm text-mm-text-muted">Produktbeschreibung</span>
              </div>
              <p className="text-[15px] leading-7 text-mm-text-muted">
                {product.description}
              </p>
            </section>
          </div>

          <div className="lg:sticky lg:top-6 lg:self-start">
            <ProductDetailClient product={product} />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
