import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { getProducts } from "@/services/productService";
import ProductCard from "@/components/product/ProductCard";
import { RevealSection } from "@/components/common/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";

function TrendingProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadTrending = async () => {
      try {
        const featuredRes = await getProducts({ featured: true, limit: 4 });
        const list = featuredRes?.products || [];
        if (list.length > 0) {
          if (active) setProducts(list.slice(0, 4));
        } else {
          const fallbackRes = await getProducts({ limit: 4 });
          if (active) setProducts(fallbackRes?.products || []);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTrending();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-t border-[#1E3557]/10 bg-[#EFE5D3]/45 py-20 lg:py-24">
      <div className="mx-auto w-[min(1280px,90%)]">
        <RevealSection className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Handpicked Creations
            </span>
            <h2 className="mt-3 font-cormorant text-4xl font-medium text-[#1E3557] sm:text-5xl">
              Trending Handmade Finds
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
              Authentic small-batch pieces straight from approved Indian artisan studios.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 border-b border-[#B85A3A] pb-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3557] hover:text-[#B85A3A]"
          >
            View All Products <ArrowUpRight className="h-4 w-4" />
          </Link>
        </RevealSection>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="space-y-3">
                <Skeleton className="aspect-[4/5] w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-10 text-center">
            <p className="font-cormorant text-2xl text-[#1E3557]">
              No products are currently listed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, idx) => (
              <RevealSection key={product._id} delay={idx * 0.05}>
                <ProductCard product={product} />
              </RevealSection>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default TrendingProducts;
