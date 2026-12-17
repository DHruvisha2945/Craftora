import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Package } from "lucide-react";

import { getMyProducts, updateProductStock } from "@/services/productService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    getMyProducts()
      .then((res) => setProducts(res?.products || []))
      .catch(() => toast.error("Unable to load inventory."))
      .finally(() => setLoading(false));
  }, []);

  const changeStock = (id, value) => {
    setProducts((current) =>
      current.map((p) => (p._id === id ? { ...p, stock: value } : p))
    );
  };

  const saveStock = async (product) => {
    const stockVal = Number(product.stock);
    if (!Number.isInteger(stockVal) || stockVal < 0) {
      toast.error("Stock must be a non-negative whole number.");
      return;
    }

    try {
      setSavingId(product._id);
      await updateProductStock(product._id, stockVal);
      toast.success(`Stock updated for "${product.name}".`);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to update stock.");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Studio Inventory
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          Inventory Management
        </h1>
        <p className="mt-1 text-sm text-[#1E3557]/75">
          Adjust available quantities for your handmade listings.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : products.length === 0 ? (
        <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#1E3557]/40" />
          <h2 className="mt-4 font-cormorant text-2xl text-[#1E3557]">
            No products in inventory
          </h2>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              const stockNum = Number(product.stock ?? 0);
              return (
                <TableRow key={product._id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category?.name || "—"}</TableCell>
                  <TableCell>
                    {stockNum === 0 ? (
                      <Badge variant="destructive">Out of Stock</Badge>
                    ) : stockNum <= 5 ? (
                      <Badge variant="brass">Low Stock</Badge>
                    ) : (
                      <Badge variant="secondary">In Stock</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="0"
                      value={product.stock ?? 0}
                      onChange={(e) => changeStock(product._id, e.target.value)}
                      className="w-24"
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      onClick={() => saveStock(product)}
                      disabled={savingId === product._id}
                    >
                      {savingId === product._id ? "Saving..." : "Save"}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default Inventory;
