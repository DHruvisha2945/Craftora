import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CURATED_COLLECTIONS } from "@/utils/constants";
import { RevealSection } from "@/components/common/MotionPrimitives";

function CollectionSection() {
  return (
    <section className="border-y border-[#1E3557]/10 bg-[#EFE5D3]/65 py-20 lg:py-24">
      <div className="mx-auto w-[min(1280px,90%)]">
        <RevealSection className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Curated Collections
            </span>
            <h2 className="mt-3 font-cormorant text-4xl font-medium text-[#1E3557] sm:text-5xl">
              Edits for Every Space & Ritual
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
              Thoughtfully assembled collections uniting traditional skill with
              warm, contemporary living.
            </p>
          </div>

          <Link
            to="/collections"
            className="inline-flex items-center gap-2 border-b border-[#B85A3A] pb-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3557] hover:text-[#B85A3A]"
          >
            View All Collections <ArrowUpRight className="h-4 w-4" />
          </Link>
        </RevealSection>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {CURATED_COLLECTIONS.map((collection, idx) => (
            <RevealSection key={collection.slug} delay={idx * 0.05}>
              <Link
                to={`/products?collection=${collection.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#1E3557]/12 bg-[#F7F1E5] transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#EFE5D3]">
                  <img
                    src={collection.image}
                    alt={collection.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 bg-[#1E3557]/85 px-2.5 py-1 font-montserrat text-[10px] font-semibold tracking-[0.16em] text-[#F7F1E5]">
                    {collection.number}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <span className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
                      {collection.tagline}
                    </span>
                    <h3 className="mt-1.5 font-cormorant text-2xl font-semibold text-[#1E3557]">
                      {collection.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#1E3557]/75">
                      {collection.description}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 font-montserrat text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] group-hover:text-[#964428]">
                    Explore Edit <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CollectionSection;
