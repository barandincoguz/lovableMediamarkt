import type { ProductCard as ProductCardData } from "@/contracts/catalog";
import { ProductCardTw } from "./ProductCardTw";

type Props = {
  title: string;
  products: ProductCardData[];
  cols?: 4 | 6;
};

export function ProductSectionTw({ title, products, cols = 4 }: Props) {
  const gridCls =
    cols === 6
      ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4"
      : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4";

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-5">{title}</h2>
        <div className={gridCls}>
          {products.map((p) => (
            <ProductCardTw key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProductSectionTw;
