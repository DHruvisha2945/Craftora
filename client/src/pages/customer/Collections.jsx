import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CURATED_COLLECTIONS } from "@/utils/constants";
import { PageTransition, RevealSection } from "@/components/common/MotionPrimitives";

function Collections() {
  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-16">
        <div className="mx-auto w-[min(1280px,92%)]">
          <header className="mx-auto mb-12 max-w-2xl text-center">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Curated Edits
            </span>
            <h1 className="mt-2 font-cormorant text-5xl font-medium text-[#1E3557]">
              Handmade Collections
            </h1>
            <p className="mt-3 text-sm text-[#1E3557]/80">
              Thoughtfully grouped themes designed for living spaces, daily rituals, and memorable gifting.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {CURATED_COLLECTIONS.map((col, idx) => (
              <RevealSection key={col.slug} delay={idx * 0.05}>
                <Link
                  to={`/products?collection=${col.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/65 transition-shadow hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE5D3]">
                    <img
                      src={col.image}
                      alt={col.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 bg-[#1E3557] px-3 py-1 font-montserrat text-[10px] font-semibold tracking-[0.16em] text-[#F7F1E5]">
                      {col.number}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B85A3A]">
                        {col.tagline}
                      </span>
                      <h2 className="mt-2 font-cormorant text-3xl font-semibold text-[#1E3557]">
                        {col.name}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#1E3557]/80">
                        {col.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] group-hover:text-[#964428]">
                      Explore Collection <ArrowUpRight className="h-4 w-4" />
                    </span>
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

export default Collections;
