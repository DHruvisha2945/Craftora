import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  getMyProducts,
  getCategories,
  updateProduct,
} from "@/services/productService";
import { CURATED_COLLECTIONS } from "@/utils/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    shortDescription: "",
    description: "",
    category: "",
    price: "",
    stock: "",
    materials: "",
    craftsmanship: "",
    color: "",
    dimensions: "",
    careInstructions: "",
  });
  const [collectionTags, setCollectionTags] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getMyProducts(), getCategories()])
      .then(([prodRes, catRes]) => {
        setCategories(catRes?.categories || []);
        const found = (prodRes?.products || []).find((p) => p._id === id);
        if (!found) {
          setError("Product not found in your studio.");
          return;
        }
        setForm({
          name: found.name || "",
          shortDescription: found.shortDescription || "",
          description: found.description || "",
          category: found.category?._id || found.category || "",
          price: found.price ?? "",
          stock: found.stock ?? "",
          materials: found.materials || "",
          craftsmanship: found.craftsmanship || "",
          color: found.color || "",
          dimensions: found.dimensions || "",
          careInstructions: found.careInstructions || "",
        });
        setCollectionTags(found.collectionTags || []);
        setExistingImages(found.images || []);
      })
      .catch(() => setError("Unable to load product."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleCollection = (slug) => {
    setCollectionTags((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);
      const productData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          productData.append(key, value);
        }
      });
      productData.append("collectionTags", JSON.stringify(collectionTags));
      newImages.slice(0, 5).forEach((file) => {
        productData.append("images", file);
      });

      await updateProduct(id, productData);
      toast.success("Product updated successfully!");
      navigate("/artisan/products");
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Unable to update product.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-96 max-w-3xl" />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Edit Creation
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          Edit Product
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6 sm:p-8"
      >
        {error && (
          <p className="rounded-sm bg-[#964428]/10 p-3 text-xs font-medium text-[#964428]">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Product Name *</Label>
            <Input
              id="edit-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Category *</Label>
            <Select
              value={form.category}
              onValueChange={(val) => setForm({ ...form, category: val })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-short">Short Summary</Label>
          <Input
            id="edit-short"
            name="shortDescription"
            value={form.shortDescription}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-desc">Description *</Label>
          <Textarea
            id="edit-desc"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-price">Price (₹) *</Label>
            <Input
              id="edit-price"
              type="number"
              name="price"
              min="1"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-stock">Stock Quantity *</Label>
            <Input
              id="edit-stock"
              type="number"
              name="stock"
              min="0"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Materials</Label>
            <Input
              name="materials"
              value={form.materials}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Craftsmanship</Label>
            <Input
              name="craftsmanship"
              value={form.craftsmanship}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Colour</Label>
            <Input name="color" value={form.color} onChange={handleChange} />
          </div>
          <div className="space-y-1.5">
            <Label>Dimensions</Label>
            <Input
              name="dimensions"
              value={form.dimensions}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Care Instructions</Label>
          <Input
            name="careInstructions"
            value={form.careInstructions}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label>Curated Collections</Label>
          <div className="flex flex-wrap gap-3 pt-1">
            {CURATED_COLLECTIONS.map((col) => (
              <label
                key={col.slug}
                className="flex cursor-pointer items-center gap-2 text-xs text-[#1E3557]"
              >
                <Checkbox
                  checked={collectionTags.includes(col.slug)}
                  onCheckedChange={() => toggleCollection(col.slug)}
                />
                {col.name}
              </label>
            ))}
          </div>
        </div>

        {existingImages.length > 0 && (
          <div className="space-y-2">
            <Label>Current Images</Label>
            <div className="flex flex-wrap gap-3">
              {existingImages.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="Product"
                  className="h-20 w-16 rounded-sm object-cover border border-[#1E3557]/15"
                />
              ))}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="edit-images">Add New Images (optional)</Label>
          <Input
            id="edit-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => setNewImages(Array.from(e.target.files || []))}
          />
        </div>

        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}

export default EditProduct;
