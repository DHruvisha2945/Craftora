import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Package } from "lucide-react";
import Button from "../../components/common/Button";
import { formatPrice } from "../../utils/formatPrice";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  const orderId = order?._id || order?.id || "Placed successfully";
  const total = order?.totalAmount || order?.total || 0;

  return (
    <section className="section order-success-page">
      <div className="order-success-card">
        <CheckCircle2 size={65} strokeWidth={1.4} />

        <span className="section-eyebrow">THANK YOU FOR SUPPORTING HANDMADE</span>

        <h1>Your Order Is Placed!</h1>

        <p>
          Thank you for choosing Craftora. Your order supports independent
          artisans and their beautiful work.
        </p>

        {order && (
          <div className="order-success-details">
            <div>
              <Package size={18} />
              <span>Order ID</span>
              <strong>{orderId}</strong>
            </div>

            {total > 0 && (
              <div>
                <span>Order Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
            )}
          </div>
        )}

        <div className="order-success-actions">
          <Button to="/my-orders">View My Orders</Button>
          <Link to="/products">Continue Shopping</Link>
        </div>
      </div>
    </section>
  );
}

export default OrderSuccess;