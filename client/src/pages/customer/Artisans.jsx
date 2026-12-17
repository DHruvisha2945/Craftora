import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, ShieldCheck, Search } from "lucide-react";
import { getPublicShops } from "@/services/userService";
import { PageTransition, RevealSection } from "@/components/common/MotionPrimitives";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function Artisans() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    getPublicShops()
      .then((res) => {
        if (active) setShops(res?.shops || []);
      })
      .catch(() => {
        if (active) setShops([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = shops.filter((shop) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [
      shop.shopName,
      shop.artisan?.name,
      shop.city,
      shop.state,
      ...(shop.specialties || []),
      shop.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-16">
        <div className="mx-auto w-[min(1280px,92%)]">
          <header className="mx-auto mb-12 max-w-2xl text-center">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Independent Creators
            </span>
            <h1 className="mt-2 font-cormorant text-5xl font-medium text-[#1E3557]">
              Meet Our Artisans
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
              Behind every creation, there is a creator. Explore approved Indian
              craft studios and discover the hands behind each piece.
            </p>

            <div className="relative mx-auto mt-6 max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E3557]/55" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search studios by name, city, or craft..."
                className="pl-10"
              />
            </div>
          </header>

          {loading ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="space-y-3">
                  <Skeleton className="aspect-[4/5] w-full" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-12 text-center">
              <h2 className="font-cormorant text-3xl text-[#1E3557]">
                No artisan studios found
              </h2>
              <p className="mt-2 text-sm text-[#1E3557]/75">
                {query
                  ? `No approved studios matched "${query}".`
                  : "Approved artisan storefronts will appear here once published."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((shop, idx) => {
                const artisanName = shop.artisan?.name || shop.shopName;
                const location = [shop.city, shop.state]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <RevealSection key={shop._id} delay={idx * 0.05}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/65">
                      <Link
                        to={`/artisans/${shop._id}`}
                        className="relative aspect-[4/5] overflow-hidden bg-[#EFE5D3]"
                      >
                        {shop.profileImage ? (
                          <img
                            src={shop.profileImage}
                            alt={artisanName}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-cormorant text-5xl text-[#1E3557]/40">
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

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex flex-wrap gap-1.5">
                            {(shop.specialties || []).slice(0, 2).map((sp) => (
                              <Badge key={sp} variant="outline">
                                {sp}
                              </Badge>
                            ))}
                          </div>

                          <h2 className="mt-3 font-cormorant text-2xl font-semibold text-[#1E3557]">
                            {shop.shopName}
                          </h2>
                          <p className="text-xs font-medium text-[#1E3557]/70">
                            by {artisanName}
                          </p>

                          {location && (
                            <p className="mt-2 inline-flex items-center gap-1 text-xs text-[#1E3557]/75">
                              <MapPin className="h-3.5 w-3.5 text-[#C59B27]" />
                              {location}
                            </p>
                          )}

                          <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
                            {shop.description}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-[#1E3557]/12 pt-4">
                          <span className="text-xs text-[#1E3557]/70">
                            {shop.productCount || 0} creation
                            {shop.productCount === 1 ? "" : "s"}
                          </span>
                          <Link
                            to={`/artisans/${shop._id}`}
                            className="inline-flex items-center gap-1 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:text-[#964428]"
                          >
                            View Storefront <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </RevealSection>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </PageTransition>
  );
}

export default Artisans;
