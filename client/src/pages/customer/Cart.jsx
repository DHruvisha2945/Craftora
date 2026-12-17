
import { Link } from "react-router-dom";
import { ShoppingBag, Trash2, ArrowRight } from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import { useCart } from "../../context/useCart";
import { formatPrice } from "../../utils/formatPrice";

function Cart() {
  const cart = useCart();
  const items = cart?.items || cart?.cartItems || [];

  const getProduct = (item) => item.product || item;

  const getId = (item) =>
    item.product?._id ||
    item.product?.id ||
    item._id ||
    item.id;

  const getQuantity = (item) => Number(item.quantity || 1);

  const getPrice = (item) => Number(getProduct(item).price || 0);

  const updateQuantity = (id, quantity) => {
    if (typeof cart?.updateQuantity === "function") {
      cart.updateQuantity(id, quantity);
    } else if (typeof cart?.updateCartItem === "function") {
      cart.updateCartItem(id, quantity);
    }
  };

  const removeItem = (id) => {
    if (typeof cart?.removeFromCart === "function") {
      cart.removeFromCart(id);
    } else if (typeof cart?.removeItem === "function") {
      cart.removeItem(id);
    }
  };

  const removeAllItems = () => {
    if (!window.confirm("Are you sure you want to remove all items?")) {
      return;
    }

    if (typeof cart?.clearCart === "function") {
      cart.clearCart();
    } else if (typeof cart?.clearCartItems === "function") {
      cart.clearCartItems();
    } else if (typeof cart?.removeAllFromCart === "function") {
      cart.removeAllFromCart();
    } else {
      items.forEach((item) => removeItem(getId(item)));
    }
  };

  const subtotal = items.reduce(
    (total, item) => total + getPrice(item) * getQuantity(item),
    0
  );

  return (
    <>
      <PageHeader
        eyebrow="YOUR SELECTION"
        title="Shopping Bag"
        description="Your favourite handmade pieces, gathered in one place."
      />

      <section className="section cart-page">
        {items.length === 0 ? (
          <div className="cart-empty">
            <ShoppingBag size={45} strokeWidth={1.2} />
            <h2>Your bag is waiting</h2>
            <p>Discover something beautiful, made by hand.</p>
            <Button to="/products">Explore Products</Button>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              <div className="cart-items-heading">
                <h2>Your Items ({items.length})</h2>

                <button
                  type="button"
                  className="cart-remove-all"
                  onClick={removeAllItems}
                >
                  <Trash2 size={16} />
                  Remove All
                </button>
              </div>

              {items.map((item) => {
                const product = getProduct(item);
                const id = getId(item);

                const image =
                  product.image ||
                  product.images?.[0]?.url ||
                  product.images?.[0] ||
                  "";

                return (
                  <article className="cart-item" key={id}>
                    <Link to={`/products/${product._id || product.id}`}>
                      <img src={image} alt={product.name} />
                    </Link>

                    <div className="cart-item-info">
                      <h3>{product.name}</h3>
                      <p>{formatPrice(getPrice(item))}</p>

                      <div className="cart-item-quantity">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              id,
                              Math.max(1, getQuantity(item) - 1)
                            )
                          }
                          disabled={getQuantity(item) <= 1}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{getQuantity(item)}</span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(id, getQuantity(item) + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-end">
                      <strong>
                        {formatPrice(getPrice(item) * getQuantity(item))}
                      </strong>

                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => removeItem(id)}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div>
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div>
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="cart-total">
                <span>Total</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <Button to="/checkout" className="cart-checkout-button">
                Proceed to Checkout <ArrowRight size={17} />
              </Button>

              <Link to="/products" className="continue-shopping">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}

export default Cart;
