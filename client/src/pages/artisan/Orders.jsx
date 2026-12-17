
import { useEffect, useState } from "react";
import { getMyOrders, updateOrderStatus } from "../../services/orderService";
import { formatPrice } from "../../utils/formatPrice";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await getMyOrders();
      const data = response?.data?.orders || response?.data || response;
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const changeStatus = async (orderId, status) => {
    try {
      setSavingId(orderId);
      await updateOrderStatus(orderId, status);
      setOrders((current) =>
        current.map((order) =>
          (order._id || order.id) === orderId
            ? { ...order, orderStatus: status }
            : order
        )
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update order.");
    } finally {
      setSavingId("");
    }
  };

  if (loading) return <Loader message="Loading orders..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">CUSTOMER PURCHASES</span>
          <h1>My Orders</h1>
          <p>View and manage orders for your handmade products.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      {orders.length === 0 ? (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Customer orders will appear here.</p>
        </div>
      ) : (
        <div className="artisan-orders-list">
          {orders.map((order) => {
            const id = order._id || order.id;
            const status = order.orderStatus || order.status || "Pending";

            return (
              <article className="artisan-order-card" key={id}>
                <div className="artisan-order-top">
                  <div>
                    <span className="eyebrow">ORDER ID</span>
                    <h3>#{String(id).slice(-8)}</h3>
                  </div>
                  <span className="order-status">{status}</span>
                </div>

                <p>
                  Order date: {formatDate(order.createdAt || order.orderDate)}
                </p>

                <div className="artisan-order-items">
                  {(order.items || []).map((item, index) => {
                    const product = item.product || item;
                    return (
                      <div key={item._id || product._id || index}>
                        <span>{product.name || product.title || "Product"}</span>
                        <span>Qty: {item.quantity || 1}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="artisan-order-bottom">
                  <strong>
                    {formatPrice(order.totalAmount || order.total || 0)}
                  </strong>

                  <select
                    value={status}
                    onChange={(event) => changeStatus(id, event.target.value)}
                    disabled={savingId === id}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Orders;
