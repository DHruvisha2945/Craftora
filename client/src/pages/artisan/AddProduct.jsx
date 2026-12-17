import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { createProduct, getCategories } from "@/services/productService";
import { CURATED_COLLECTIONS } from "@/utils/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function AddProduct() {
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
    weight: "",
    careInstructions: "",
  });
  const [collectionTags, setCollectionTags] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res?.categories || []))
      .catch(() => {});
  }, []);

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

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      setError("Enter a valid positive price and non-negative stock.");
      return;
    }

    try {
      setLoading(true);
      const productData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== "") productData.append(key, value);
      });
      productData.append("collectionTags", JSON.stringify(collectionTags));
      images.slice(0, 5).forEach((file) => {
        productData.append("images", file);
      });

      await createProduct(productData);
      toast.success("Product published to your studio!");
      navigate("/artisan/products");
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Unable to add product.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Studio Catalog
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          Add New Product
        </h1>
        <p className="mt-1 text-sm text-[#1E3557]/75">
          Share accurate craft details, materials, and studio photography.
        </p>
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
            <Label htmlFor="name">Product Name *</Label>
            <Input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Hand-painted Ceramic Bowl"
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
          <Label htmlFor="shortDescription">Short Summary</Label>
          <Input
            id="shortDescription"
            name="shortDescription"
            value={form.shortDescription}
            onChange={handleChange}
            placeholder="One-line highlight shown in Quick View and cards"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Detailed Description *</Label>
          <Textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the story, craft technique, and usage of this piece"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="price">Price (₹) *</Label>
            <Input
              id="price"
              type="number"
              name="price"
              min="1"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="stock">Stock Quantity *</Label>
            <Input
              id="stock"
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
            <Label htmlFor="materials">Materials</Label>
            <Input
              id="materials"
              name="materials"
              value={form.materials}
              onChange={handleChange}
              placeholder="e.g. Natural terracotta clay, cotton cord"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="craftsmanship">Craftsmanship</Label>
            <Input
              id="craftsmanship"
              name="craftsmanship"
              value={form.craftsmanship}
              onChange={handleChange}
              placeholder="e.g. Wheel-thrown and kiln-fired"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="color">Colour</Label>
            <Input
              id="color"
              name="color"
              value={form.color}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dimensions">Dimensions / Weight</Label>
            <Input
              id="dimensions"
              name="dimensions"
              value={form.dimensions}
              onChange={handleChange}
              placeholder="e.g. 20 cm × 12 cm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="careInstructions">Care Instructions</Label>
          <Input
            id="careInstructions"
            name="careInstructions"
            value={form.careInstructions}
            onChange={handleChange}
            placeholder="e.g. Wipe gently with a soft dry cloth"
          />
        </div>

        <div className="space-y-2">
          <Label>Curated Collections (Optional)</Label>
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

        <div className="space-y-1.5">
          <Label htmlFor="images">Product Images (up to 5 · JPG, PNG, WEBP)</Label>
          <Input
            id="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => setImages(Array.from(e.target.files || []))}
          />
          {images.length > 0 && (
            <p className="text-xs text-[#1E3557]/75">
              Selected {images.length} file(s):{" "}
              {images.map((f) => f.name).join(", ")}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Publishing..." : "Publish Product"}
        </Button>
      </form>
    </div>
  );
}

export default AddProduct;
