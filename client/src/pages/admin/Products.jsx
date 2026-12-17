
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  getProducts,
  deleteProduct,
} from "../../services/productService";
import { formatPrice } from "../../utils/formatPrice";
import Loader from "../../components/common/Loader";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      const response = await getProducts();
      const data = response?.data?.products || response?.data || response;
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product from Craftora?")) return;

    try {
      await deleteProduct(id);
      setProducts((current) =>
        current.filter((product) => (product._id || product.id) !== id)
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to delete product.");
    }
  };

  if (loading) return <Loader message="Loading marketplace products..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">MARKETPLACE MANAGEMENT</span>
          <h1>Products</h1>
          <p>Review and manage products listed by artisans.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const id = product._id || product.id;
              return (
                <tr key={id}>
                  <td>{product.name || product.title || "—"}</td>
                  <td>{product.category || "—"}</td>
                  <td>{formatPrice(product.price)}</td>
                  <td>{product.stock ?? product.quantity ?? 0}</td>
                  <td>
                    <button
                      className="admin-delete-button"
                      onClick={() => handleDelete(id)}
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {products.length === 0 && (
          <p className="table-empty">No products found.</p>
        )}
      </div>
    </div>
  );
}

export default Products;
