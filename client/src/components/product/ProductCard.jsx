import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Heart, ShoppingBag, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useCart } from "@/context/useCart";
import { useWishlist } from "@/context/useWishlist";
import { formatPrice } from "@/utils/formatPrice";
import { TiltCard } from "@/components/common/MotionPrimitives";
import { QuickViewDialog } from "@/components/product/QuickViewDialog";
import { Badge } from "@/components/ui/badge";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  if (!product) return null;

  const productId = product._id || product.id;
  const image = product.mainImage || product.images?.[0] || product.image || "";
  const categoryName =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;
  const artisanName =
    typeof product.artisan === "object"
      ? product.artisan?.name
      : product.artisan;
  const stock = Number(product.stock ?? 0);
  const saved = isWishlisted(productId);

  return (
    <>
      <TiltCard className="h-full">
        <article className="group flex h-full flex-col rounded-sm border border-[#1E3557]/10 bg-[#EFE5D3]/55 transition-shadow duration-300 hover:shadow-lg">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#EFE5D3]">
            <Link to={`/products/${productId}`} className="block h-full w-full">
              {image ? (
                <img
                  src={image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#1E3557]/50">
                  Image unavailable
                </div>
              )}
            </Link>

            {stock <= 0 ? (
              <Badge
                variant="destructive"
                className="absolute left-3 top-3"
              >
                Out of Stock
              </Badge>
            ) : stock <= 5 ? (
              <Badge
                variant="brass"
                className="absolute left-3 top-3 bg-[#F7F1E5]/95"
              >
                Only {stock} left
              </Badge>
            ) : null}

            <div className="absolute right-3 top-3 flex flex-col gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={() => toggleWishlist(product)}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                className="grid h-9 w-9 place-items-center rounded-full border border-[#1E3557]/10 bg-[#F7F1E5]/95 text-[#1E3557] shadow-xs transition-colors hover:border-[#B85A3A] hover:text-[#B85A3A]"
              >
                <Heart
                  size={16}
                  fill={saved ? "#B85A3A" : "none"}
                  color={saved ? "#B85A3A" : "currentColor"}
                />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setQuickViewOpen(true)}
                aria-label={`Quick view ${product.name}`}
                className="grid h-9 w-9 place-items-center rounded-full border border-[#1E3557]/10 bg-[#F7F1E5]/95 text-[#1E3557] shadow-xs transition-colors hover:border-[#B85A3A] hover:text-[#B85A3A]"
              >
                <Eye size={16} />
              </motion.button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, 1, { openDrawer: true })}
              disabled={stock <= 0}
              className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-[#1E3557] py-3 font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F7F1E5] transition-transform duration-300 hover:bg-[#B85A3A] group-hover:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#1E3557]/70"
            >
              <ShoppingBag size={14} />
              {stock > 0 ? "Add to Bag" : "Out of Stock"}
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between p-4">
            <div>
              {categoryName && (
                <span className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.18em] text-[#B85A3A]">
                  {categoryName}
                </span>
              )}

              <Link to={`/products/${productId}`}>
                <h3 className="mt-1.5 font-cormorant text-xl font-semibold leading-snug text-[#1E3557] transition-colors group-hover:text-[#B85A3A]">
                  {product.name}
                </h3>
              </Link>

              <p className="mt-1 text-xs text-[#1E3557]/75">
                Crafted by {artisanName || "Independent Artisan"}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#1E3557]/12 pt-3">
              <span className="font-dm-sans text-base font-semibold text-[#1E3557]">
                {formatPrice(product.price)}
              </span>

              <Link
                to={`/products/${productId}`}
                className="inline-flex items-center gap-1 font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B85A3A] transition-colors hover:text-[#964428]"
              >
                Details <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </article>
      </TiltCard>

      <QuickViewDialog
        product={product}
        open={quickViewOpen}
        onOpenChange={setQuickViewOpen}
      />
    </>
  );
}

export default ProductCard;
