import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Package } from "lucide-react";

import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import { getOrderById } from "../../services/orderService";
import { formatPrice } from "../../utils/formatPrice";
import { formatDate } from "../../utils/formatDate";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadOrder = async () => {
      try {
        const response = await getOrderById(id);
        const data = response?.data?.order || response?.data || response;

        if (active) setOrder(data);
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || "Unable to load this order.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrder();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader message="Loading order details..." />;

  if (error || !order) {
    return (
      <section className="section">
        <p className="form-error">{error || "Order not found."}</p>
        <Link to="/my-orders">Back to My Orders</Link>
      </section>
    );
  }

  const items = order.items || order.orderItems || [];
  const address = order.shippingAddress || order.address || {};
  const status = order.orderStatus || order.status || "Pending";

  return (
    <>
      <PageHeader
        eyebrow="ORDER INFORMATION"
        title="Order Details"
        description={`Order placed on ${formatDate(order.createdAt)}`}
      />

      <section className="section order-details-page">
        <Link to="/my-orders" className="back-to-shop">
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>

        <div className="order-details-grid">
          <div className="order-details-main">
            <div className="order-detail-panel">
              <div className="order-detail-heading">
                <Package size={20} />
                <h2>Items in Your Order</h2>
              </div>

              {items.map((item, index) => {
                const product = item.product || item;
                const quantity = Number(item.quantity || 1);
                const price = Number(item.price || product.price || 0);
                const image =
                  product.image ||
                  product.images?.[0]?.url ||
                  product.images?.[0] ||
                  "";

                return (
                  <div className="order-detail-item" key={product._id || index}>
                    {image && <img src={image} alt={product.name} />}

                    <div>
                      <h3>{product.name || "Handmade product"}</h3>
                      <p>Quantity: {quantity}</p>
                    </div>

                    <strong>{formatPrice(price * quantity)}</strong>
                  </div>
                );
              })}
            </div>

            <div className="order-detail-panel">
              <h2>Delivery Address</h2>
              <p>{address.fullName}</p>
              <p>{address.address}</p>
              <p>
                {[address.city, address.state, address.pincode]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p>{address.phone}</p>
            </div>
          </div>

          <aside className="order-detail-summary">
            <h2>Order Summary</h2>

            <div>
              <span>Order ID</span>
              <strong>{order._id || order.id}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{status}</strong>
            </div>

            <div>
              <span>Payment</span>
              <strong>{order.paymentMethod || "—"}</strong>
            </div>

            <div>
              <span>Payment Status</span>
              <strong>{order.paymentStatus || "—"}</strong>
            </div>

            <div className="order-detail-total">
              <span>Total Amount</span>
              <strong>
                {formatPrice(order.totalAmount || order.total || 0)}
              </strong>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export default OrderDetails;