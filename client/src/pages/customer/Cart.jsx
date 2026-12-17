import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  ArrowRight,
  Bookmark,
  Minus,
  Plus,
} from "lucide-react";

import { useCart } from "@/context/useCart";
import { formatPrice } from "@/utils/formatPrice";
import { FREE_SHIPPING_THRESHOLD } from "@/utils/constants";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function Cart() {
  const {
    items,
    savedForLater,
    subtotal,
    shippingCharge,
    grandTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    saveForLater,
    moveSavedToCart,
    removeSavedItem,
  } = useCart();

  const getProduct = (item) => item.product || item;
  const getId = (item) =>
    item.product?._id || item.product?.id || item._id || item.id;

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-14">
        <div className="mx-auto w-[min(1280px,92%)]">
          <header className="mb-10 border-b border-[#1E3557]/12 pb-6">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
              Your Selection
            </span>
            <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
              Shopping Bag
            </h1>
          </header>

          {items.length === 0 ? (
            <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65 px-6 py-16 text-center">
              <ShoppingBag
                className="mx-auto h-12 w-12 text-[#1E3557]/35"
                strokeWidth={1.3}
              />
              <h2 className="mt-4 font-cormorant text-3xl font-semibold text-[#1E3557]">
                Your shopping bag is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#1E3557]/75">
                Discover thoughtfully handcrafted jewellery, ceramics, home
                accents, and textiles by independent Indian artisans.
              </p>
              <Button asChild className="mt-6">
                <Link to="/products">Explore Products</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                    Items in Bag ({items.length})
                  </h2>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-[#964428]">
                        <Trash2 className="h-4 w-4" />
                        Clear Bag
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Clear shopping bag?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove all items from your active shopping
                          bag. Saved for later items will stay intact.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => clearCart()}>
                          Clear Bag
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                {items.map((item) => {
                  const product = getProduct(item);
                  const id = getId(item);
                  const qty = Number(item.quantity || 1);
                  const stock = Number(product.stock ?? 0);
                  const image = product.images?.[0] || product.image || "";

                  return (
                    <article
                      key={id}
                      className="flex flex-col gap-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-4 sm:flex-row sm:items-center"
                    >
                      <Link
                        to={`/products/${id}`}
                        className="h-28 w-24 shrink-0 overflow-hidden bg-[#EFE5D3]"
                      >
                        {image ? (
                          <img
                            src={image}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </Link>

                      <div className="flex-1 space-y-1.5">
                        <Link
                          to={`/products/${id}`}
                          className="font-cormorant text-2xl font-semibold text-[#1E3557] hover:text-[#B85A3A]"
                        >
                          {product.name}
                        </Link>
                        <p className="text-sm text-[#1E3557]/75">
                          Unit price: {formatPrice(product.price)}
                        </p>
                        {stock <= 0 ? (
                          <p className="text-xs font-semibold text-[#964428]">
                            Currently out of stock — please remove or save for later
                          </p>
                        ) : (
                          <p className="text-xs text-[#1E3557]/65">
                            {stock} available
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-4 pt-2">
                          <div className="inline-flex items-center border border-[#1E3557]/20 bg-[#F7F1E5]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(id, Math.max(1, qty - 1))
                              }
                              disabled={qty <= 1}
                              className="px-2.5 py-1.5 text-[#1E3557] disabled:opacity-40"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(id, qty + 1)}
                              disabled={qty >= stock}
                              className="px-2.5 py-1.5 text-[#1E3557] disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => saveForLater(product)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85A3A] hover:underline"
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            Save for Later
                          </button>

                          <button
                            type="button"
                            onClick={() => removeFromCart(id)}
                            className="inline-flex items-center gap-1 text-xs text-[#964428] hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <strong className="font-dm-sans text-lg font-semibold text-[#1E3557]">
                          {formatPrice(Number(product.price || 0) * qty)}
                        </strong>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="h-fit rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-6">
                <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                  Order Summary
                </h2>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-[#1E3557]/80">
                    <span>Subtotal</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>
                  <div className="flex justify-between text-[#1E3557]/80">
                    <span>Shipping</span>
                    <span>
                      {shippingCharge === 0
                        ? "Complimentary"
                        : formatPrice(shippingCharge)}
                    </span>
                  </div>
                  {subtotal < FREE_SHIPPING_THRESHOLD && (
                    <p className="text-xs text-[#B85A3A]">
                      Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more
                      for complimentary shipping.
                    </p>
                  )}
                  <Separator />
                  <div className="flex justify-between text-base font-semibold text-[#1E3557]">
                    <span>Estimated Total</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                <Button asChild size="lg" className="mt-6 w-full">
                  <Link to="/checkout">
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>

                <Link
                  to="/products"
                  className="mt-4 block text-center font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3557] hover:text-[#B85A3A]"
                >
                  Continue Shopping
                </Link>
              </aside>
            </div>
          )}

          {/* SAVED FOR LATER */}
          {savedForLater.length > 0 && (
            <section className="mt-14 border-t border-[#1E3557]/12 pt-10">
              <h2 className="mb-6 font-cormorant text-3xl font-semibold text-[#1E3557]">
                Saved for Later ({savedForLater.length})
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {savedForLater.map((prod) => {
                  const id = prod._id || prod.id;
                  const img = prod.images?.[0] || prod.image || "";
                  const stock = Number(prod.stock ?? 0);

                  return (
                    <article
                      key={id}
                      className="flex flex-col justify-between rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-4"
                    >
                      <div className="flex gap-3">
                        <Link
                          to={`/products/${id}`}
                          className="h-20 w-16 shrink-0 overflow-hidden bg-[#EFE5D3]"
                        >
                          {img ? (
                            <img
                              src={img}
                              alt={prod.name}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </Link>
                        <div>
                          <Link
                            to={`/products/${id}`}
                            className="font-cormorant text-lg font-semibold text-[#1E3557] hover:text-[#B85A3A]"
                          >
                            {prod.name}
                          </Link>
                          <p className="text-sm font-medium text-[#1E3557]/80">
                            {formatPrice(prod.price)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          disabled={stock <= 0}
                          onClick={() => moveSavedToCart(prod)}
                        >
                          {stock > 0 ? "Move to Bag" : "Out of Stock"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeSavedItem(id)}
                          aria-label={`Remove ${prod.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
    </PageTransition>
  );
}

export default Cart;
