import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Edit, Plus, Trash2, Package } from "lucide-react";

import { getMyProducts, deleteProduct } from "@/services/productService";
import { formatPrice } from "@/utils/formatPrice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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

function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMyProducts()
      .then((res) => {
        if (active) setProducts(res?.products || []);
      })
      .catch((err) => {
        if (active) {
          setError(err?.response?.data?.message || "Unable to load products.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      setProducts((current) => current.filter((p) => p._id !== id));
      toast.success("Product deleted.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Could not delete this product."
      );
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
            Your Catalog
          </span>
          <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
            My Products ({products.length})
          </h1>
        </div>
        <Button asChild>
          <Link to="/artisan/products/add">
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </Button>
      </div>

      {error && (
        <p className="rounded-sm bg-[#964428]/10 p-3 text-sm text-[#964428]">
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-80 w-full" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#1E3557]/40" />
          <h2 className="mt-4 font-cormorant text-3xl text-[#1E3557]">
            No products listed yet
          </h2>
          <p className="mt-2 text-sm text-[#1E3557]/75">
            Share your first handmade creation with Craftora shoppers.
          </p>
          <Button asChild className="mt-6">
            <Link to="/artisan/products/add">Add Your First Product</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const image = product.images?.[0] || "";
            const categoryName =
              typeof product.category === "object"
                ? product.category?.name
                : product.category;

            return (
              <article
                key={product._id}
                className="flex flex-col overflow-hidden rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65"
              >
                <div className="relative aspect-[4/3] bg-[#EFE5D3]">
                  {image ? (
                    <img
                      src={image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#1E3557]/45">
                      No image
                    </div>
                  )}
                  <Badge
                    variant={product.isActive ? "brass" : "destructive"}
                    className="absolute left-3 top-3 bg-[#F7F1E5]/95"
                  >
                    {product.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <span className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
                      {categoryName || "Handmade"}
                    </span>
                    <h2 className="mt-1 font-cormorant text-2xl font-semibold text-[#1E3557]">
                      {product.name}
                    </h2>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <strong>{formatPrice(product.price)}</strong>
                      <span className="text-xs text-[#1E3557]/75">
                        Stock: {product.stock ?? 0}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-[#1E3557]/10 pt-3">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Link to={`/artisan/products/edit/${product._id}`}>
                        <Edit className="h-3.5 w-3.5" /> Edit
                      </Link>
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete product?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently remove &ldquo;{product.name}
                            &rdquo; from Craftora.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(product._id)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyProducts;
