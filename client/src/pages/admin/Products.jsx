import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getAdminProducts,
  updateAdminProductStatus,
} from "@/services/userService";
import { formatPrice } from "@/utils/formatPrice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    getAdminProducts()
      .then((res) => setProducts(res?.products || []))
      .catch(() => toast.error("Unable to load products."))
      .finally(() => setLoading(false));
  }, []);

  const toggleProductStatus = async (product) => {
    const nextActive = !product.isActive;
    try {
      setUpdatingId(product._id);
      await updateAdminProductStatus(product._id, nextActive);
      setProducts((prev) =>
        prev.map((p) =>
          p._id === product._id ? { ...p, isActive: nextActive } : p
        )
      );
      toast.success(
        `Product ${nextActive ? "activated" : "deactivated"} successfully.`
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to update product status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Catalog Oversight
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          Marketplace Products ({products.length})
        </h1>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Artisan</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product._id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>{product.category?.name || "—"}</TableCell>
                <TableCell>{product.artisan?.name || "—"}</TableCell>
                <TableCell>{formatPrice(product.price)}</TableCell>
                <TableCell>{product.stock ?? 0}</TableCell>
                <TableCell>
                  <Badge variant={product.isActive ? "brass" : "destructive"}>
                    {product.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="sm"
                        variant={product.isActive ? "destructive" : "default"}
                        disabled={updatingId === product._id}
                      >
                        {product.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          {product.isActive ? "Deactivate" : "Activate"} product?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          {product.isActive
                            ? `"${product.name}" will be hidden from customers.`
                            : `"${product.name}" will become visible in the marketplace.`}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => toggleProductStatus(product)}
                        >
                          Confirm
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default Products;
