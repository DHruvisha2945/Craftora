import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { RevealSection } from "@/components/common/MotionPrimitives";

const stories = [
  {
    number: "01",
    title: "The Beauty of Indian Crafts",
    description:
      "Discover the regional traditions, material honesty, and patient artistry shaping India's handmade heritage.",
    image: "/images/stories/indian-crafts.jpg",
    slug: "indian-crafts",
  },
  {
    number: "02",
    title: "Stories Behind the Artisans",
    description:
      "Meet the hands behind every creation—independent makers preserving timeless techniques in modern studios.",
    image: "/images/stories/artisan-stories.jpg",
    slug: "artisan-stories",
  },
  {
    number: "03",
    title: "The Art of Pottery & Ceramics",
    description:
      "Follow the quiet transformation from raw river clay on the wheel to kiln-fired vessels built for everyday rituals.",
    image: "/images/stories/pottery-story.jpg",
    slug: "pottery",
  },
];

function CraftStories() {
  return (
    <section className="bg-[#F7F1E5] py-20 lg:py-24">
      <div className="mx-auto w-[min(1280px,90%)]">
        <RevealSection className="mx-auto mb-12 max-w-2xl text-center">
          <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
            Craft Stories
          </span>
          <h2 className="mt-3 font-cormorant text-4xl font-medium text-[#1E3557] sm:text-5xl">
            Journal of Craft & Makers
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
            Reflections on Indian handcrafts, studio pottery, and the people
            keeping traditional and contemporary skills alive.
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {stories.map((story, idx) => (
            <RevealSection key={story.slug} delay={idx * 0.06}>
              <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/60">
                <Link
                  to={`/stories/${story.slug}`}
                  className="aspect-[16/11] overflow-hidden bg-[#EFE5D3]"
                >
                  <img
                    src={story.image}
                    alt={story.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
                      Story {story.number}
                    </span>
                    <h3 className="mt-2 font-cormorant text-2xl font-semibold text-[#1E3557]">
                      {story.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#1E3557]/80">
                      {story.description}
                    </p>
                  </div>

                  <Link
                    to={`/stories/${story.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:text-[#964428]"
                  >
                    Read Story <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CraftStories;
