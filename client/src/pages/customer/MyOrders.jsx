import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ArrowRight } from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import { getMyOrders } from "../../services/orderService";
import { formatPrice } from "../../utils/formatPrice";
import { formatDate } from "../../utils/formatDate";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        const response = await getMyOrders();
        const data = response?.data?.orders || response?.data || response;

        if (active) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || "Unable to load your orders.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="YOUR CRAFTORA ACCOUNT"
        title="My Orders"
        description="Keep track of your handmade purchases."
      />

      <section className="section customer-orders-page">
        {loading ? (
          <Loader message="Loading your orders..." />
        ) : error ? (
          <p className="form-error">{error}</p>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <Package size={45} />
            <h2>No orders yet</h2>
            <p>Your next favourite handmade piece is waiting.</p>
            <Link to="/products">Explore the collection ↗</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const id = order._id || order.id;
              const status = order.orderStatus || order.status || "Pending";
              const total = order.totalAmount || order.total || 0;

              return (
                <article className="customer-order-card" key={id}>
                  <div className="customer-order-top">
                    <div>
                      <span>ORDER ID</span>
                      <strong>{id}</strong>
                    </div>

                    <span className={`order-status status-${String(status).toLowerCase()}`}>
                      {status}
                    </span>
                  </div>

                  <div className="customer-order-bottom">
                    <div>
                      <span>ORDER DATE</span>
                      <strong>{formatDate(order.createdAt)}</strong>
                    </div>

                    <div>
                      <span>TOTAL</span>
                      <strong>{formatPrice(total)}</strong>
                    </div>

                    <Link to={`/my-orders/${id}`}>
                      View Details <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

export default MyOrders;