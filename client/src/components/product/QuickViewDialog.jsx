import { Link } from "react-router-dom";
import { Heart, ShoppingBag, ArrowUpRight, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/useCart";
import { useWishlist } from "@/context/useWishlist";
import { formatPrice } from "@/utils/formatPrice";

export function QuickViewDialog({ product, open, onOpenChange }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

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

  const handleAdd = async () => {
    const ok = await addToCart(product, 1, { openDrawer: true });
    if (ok) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-[#F7F1E5]">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[4/5] bg-[#EFE5D3] overflow-hidden">
            {image ? (
              <img
                src={image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#1E3557]/50">
                Image unavailable
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 md:p-8">
            <div>
              <DialogHeader>
                {categoryName && (
                  <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B85A3A]">
                    {categoryName}
                  </span>
                )}
                <DialogTitle className="mt-1.5 text-3xl text-[#1E3557]">
                  {product.name}
                </DialogTitle>
                <DialogDescription className="text-xs uppercase tracking-[0.12em] text-[#1E3557]/70">
                  Crafted by {artisanName || "Independent Artisan"}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 flex items-center gap-3">
                <span className="font-dm-sans text-2xl font-semibold text-[#1E3557]">
                  {formatPrice(product.price)}
                </span>
                <Badge variant={stock > 0 ? "brass" : "destructive"}>
                  {stock > 0 ? `${stock} in stock` : "Out of stock"}
                </Badge>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#1E3557]/85">
                {product.shortDescription || product.description}
              </p>

              {product.materials && (
                <div className="mt-4 rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/70 p-3 text-xs text-[#1E3557]/85">
                  <span className="font-semibold uppercase tracking-[0.08em] text-[#1E3557]">
                    Materials:
                  </span>{" "}
                  {product.materials}
                </div>
              )}

              <div className="mt-4 flex items-center gap-2 text-xs text-[#1E3557]/75">
                <CheckCircle2 className="h-4 w-4 text-[#C59B27]" />
                <span>Made by hand · Cash on Delivery available</span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex gap-2.5">
                <Button
                  className="flex-1"
                  onClick={handleAdd}
                  disabled={stock <= 0}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {stock > 0 ? "Add to Bag" : "Out of Stock"}
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  onClick={() => toggleWishlist(product)}
                  aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart
                    className="h-4 w-4"
                    fill={saved ? "#B85A3A" : "none"}
                    color={saved ? "#B85A3A" : "#1E3557"}
                  />
                </Button>
              </div>

              <Button asChild variant="secondary" className="w-full">
                <Link
                  to={`/products/${productId}`}
                  onClick={() => onOpenChange(false)}
                >
                  View Full Details <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
