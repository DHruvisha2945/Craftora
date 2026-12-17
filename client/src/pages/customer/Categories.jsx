import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/utils/constants";
import { PageTransition, RevealSection } from "@/components/common/MotionPrimitives";

function Categories() {
  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-16">
        <div className="mx-auto w-[min(1280px,92%)]">
          <header className="mx-auto mb-12 max-w-2xl text-center">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Explore by Discipline
            </span>
            <h1 className="mt-2 font-cormorant text-5xl font-medium text-[#1E3557]">
              Shop by Category
            </h1>
            <p className="mt-3 text-sm text-[#1E3557]/80">
              Six curated craft categories celebrating India&apos;s finest handmade creations.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCT_CATEGORIES.map((category, idx) => (
              <RevealSection key={category.slug} delay={idx * 0.05}>
                <Link
                  to={`/products?category=${encodeURIComponent(category.name)}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-sm bg-[#1E3557]"
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(30, 53, 87, 0.92), rgba(30, 53, 87, 0.3), transparent)",
                    }}
                  />
                  <div className="absolute inset-x-6 bottom-6 z-10 flex items-end justify-between text-[#F7F1E5]">
                    <div>
                      <span className="font-montserrat text-[10px] uppercase tracking-[0.18em] text-[#C59B27]">
                        {category.tagline}
                      </span>
                      <h2 className="mt-1 font-cormorant text-3xl font-semibold text-[#F7F1E5]">
                        {category.name}
                      </h2>
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-[#F7F1E5]" />
                  </div>
                </Link>
              </RevealSection>
            ))}
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

export default Categories;
