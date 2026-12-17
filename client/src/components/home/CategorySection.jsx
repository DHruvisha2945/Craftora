import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/utils/constants";
import { RevealSection } from "@/components/common/MotionPrimitives";

function CategorySection() {
  return (
    <section className="bg-[#F7F1E5] py-20 lg:py-24" id="categories">
      <div className="mx-auto w-[min(1280px,90%)]">
        <RevealSection className="mx-auto mb-12 max-w-2xl text-center">
          <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
            Shop by Category
          </span>
          <h2 className="mt-3 font-cormorant text-4xl font-medium text-[#1E3557] sm:text-5xl">
            Find Your Kind of Craft
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
            From delicate adornments to earthbound ceramics and thoughtful
            keepsakes, explore six curated craft disciplines.
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCT_CATEGORIES.map((category, index) => (
            <RevealSection key={category.slug} delay={index * 0.05}>
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-sm bg-[#1E3557]"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div
                  className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-90"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(30, 53, 87, 0.92) 0%, rgba(30, 53, 87, 0.35) 55%, transparent 100%)",
                  }}
                />

                <div className="absolute inset-x-6 bottom-6 z-10 text-[#F7F1E5]">
                  <span className="font-montserrat text-[10px] font-medium uppercase tracking-[0.18em] text-[#C59B27]">
                    {category.tagline}
                  </span>
                  <div className="mt-1.5 flex items-end justify-between gap-3">
                    <h3 className="font-cormorant text-2xl font-semibold text-[#F7F1E5] sm:text-3xl">
                      {category.name}
                    </h3>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#F7F1E5]/30 text-[#F7F1E5] transition-colors group-hover:border-[#B85A3A] group-hover:bg-[#B85A3A]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategorySection;
