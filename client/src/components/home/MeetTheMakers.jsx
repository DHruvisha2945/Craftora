import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, ShieldCheck } from "lucide-react";
import { getPublicShops } from "@/services/userService";
import { RevealSection } from "@/components/common/MotionPrimitives";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function MeetTheMakers() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadShops = async () => {
      try {
        const res = await getPublicShops();
        if (active) {
          setShops((res?.shops || []).slice(0, 3));
        }
      } catch {
        if (active) setShops([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadShops();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-[#F7F1E5] py-20 lg:py-24" id="makers">
      <div className="mx-auto w-[min(1280px,90%)]">
        <RevealSection className="mx-auto mb-12 max-w-2xl text-center">
          <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
            The Hands Behind the Craft
          </span>
          <h2 className="mt-3 font-cormorant text-4xl font-medium text-[#1E3557] sm:text-5xl">
            Meet the Makers
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
            Approved independent artisans sharing generations of regional
            skill, patience, and studio craft.
          </p>
        </RevealSection>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3] p-4"
              >
                <Skeleton className="aspect-[4/5] w-full bg-[#F7F1E5]/70" />
                <Skeleton className="mt-4 h-6 w-2/3 bg-[#F7F1E5]/70" />
                <Skeleton className="mt-2 h-4 w-full bg-[#F7F1E5]/70" />
              </div>
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-10 text-center">
            <p className="font-cormorant text-2xl text-[#1E3557]">
              Artisan studios are being curated.
            </p>
            <p className="mt-2 text-sm text-[#1E3557]/75">
              Visit our artisans directory to explore independent creators as they join.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {shops.map((shop, idx) => {
              const artisanName = shop.artisan?.name || shop.shopName;
              const location = [shop.city, shop.state].filter(Boolean).join(", ");
              const specialty = shop.specialties?.[0] || "Handmade Craft";

              return (
                <RevealSection key={shop._id} delay={idx * 0.08}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/65">
                    <Link
                      to={`/artisans/${shop._id}`}
                      className="relative aspect-[4/5] overflow-hidden bg-[#EFE5D3]"
                    >
                      {shop.profileImage ? (
                        <img
                          src={shop.profileImage}
                          alt={artisanName}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-cormorant text-4xl text-[#1E3557]/40">
                          {artisanName.charAt(0)}
                        </div>
                      )}
                      <Badge
                        variant="brass"
                        className="absolute left-3 top-3 bg-[#F7F1E5]/95"
                      >
                        <ShieldCheck className="h-3 w-3 text-[#C59B27]" />
                        Approved Artisan
                      </Badge>
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-6 text-center">
                      <div>
                        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B85A3A]">
                          {specialty}
                        </span>
                        <h3 className="mt-1.5 font-cormorant text-2xl font-semibold text-[#1E3557]">
                          {shop.shopName || artisanName}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-[#1E3557]/70">
                          by {artisanName}
                        </p>

                        {location && (
                          <p className="mt-2 inline-flex items-center justify-center gap-1 text-xs text-[#1E3557]/75">
                            <MapPin className="h-3.5 w-3.5 text-[#C59B27]" />
                            {location}
                          </p>
                        )}

                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#1E3557]/80">
                          {shop.description}
                        </p>
                      </div>

                      <Link
                        to={`/artisans/${shop._id}`}
                        className="mt-5 inline-flex items-center justify-center gap-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:text-[#964428]"
                      >
                        View Profile <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </RevealSection>
              );
            })}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/artisans"
            className="inline-flex items-center gap-2 border-b border-[#B85A3A] pb-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E3557] hover:text-[#B85A3A]"
          >
            Meet All Artisans <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default MeetTheMakers;
