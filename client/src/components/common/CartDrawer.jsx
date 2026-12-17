import { Link } from "react-router-dom";
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Bookmark } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/useCart";
import { formatPrice } from "@/utils/formatPrice";
import { FREE_SHIPPING_THRESHOLD } from "@/utils/constants";

function CartDrawer() {
  const {
    items,
    cartCount,
    subtotal,
    shippingCharge,
    grandTotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateQuantity,
    removeFromCart,
    saveForLater,
  } = useCart();

  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <Sheet open={cartDrawerOpen} onOpenChange={setCartDrawerOpen}>
      <SheetContent side="right" className="flex flex-col bg-[#F7F1E5] p-0">
        <SheetHeader className="border-b border-[#1E3557]/12 px-6 py-5">
          <SheetTitle className="flex items-center gap-2 text-2xl">
            <ShoppingBag className="h-5 w-5 text-[#B85A3A]" />
            Shopping Bag ({cartCount})
          </SheetTitle>
          <SheetDescription>
            Handmade creations selected for your home and wardrobe.
          </SheetDescription>
        </SheetHeader>

        {items.length > 0 && (
          <div className="border-b border-[#1E3557]/12 bg-[#EFE5D3]/70 px-6 py-3">
            <p className="mb-1.5 text-xs text-[#1E3557]">
              {remaining > 0
                ? `Add ${formatPrice(remaining)} more for complimentary shipping`
                : "You have unlocked complimentary shipping!"}
            </p>
            <Progress value={progress} />
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-12 w-12 text-[#1E3557]/35" strokeWidth={1.3} />
              <h3 className="mt-4 font-cormorant text-2xl font-semibold text-[#1E3557]">
                Your bag is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#1E3557]/70">
                Explore handcrafted jewellery, textiles, ceramics, and gifts from independent Indian artisans.
              </p>
              <Button
                asChild
                className="mt-6"
                onClick={() => setCartDrawerOpen(false)}
              >
                <Link to="/products">Explore Products</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const product = item.product || item;
                const id = product._id || product.id;
                const image = product.images?.[0] || product.image || "";
                const stock = Number(product.stock ?? 99);
                const qty = Number(item.quantity || 1);

                return (
                  <div
                    key={id}
                    className="flex gap-3.5 rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/55 p-3"
                  >
                    <Link
                      to={`/products/${id}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="h-20 w-16 shrink-0 overflow-hidden bg-[#EFE5D3]"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/products/${id}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="font-cormorant text-lg font-semibold leading-tight text-[#1E3557] hover:text-[#B85A3A]"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs font-medium text-[#1E3557]/80">
                            {formatPrice(product.price)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(id)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1 text-[#1E3557]/55 hover:text-[#964428]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#1E3557]/20 bg-[#F7F1E5]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(id, Math.max(1, qty - 1))
                            }
                            disabled={qty <= 1}
                            className="px-2 py-1 text-[#1E3557] disabled:opacity-40"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(id, qty + 1)}
                            disabled={qty >= stock}
                            className="px-2 py-1 text-[#1E3557] disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => saveForLater(product)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B85A3A] hover:text-[#964428]"
                        >
                          <Bookmark className="h-3 w-3" />
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <SheetFooter className="border-t border-[#1E3557]/12 bg-[#EFE5D3]/60 px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#1E3557]/80">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#1E3557]/80">
                <span>Shipping</span>
                <span>
                  {shippingCharge === 0
                    ? "Complimentary"
                    : formatPrice(shippingCharge)}
                </span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between text-base font-semibold text-[#1E3557]">
                <span>Total</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Button
                asChild
                variant="outline"
                onClick={() => setCartDrawerOpen(false)}
              >
                <Link to="/cart">View Bag</Link>
              </Button>
              <Button
                asChild
                onClick={() => setCartDrawerOpen(false)}
              >
                <Link to="/checkout">
                  Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default CartDrawer;
