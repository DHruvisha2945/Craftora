import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";

function NotFound() {
  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-24">
        <div className="mx-auto max-w-lg px-6 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#EFE5D3] text-[#B85A3A]">
            <Compass className="h-7 w-7" />
          </div>
          <p className="mt-6 font-montserrat text-xs font-semibold uppercase tracking-[0.24em] text-[#B85A3A]">
            Error 404
          </p>
          <h1 className="mt-2 font-cormorant text-5xl font-semibold text-[#1E3557]">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
            The page you are looking for may have moved or no longer exists.
            Return to Craftora to explore handmade creations.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/">Back to Home</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/products">Shop All Products</Link>
            </Button>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

export default NotFound;
