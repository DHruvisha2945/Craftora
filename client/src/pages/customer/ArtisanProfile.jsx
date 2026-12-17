import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, ShieldCheck, ArrowLeft } from "lucide-react";
import { getPublicShopDetails } from "@/services/userService";
import ProductCard from "@/components/product/ProductCard";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function ArtisanProfile() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);

    getPublicShopDetails(id)
      .then((res) => {
        if (active) {
          setShop(res?.shop || null);
          setProducts(res?.products || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setShop(null);
          setError(
            err?.response?.data?.message || "Artisan storefront not found."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto w-[min(1280px,92%)] py-16 space-y-8">
        <Skeleton className="h-56 w-full" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="aspect-[4/5] w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-cormorant text-4xl font-semibold text-[#1E3557]">
          Studio Not Found
        </h1>
        <p className="mt-3 text-sm text-[#1E3557]/75">{error}</p>
        <Button asChild className="mt-6">
          <Link to="/artisans">Back to All Artisans</Link>
        </Button>
      </main>
    );
  }

  const artisanName = shop.artisan?.name || shop.shopName;
  const location = [shop.city, shop.state, shop.country]
    .filter(Boolean)
    .join(", ");

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] pb-20 pt-8">
        <div className="mx-auto w-[min(1280px,92%)]">
          <Link
            to="/artisans"
            className="mb-6 inline-flex items-center gap-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Artisans
          </Link>

          <section className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/70 p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[220px_1fr]">
              <div className="aspect-[4/5] overflow-hidden rounded-sm border border-[#1E3557]/15 bg-[#F7F1E5]">
                {shop.profileImage ? (
                  <img
                    src={shop.profileImage}
                    alt={artisanName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-cormorant text-6xl text-[#1E3557]/35">
                    {artisanName.charAt(0)}
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="brass">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#C59B27]" />
                    Approved Craftora Artisan
                  </Badge>
                  {location && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3557]/80">
                      <MapPin className="h-3.5 w-3.5 text-[#B85A3A]" />
                      {location}
                    </span>
                  )}
                </div>

                <h1 className="mt-3 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
                  {shop.shopName}
                </h1>
                <p className="mt-1 font-montserrat text-xs uppercase tracking-[0.16em] text-[#B85A3A]">
                  Studio of {artisanName}
                  {shop.tagline ? ` · ${shop.tagline}` : ""}
                </p>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#1E3557]/85">
                  {shop.description}
                </p>

                {shop.story && (
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#1E3557]/75">
                    {shop.story}
                  </p>
                )}

                {shop.specialties?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {shop.specialties.map((spec) => (
                      <Badge key={spec} variant="secondary">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="mt-14">
            <div className="mb-8 flex items-end justify-between border-b border-[#1E3557]/12 pb-4">
              <div>
                <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
                  Studio Collection
                </span>
                <h2 className="mt-1 font-cormorant text-3xl font-semibold text-[#1E3557]">
                  Creations by {artisanName} ({products.length})
                </h2>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-10 text-center">
                <p className="font-cormorant text-2xl text-[#1E3557]">
                  New creations coming soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </PageTransition>
  );
}

export default ArtisanProfile;
