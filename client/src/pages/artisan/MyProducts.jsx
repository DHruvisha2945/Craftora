
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit, Plus, Trash2, Package } from "lucide-react";
import { getMyProducts, deleteProduct } from "../../services/productService";
import { formatPrice } from "../../utils/formatPrice";
import Loader from "../../components/common/Loader";

function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getMyProducts();
      const data = response?.data?.products || response?.data || response;
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load your products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await deleteProduct(id);
      setProducts((current) =>
        current.filter((product) => product._id !== id && product.id !== id)
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Could not delete this product.");
    }
  };

  if (loading) return <Loader message="Loading your products..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR COLLECTION</span>
          <h1>My Products</h1>
          <p>Manage the handmade products listed in your shop.</p>
        </div>
        <Link to="/artisan/products/add" className="craftora-button btn-primary">
          <Plus size={17} /> Add Product
        </Link>
      </div>

      {error && <p className="form-error">{error}</p>}

      {products.length === 0 ? (
        <div className="empty-state">
          <Package size={42} />
          <h2>No products yet</h2>
          <p>Add your first handmade creation to your shop.</p>
          <Link to="/artisan/products/add" className="craftora-button btn-primary">
            Add your first product
          </Link>
        </div>
      ) : (
        <div className="artisan-products-grid">
          {products.map((product) => {
            const id = product._id || product.id;
            const image =
              product.image ||
              product.images?.[0]?.url ||
              product.images?.[0] ||
              "/images/products/default-product.jpg";

            return (
              <article className="artisan-product-card" key={id}>
                <img src={image} alt={product.name || product.title} />
                <div className="artisan-product-info">
                  <span className="eyebrow">
                    {product.category || "HANDMADE"}
                  </span>
                  <h3>{product.name || product.title}</h3>
                  <strong>{formatPrice(product.price)}</strong>
                  <p>Stock: {product.stock ?? product.quantity ?? 0}</p>
                  <div className="artisan-product-actions">
                    <Link to={`/artisan/products/edit/${id}`}>
                      <Edit size={16} /> Edit
                    </Link>
                    <button onClick={() => handleDelete(id)}>
                      <Trash2 size={16} /> Delete
                    </button>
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
