import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

import { useWishlist } from "@/context/useWishlist";
import { useCart } from "@/context/useCart";
import { formatPrice } from "@/utils/formatPrice";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = async (product) => {
    const ok = await addToCart(product, 1, { openDrawer: true });
    if (ok) {
      await removeFromWishlist(product._id || product.id);
    }
  };

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-14">
        <div className="mx-auto w-[min(1280px,92%)]">
          <header className="mb-10 border-b border-[#1E3557]/12 pb-6">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
              Saved Treasures
            </span>
            <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
              My Wishlist ({items.length})
            </h1>
          </header>

          {items.length === 0 ? (
            <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65 px-6 py-16 text-center">
              <Heart className="mx-auto h-12 w-12 text-[#1E3557]/35" strokeWidth={1.3} />
              <h2 className="mt-4 font-cormorant text-3xl font-semibold text-[#1E3557]">
                Your wishlist is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#1E3557]/75">
                Tap the heart icon on any handmade creation to save pieces you love for later.
              </p>
              <Button asChild className="mt-6">
                <Link to="/products">Explore Products</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((product) => {
                const id = product._id || product.id;
                const image = product.images?.[0] || product.image || "";
                const stock = Number(product.stock ?? 0);
                const categoryName =
                  typeof product.category === "object"
                    ? product.category?.name
                    : product.category;

                return (
                  <article
                    key={id}
                    className="flex flex-col overflow-hidden rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/65"
                  >
                    <Link
                      to={`/products/${id}`}
                      className="relative aspect-[4/5] overflow-hidden bg-[#EFE5D3]"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                      {stock <= 0 && (
                        <Badge
                          variant="destructive"
                          className="absolute left-3 top-3"
                        >
                          Out of Stock
                        </Badge>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        {categoryName && (
                          <span className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
                            {categoryName}
                          </span>
                        )}
                        <Link to={`/products/${id}`}>
                          <h2 className="mt-1 font-cormorant text-xl font-semibold text-[#1E3557] hover:text-[#B85A3A]">
                            {product.name}
                          </h2>
                        </Link>
                        <p className="mt-1 font-dm-sans text-base font-semibold text-[#1E3557]">
                          {formatPrice(product.price)}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          disabled={stock <= 0}
                          onClick={() => handleMoveToCart(product)}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Move to Bag
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeFromWishlist(id)}
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </PageTransition>
  );
}

export default Wishlist;
