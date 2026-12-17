
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import { useCart } from "../../context/useCart";
import { formatPrice } from "../../utils/formatPrice";
import { createOrder } from "../../services/orderService";

function Checkout() {
  const navigate = useNavigate();
  const cart = useCart();

  const items = cart?.items || cart?.cartItems || [];

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "COD",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subtotal = items.reduce((total, item) => {
    const product = item.product || item;

    return (
      total +
      Number(product.price || 0) * Number(item.quantity || 1)
    );
  }, 0);

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "phone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    if (name === "fullName") {
      updatedValue = value.slice(0, 40);
    }

    if (name === "city" || name === "state") {
      updatedValue = value.slice(0, 40);
    }

    setForm((previous) => ({
      ...previous,
      [name]: updatedValue,
    }));

    if (error) setError("");
  };

  // Validate checkout form
  const validateForm = () => {
    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const address = form.address.trim();
    const city = form.city.trim();
    const state = form.state.trim();
    const pincode = form.pincode.trim();

    if (!fullName || !phone || !email || !address ||
        !city || !state || !pincode) {
      return "Please fill in all required fields.";
    }

    if (fullName.length < 3) {
      return "Please enter your complete name.";
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return "Phone number must contain exactly 10 digits.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return "Please enter a valid email address.";
    }

    if (address.length < 10) {
      return "Please enter your complete delivery address.";
    }

    if (!/^[0-9]{6}$/.test(pincode)) {
      return "PIN code must contain exactly 6 digits.";
    }

    return "";
  };

  // Place order
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!items.length) {
      setError("Your shopping bag is empty.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const orderData = {
        items: items.map((item) => {
          const product = item.product || item;

          return {
            product:
              product._id ||
              product.id ||
              item._id ||
              item.id,
            quantity: Number(item.quantity || 1),
          };
        }),

        shippingAddress: {
          fullName: form.fullName.trim(),
          phone: form.phone,
          email: form.email.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode,
        },

        paymentMethod: form.paymentMethod,
      };

      const response = await createOrder(orderData);

      const order =
        response?.data?.order ||
        response?.data?.data?.order ||
        response?.data ||
        response;

      // Clear cart only after successful order creation
      cart.clearCart();

      navigate("/order-success", {
        state: { order },
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Empty cart
  if (!items.length) {
    return (
      <section className="section checkout-empty">
        <h2>Your shopping bag is empty</h2>
        <p>Add some handmade creations before checkout.</p>
        <Button to="/products">Explore Products</Button>
      </section>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="ALMOST YOURS"
        title="Checkout"
        description="Enter your delivery details to complete your order."
      />

      <section className="section checkout-page">
        <form
          className="checkout-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="checkout-fields">
            <h2>Delivery Information</h2>

            <label>
              Full Name *
              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={handleChange}
                maxLength={40}
                autoComplete="name"
                required
              />
            </label>

            <div className="checkout-two-columns">
              <label>
                Phone Number *
                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="tel"
                  required
                />
              </label>

              <label>
                Email Address *
                <input
                  type="email"
                  name="email"
                  placeholder="example@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </label>
            </div>

            <label>
              Full Address *
              <textarea
                name="address"
                rows={3}
                placeholder="House number, street, area and landmark"
                value={form.address}
                onChange={handleChange}
                maxLength={250}
                autoComplete="street-address"
                required
              />
            </label>

            <div className="checkout-two-columns">
              <label>
                City *
                <input
                  type="text"
                  name="city"
                  placeholder="Enter city"
                  value={form.city}
                  onChange={handleChange}
                  autoComplete="address-level2"
                  required
                />
              </label>

              <label>
                State *
                <input
                  type="text"
                  name="state"
                  placeholder="Enter state"
                  value={form.state}
                  onChange={handleChange}
                  autoComplete="address-level1"
                  required
                />
              </label>
            </div>

            <label>
              PIN Code *
              <input
                type="text"
                name="pincode"
                placeholder="6-digit PIN code"
                value={form.pincode}
                onChange={handleChange}
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                required
              />
            </label>

            <h2 className="checkout-payment-heading">
              Payment Method
            </h2>

            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={form.paymentMethod === "COD"}
                onChange={handleChange}
              />
              Cash on Delivery
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="Online"
                checked={form.paymentMethod === "Online"}
                onChange={handleChange}
              />
              Online Payment
            </label>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="checkout-place-order"
            >
              {loading ? "Placing Order..." : "Place Order"}
            </Button>
          </div>

          <aside className="checkout-summary">
            <h2>Your Order</h2>

            {items.map((item) => {
              const product = item.product || item;
              const id = product._id || product.id;

              return (
                <div
                  className="checkout-summary-item"
                  key={id}
                >
                  <span>
                    {product.name} × {item.quantity || 1}
                  </span>

                  <strong>
                    {formatPrice(
                      Number(product.price || 0) *
                      Number(item.quantity || 1)
                    )}
                  </strong>
                </div>
              );
            })}

            <div className="checkout-summary-total">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <p className="checkout-note">
              Shipping charges, if applicable, will be confirmed
              with your order.
            </p>
          </aside>
        </form>
      </section>
    </>
  );
}

export default Checkout;
