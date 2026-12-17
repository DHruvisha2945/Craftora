import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { RevealSection } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";

function OurStoryBanner() {
  return (
    <section
      className="relative overflow-hidden py-24 text-[#F7F1E5]"
      style={{
        backgroundImage:
          "linear-gradient(100deg, rgba(30, 53, 87, 0.94) 0%, rgba(30, 53, 87, 0.84) 55%, rgba(30, 53, 87, 0.72) 100%), url('/images/stories/craftora-story.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="mx-auto w-[min(1280px,90%)]">
        <RevealSection className="max-w-2xl">
          <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">
            Our Mission
          </span>

          <h2 className="mt-4 font-cormorant text-4xl font-medium leading-[1.08] text-[#F7F1E5] sm:text-5xl lg:text-6xl">
            Behind every creation, there is a creator.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-[#F7F1E5]/85">
            Craftora connects independent Indian artisans directly with customers
            who value thoughtful, authentic handmade goods—championing honest
            materials, transparent studio stories, and enduring craft.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link to="/about">
                Discover Our Story <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-[#F7F1E5]/45 text-[#F7F1E5] hover:bg-[#F7F1E5] hover:text-[#1E3557]"
            >
              <Link to="/register">Join as an Artisan</Link>
            </Button>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}

export default OurStoryBanner;
