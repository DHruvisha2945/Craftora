
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../../services/productService";
import { PRODUCT_CATEGORIES } from "../../utils/constants";

const initialForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  stock: "",
};

function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      setError("Enter a valid price and stock quantity.");
      return;
    }

    try {
      setLoading(true);

      const productData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        productData.append(key, value);
      });

      if (image) productData.append("image", image);

      await createProduct(productData);
      navigate("/artisan/products");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to add product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">GROW YOUR SHOP</span>
          <h1>Add New Product</h1>
          <p>Share your handmade creation with the Craftora community.</p>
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
            placeholder="Enter product name"
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your handmade product"
            rows="5"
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
              placeholder="Enter price"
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
              placeholder="Available quantity"
              required
            />
          </label>
        </div>

        <label>
          Product Image
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setImage(event.target.files?.[0] || null)}
          />
        </label>

        {image && <p className="selected-file">Selected: {image.name}</p>}

        <button
          type="submit"
          className="craftora-button btn-primary"
          disabled={loading}
        >
          {loading ? "Adding Product..." : "Publish Product"}
        </button>
      </form>
    </div>
  );
}

export default AddProduct;
