
import { useEffect, useState } from "react";
import { getMyProducts, updateProduct } from "../../services/productService";
import { Package } from "lucide-react";
import Loader from "../../components/common/Loader";

function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    const loadInventory = async () => {
      try {
        const response = await getMyProducts();
        const data = response?.data?.products || response?.data || response;
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err?.response?.data?.message || "Unable to load inventory.");
      } finally {
        setLoading(false);
      }
    };

    loadInventory();
  }, []);

  const changeStock = (id, value) => {
    setProducts((current) =>
      current.map((product) =>
        (product._id || product.id) === id
          ? { ...product, stock: value }
          : product
      )
    );
  };

  const saveStock = async (product) => {
    const id = product._id || product.id;

    try {
      setSavingId(id);
      await updateProduct(id, {
        stock: Number(product.stock ?? product.quantity ?? 0),
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update stock.");
    } finally {
      setSavingId("");
    }
  };

  if (loading) return <Loader message="Loading inventory..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">SHOP MANAGEMENT</span>
          <h1>Inventory</h1>
          <p>Keep track of the stock available in your shop.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      {products.length === 0 ? (
        <div className="empty-state">
          <Package size={40} />
          <h2>No inventory available</h2>
          <p>Add products to start managing your stock.</p>
        </div>
      ) : (
        <div className="inventory-table-wrap">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Available Stock</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const id = product._id || product.id;
                return (
                  <tr key={id}>
                    <td>{product.name || product.title}</td>
                    <td>{product.category || "—"}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        value={product.stock ?? product.quantity ?? 0}
                        onChange={(event) =>
                          changeStock(id, event.target.value)
                        }
                      />
                    </td>
                    <td>
                      <button
                        className="inventory-save"
                        onClick={() => saveStock(product)}
                        disabled={savingId === id}
                      >
                        {savingId === id ? "Saving..." : "Save"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Inventory;
