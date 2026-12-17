import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  ZoomIn,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

import { getProductById } from "@/services/productService";
import { useCart } from "@/context/useCart";
import { useWishlist } from "@/context/useWishlist";
import { formatPrice } from "@/utils/formatPrice";
import ProductCard from "@/components/product/ProductCard";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState(null);
  const [artisanShop, setArtisanShop] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedImage(0);
    setQuantity(1);

    const loadProduct = async () => {
      try {
        const res = await getProductById(id);
        if (active) {
          setProduct(res?.product || null);
          setArtisanShop(res?.artisanShop || null);
          setRelatedProducts(res?.relatedProducts || []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setProduct(null);
          setError(
            err?.response?.data?.message || "This creation could not be loaded."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto w-[min(1280px,92%)] py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/5] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-cormorant text-4xl font-semibold text-[#1E3557]">
          Product not found
        </h1>
        <p className="mt-3 text-sm text-[#1E3557]/75">
          {error || "This handmade creation may no longer be available."}
        </p>
        <Button asChild className="mt-6">
          <Link to="/products">Explore All Products</Link>
        </Button>
      </main>
    );
  }

  const productId = product._id || product.id;
  const stock = Number(product.stock || 0);
  const saved = isWishlisted(productId);
  const categoryName = product.category?.name || "Handmade";
  const artisanName =
    artisanShop?.shopName || product.artisan?.name || "Independent Artisan";

  const gallery = (product.images || []).filter(Boolean);
  const currentImage = gallery[selectedImage] || "";

  const specs = [
    ["Product", product.name],
    ["Category", categoryName],
    ["Artisan Studio", artisanName],
    ["Materials", product.materials],
    ["Craftsmanship", product.craftsmanship],
    ["Colour", product.color],
    ["Dimensions", product.dimensions],
    ["Weight", product.weight],
    ["Care Instructions", product.careInstructions],
    ["Availability", stock > 0 ? `In Stock (${stock} available)` : "Out of Stock"],
  ].filter(([, val]) => Boolean(val));

  const handleAddToCart = async () => {
    await addToCart(product, quantity, { openDrawer: true });
  };

  const handleBuyNow = async () => {
    const ok = await addToCart(product, quantity);
    if (ok) navigate("/checkout");
  };

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] pb-20 pt-8">
        <div className="mx-auto w-[min(1280px,92%)]">
          <Breadcrumb className="mb-8">
            <BreadcrumbList>
              <BreadcrumbItem>
                <Link to="/" className="hover:text-[#B85A3A]">
                  Home
                </Link>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <Link to="/products" className="hover:text-[#B85A3A]">
                  Shop All
                </Link>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <Link
                  to={`/products?category=${encodeURIComponent(categoryName)}`}
                  className="hover:text-[#B85A3A]"
                >
                  {categoryName}
                </Link>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{product.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <section className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
            {/* GALLERY WITH ZOOM */}
            <div className="space-y-4">
              <div className="group relative aspect-[4/5] overflow-hidden rounded-sm border border-[#1E3557]/12 bg-[#EFE5D3]">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={product.name}
                    onClick={() => setZoomOpen(true)}
                    className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#1E3557]/50">
                    Image unavailable
                  </div>
                )}

                {currentImage && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Zoom product image"
                    className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-sm bg-[#F7F1E5]/90 px-3 py-1.5 font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1E3557] shadow-sm hover:bg-[#1E3557] hover:text-[#F7F1E5]"
                  >
                    <ZoomIn className="h-3.5 w-3.5" /> Zoom
                  </button>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-5 gap-3">
                  {gallery.map((img, idx) => (
                    <button
                      type="button"
                      key={`${img}-${idx}`}
                      onClick={() => setSelectedImage(idx)}
                      className={`aspect-[4/5] overflow-hidden rounded-sm border-2 transition-all ${
                        selectedImage === idx
                          ? "border-[#B85A3A]"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* PRODUCT INFO */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
                    {categoryName}
                  </span>
                  <Badge variant={stock > 0 ? "brass" : "destructive"}>
                    {stock > 0 ? `${stock} in stock` : "Out of Stock"}
                  </Badge>
                </div>

                <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
                  {product.name}
                </h1>

                <p className="mt-2 text-sm text-[#1E3557]/80">
                  Crafted by{" "}
                  {artisanShop ? (
                    <Link
                      to={`/artisans/${artisanShop._id}`}
                      className="font-semibold text-[#B85A3A] hover:underline"
                    >
                      {artisanShop.shopName} ({product.artisan?.name})
                    </Link>
                  ) : (
                    <strong>{product.artisan?.name || "Independent Artisan"}</strong>
                  )}
                </p>

                <p className="mt-5 font-dm-sans text-3xl font-semibold text-[#1E3557]">
                  {formatPrice(product.price)}
                </p>

                <Separator className="my-5" />

                <p className="text-base leading-relaxed text-[#1E3557]/85">
                  {product.shortDescription || product.description}
                </p>

                {product.materials && (
                  <p className="mt-4 text-sm text-[#1E3557]/80">
                    <strong className="text-[#1E3557]">Materials:</strong>{" "}
                    {product.materials}
                  </p>
                )}

                {/* QUANTITY & ACTIONS */}
                <div className="mt-7 space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3557]">
                      Quantity
                    </span>
                    <div className="inline-flex items-center border border-[#1E3557]/25 bg-[#EFE5D3]/60">
                      <button
                        type="button"
                        onClick={() => setQuantity((v) => Math.max(1, v - 1))}
                        disabled={quantity <= 1 || stock <= 0}
                        className="px-3 py-2 text-[#1E3557] disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((v) => Math.min(stock, v + 1))
                        }
                        disabled={quantity >= stock || stock <= 0}
                        className="px-3 py-2 text-[#1E3557] disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="text-sm text-[#1E3557]/75">
                      Subtotal:{" "}
                      <strong className="text-[#1E3557]">
                        {formatPrice(Number(product.price) * quantity)}
                      </strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button
                      size="lg"
                      className="flex-1"
                      onClick={handleAddToCart}
                      disabled={stock <= 0}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      {stock > 0 ? "Add to Bag" : "Out of Stock"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="px-4"
                      onClick={() => toggleWishlist(product)}
                      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                    >
                      <Heart
                        className="h-5 w-5"
                        fill={saved ? "#B85A3A" : "none"}
                        color={saved ? "#B85A3A" : "#1E3557"}
                      />
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    className="w-full"
                    onClick={handleBuyNow}
                    disabled={stock <= 0}
                  >
                    Buy Now (Cash on Delivery)
                  </Button>
                </div>

                {/* TRUST & TRANSPARENCY */}
                <div className="mt-7 space-y-2.5 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65 p-4 text-xs text-[#1E3557]/85">
                  <div className="flex items-center gap-2.5">
                    <Truck className="h-4 w-4 shrink-0 text-[#B85A3A]" />
                    <span>
                      {product.shippingInfo ||
                        "Dispatched within 3–5 business days. Complimentary shipping above ₹1,499."}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#C59B27]" />
                    <span>
                      Handcrafted by an approved Craftora artisan studio.
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <RotateCcw className="h-4 w-4 shrink-0 text-[#1E3557]" />
                    <span>
                      7-day return support for damaged or mismatched items.{" "}
                      <Link
                        to="/return-policy"
                        className="font-semibold text-[#B85A3A] hover:underline"
                      >
                        Read policy
                      </Link>
                    </span>
                  </div>
                </div>
              </div>

              {/* ARTISAN STUDIO CARD */}
              {artisanShop && (
                <div className="mt-6 flex items-center justify-between gap-4 rounded-md border border-[#1E3557]/15 bg-[#EFE5D3] p-4">
                  <div className="flex items-center gap-3.5">
                    {artisanShop.profileImage ? (
                      <img
                        src={artisanShop.profileImage}
                        alt={artisanShop.shopName}
                        className="h-14 w-14 rounded-full object-cover border border-[#C59B27]/40"
                      />
                    ) : null}
                    <div>
                      <span className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
                        Approved Studio
                      </span>
                      <h3 className="font-cormorant text-xl font-semibold text-[#1E3557]">
                        {artisanShop.shopName}
                      </h3>
                      {(artisanShop.city || artisanShop.state) && (
                        <p className="inline-flex items-center gap-1 text-xs text-[#1E3557]/75">
                          <MapPin className="h-3 w-3 text-[#C59B27]" />
                          {[artisanShop.city, artisanShop.state]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/artisans/${artisanShop._id}`}>
                      Visit Studio <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </section>

          {/* DETAILS & SPECIFICATIONS TABS */}
          <section className="mt-16 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/45 p-6 sm:p-8">
            <Tabs defaultValue="description">
              <TabsList className="flex-wrap">
                <TabsTrigger value="description">Craft Story</TabsTrigger>
                <TabsTrigger value="specifications">
                  Specifications & Care
                </TabsTrigger>
                <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="space-y-4 pt-2">
                <h2 className="font-cormorant text-3xl font-semibold text-[#1E3557]">
                  Behind This Creation
                </h2>
                <p className="max-w-3xl text-base leading-relaxed text-[#1E3557]/85">
                  {product.description}
                </p>
                {product.craftsmanship && (
                  <p className="max-w-3xl text-sm leading-relaxed text-[#1E3557]/80">
                    <strong className="text-[#1E3557]">Technique:</strong>{" "}
                    {product.craftsmanship}
                  </p>
                )}
              </TabsContent>

              <TabsContent value="specifications" className="pt-2">
                <h2 className="mb-4 font-cormorant text-3xl font-semibold text-[#1E3557]">
                  Specifications & Care
                </h2>
                <div className="divide-y divide-[#1E3557]/12 rounded-sm border border-[#1E3557]/12 bg-[#F7F1E5]">
                  {specs.map(([label, value]) => (
                    <div
                      key={label}
                      className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4"
                    >
                      <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1E3557]/75">
                        {label}
                      </span>
                      <span className="text-sm text-[#1E3557] sm:col-span-2">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="shipping" className="space-y-3 pt-2 text-sm text-[#1E3557]/85">
                <h2 className="font-cormorant text-3xl font-semibold text-[#1E3557]">
                  Shipping & Cancellation
                </h2>
                <p>
                  {product.shippingInfo ||
                    "Orders are carefully packed by the artisan studio and dispatched within 3–5 business days."}
                </p>
                <p>
                  Complimentary shipping applies automatically on orders of
                  ₹1,499 or above; otherwise a flat ₹99 shipping charge applies.
                </p>
                <p>
                  Orders can be cancelled directly from your Order Details page
                  before the artisan begins preparation or shipping.
                </p>
              </TabsContent>
            </Tabs>
          </section>

          {/* RELATED PRODUCTS */}
          {relatedProducts.length > 0 && (
            <section className="mt-16">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
                    More in {categoryName}
                  </span>
                  <h2 className="mt-1 font-cormorant text-3xl font-semibold text-[#1E3557]">
                    You May Also Cherish
                  </h2>
                </div>
                <Link
                  to={`/products?category=${encodeURIComponent(categoryName)}`}
                  className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:underline"
                >
                  View Category →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.map((item) => (
                  <ProductCard key={item._id} product={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* IMAGE ZOOM MODAL */}
        <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
          <DialogContent className="max-w-4xl bg-[#1E3557] p-2 text-[#F7F1E5]">
            <DialogTitle className="sr-only">{product.name} Zoom View</DialogTitle>
            {currentImage && (
              <img
                src={currentImage}
                alt={product.name}
                className="max-h-[82vh] w-full object-contain"
              />
            )}
          </DialogContent>
        </Dialog>
      </main>
    </PageTransition>
  );
}

export default ProductDetails;
