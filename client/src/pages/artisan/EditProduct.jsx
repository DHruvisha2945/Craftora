
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getProductById,
  updateProduct,
} from "../../services/productService";
import { PRODUCT_CATEGORIES } from "../../utils/constants";
import Loader from "../../components/common/Loader";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await getProductById(id);
        const product =
          response?.data?.product || response?.data || response;

        setForm({
          name: product.name || product.title || "",
          description: product.description || "",
          category: product.category || "",
          price: product.price ?? "",
          stock: product.stock ?? product.quantity ?? "",
        });
      } catch (err) {
        setError(err?.response?.data?.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setSaving(true);

      const productData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        productData.append(key, value);
      });

      if (image) productData.append("image", image);

      await updateProduct(id, productData);
      navigate("/artisan/products");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader message="Loading product..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR COLLECTION</span>
          <h1>Edit Product</h1>
          <p>Update the details of your handmade creation.</p>
        </div>
      </div>

      <form className="artisan-form" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <label>
          Product Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            rows="5"
            value={form.description}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Category
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Choose a category</option>
            {PRODUCT_CATEGORIES.map((category) => (
              <option
                key={category.slug || category.value || category.name}
                value={category.slug || category.value || category.name}
              >
                {category.name || category.label}
              </option>
            ))}
          </select>
        </label>

        <div className="artisan-form-row">
          <label>
            Price (₹)
            <input
              type="number"
              name="price"
              min="1"
              value={form.price}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Stock Quantity
            <input
              type="number"
              name="stock"
              min="0"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <label>
          Replace Product Image
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setImage(event.target.files?.[0] || null)}
          />
        </label>

        <button
          type="submit"
          className="craftora-button btn-primary"
          disabled={saving}
        >
          {saving ? "Saving Changes..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default EditProduct;
