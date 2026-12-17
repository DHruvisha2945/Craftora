
import { useEffect, useState } from "react";
import { getAllOrders } from "../../services/orderService";
import { formatPrice } from "../../utils/formatPrice";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await getAllOrders();
        const data = response?.data?.orders || response?.data || response;
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err?.response?.data?.message || "Unable to load orders.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) return <Loader message="Loading all orders..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">SALES MANAGEMENT</span>
          <h1>All Orders</h1>
          <p>Monitor orders placed across the marketplace.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id || order.id}>
                <td>#{String(order._id || order.id).slice(-8)}</td>
                <td>
                  {order.user?.name ||
                    order.user?.fullName ||
                    order.shippingAddress?.fullName ||
                    "Customer"}
                </td>
                <td>{formatDate(order.createdAt || order.orderDate)}</td>
                <td>{formatPrice(order.totalAmount || order.total || 0)}</td>
                <td>{order.paymentMethod || "—"}</td>
                <td>{order.orderStatus || order.status || "Pending"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <p className="table-empty">No orders found.</p>
        )}
      </div>
    </div>
  );
}

export default Orders;
