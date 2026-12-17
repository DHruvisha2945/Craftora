import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useRef } from "react";
import heroImage from "@/assets/hero.png";
import { Button } from "@/components/ui/button";

function Hero() {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [0, 70]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[640px] lg:min-h-[700px] overflow-hidden bg-[#1E3557] text-[#F7F1E5]"
    >
      <motion.img
        src={heroImage}
        alt="Indian handmade pottery, jewellery, and handloom craftsmanship"
        style={shouldReduceMotion ? undefined : { y: imageY }}
        initial={shouldReduceMotion ? false : { scale: 1.07, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(95deg, rgba(30, 53, 87, 0.92) 0%, rgba(30, 53, 87, 0.74) 48%, rgba(30, 53, 87, 0.25) 100%)",
        }}
      />

      {/* Subtle floating antique brass editorial frame */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute right-[6%] top-14 hidden h-72 w-56 border border-[#C59B27]/35 bg-[#F7F1E5]/5 backdrop-blur-[2px] lg:block"
        >
          <div className="flex h-full flex-col justify-between p-5">
            <span className="font-montserrat text-[9px] uppercase tracking-[0.22em] text-[#C59B27]">
              Craftora Studio
            </span>
            <div>
              <p className="font-cormorant text-xl italic text-[#F7F1E5]">
                "Behind every creation, there is a creator."
              </p>
              <div className="mt-3 h-px w-12 bg-[#C59B27]" />
            </div>
          </div>
        </motion.div>
      )}

      <div className="relative z-10 mx-auto flex min-h-[640px] lg:min-h-[700px] w-[min(1280px,90%)] flex-col justify-center py-20">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="inline-flex items-center gap-2 font-montserrat text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C59B27]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Made by hand. Meant to be cherished.</span>
        </motion.div>

        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-5 max-w-2xl font-cormorant text-5xl font-medium leading-[1.02] text-[#F7F1E5] sm:text-6xl lg:text-7xl"
        >
          Timeless Indian Craft, Shaped by Independent Hands.
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.32 }}
          className="mt-6 max-w-xl text-base leading-relaxed text-[#F7F1E5]/85"
        >
          Explore authentic handmade jewellery, handwoven accessories, studio
          ceramics, folk paintings, and thoughtful keepsakes—sourced directly
          from India&apos;s independent artisans.
        </motion.p>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.44 }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Button asChild size="lg" className="px-8">
            <Link to="/products">
              Shop Now <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-[#F7F1E5]/45 text-[#F7F1E5] hover:border-[#C59B27] hover:bg-[#F7F1E5] hover:text-[#1E3557]"
          >
            <Link to="/collections">Explore Collections</Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
