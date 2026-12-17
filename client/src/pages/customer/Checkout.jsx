import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { MapPin, Truck, ShieldCheck, Plus } from "lucide-react";

import { useCart } from "@/context/useCart";
import { useAuth } from "@/context/useAuth";
import { formatPrice } from "@/utils/formatPrice";
import { createOrder } from "@/services/orderService";
import { getMyAddresses } from "@/services/userService";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    items,
    subtotal,
    shippingCharge,
    grandTotal,
    clearCart,
  } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [saveAddress, setSaveAddress] = useState(true);

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: "",
    addressLine: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMyAddresses()
      .then((res) => {
        if (!active) return;
        const list = res?.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(def._id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updated = value;
    if (name === "phone") updated = value.replace(/\D/g, "").slice(0, 10);
    if (name === "pincode") updated = value.replace(/\D/g, "").slice(0, 6);
    setForm((prev) => ({ ...prev, [name]: updated }));
    if (error) setError("");
  };

  const validateNewAddress = () => {
    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.addressLine.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pincode.trim()
    ) {
      return "Please complete all required delivery address fields.";
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      return "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
    }
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
      return "Enter a valid 6-digit Indian PIN code.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!items.length) {
      setError("Your shopping bag is empty.");
      return;
    }

    let payload = { paymentMethod: "cod" };

    if (selectedAddressId && selectedAddressId !== "new") {
      payload.addressId = selectedAddressId;
    } else {
      const validationError = validateNewAddress();
      if (validationError) {
        setError(validationError);
        return;
      }
      payload.shippingAddress = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        addressLine: form.addressLine.trim(),
        landmark: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
      };
      payload.saveAddress = saveAddress;
    }

    try {
      setLoading(true);
      setError("");
      const response = await createOrder(payload);
      const order = response?.order || response?.data?.order;

      await clearCart({ silent: true });
      toast.success("Order placed successfully!");
      navigate("/order-success", { state: { order } });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to place order. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-cormorant text-4xl font-semibold text-[#1E3557]">
          Your shopping bag is empty
        </h1>
        <p className="mt-3 text-sm text-[#1E3557]/75">
          Add handmade creations to your bag before proceeding to checkout.
        </p>
        <Button asChild className="mt-6">
          <Link to="/products">Explore Products</Link>
        </Button>
      </main>
    );
  }

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-14">
        <div className="mx-auto w-[min(1280px,92%)]">
          <header className="mb-10 border-b border-[#1E3557]/12 pb-6">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
              Secure Checkout
            </span>
            <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
              Complete Your Order
            </h1>
          </header>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px]"
            noValidate
          >
            <div className="space-y-8">
              {/* ADDRESS SELECTION */}
              <section className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6">
                <h2 className="flex items-center gap-2 font-cormorant text-2xl font-semibold text-[#1E3557]">
                  <MapPin className="h-5 w-5 text-[#B85A3A]" />
                  Delivery Address
                </h2>

                {addresses.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => (
                      <label
                        key={addr._id}
                        className={`cursor-pointer rounded-sm border p-4 text-sm transition-colors ${
                          selectedAddressId === addr._id
                            ? "border-[#B85A3A] bg-[#F7F1E5]"
                            : "border-[#1E3557]/15 bg-[#F7F1E5]/60 hover:border-[#1E3557]/35"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="selectedAddress"
                            checked={selectedAddressId === addr._id}
                            onChange={() => setSelectedAddressId(addr._id)}
                            className="mt-1 accent-[#B85A3A]"
                          />
                          <div>
                            <p className="font-semibold text-[#1E3557]">
                              {addr.fullName}{" "}
                              <span className="ml-1 font-montserrat text-[10px] uppercase text-[#B85A3A]">
                                ({addr.addressType})
                              </span>
                            </p>
                            <p className="mt-1 text-xs text-[#1E3557]/80">
                              {addr.addressLine}
                              {addr.landmark ? `, ${addr.landmark}` : ""}
                            </p>
                            <p className="text-xs text-[#1E3557]/80">
                              {addr.city}, {addr.state} — {addr.pincode}
                            </p>
                            <p className="mt-1 text-xs text-[#1E3557]/75">
                              Phone: {addr.phone}
                            </p>
                          </div>
                        </div>
                      </label>
                    ))}

                    <button
                      type="button"
                      onClick={() => setSelectedAddressId("new")}
                      className={`flex items-center justify-center gap-2 rounded-sm border border-dashed p-4 text-sm font-medium transition-colors ${
                        selectedAddressId === "new"
                          ? "border-[#B85A3A] bg-[#F7F1E5] text-[#B85A3A]"
                          : "border-[#1E3557]/30 text-[#1E3557]/80 hover:border-[#B85A3A]"
                      }`}
                    >
                      <Plus className="h-4 w-4" /> Use a Different Address
                    </button>
                  </div>
                )}

                {selectedAddressId === "new" && (
                  <div className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="fullName">Full Name *</Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          value={form.fullName}
                          onChange={handleChange}
                          placeholder="Recipient full name"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="phone">10-Digit Mobile Number *</Label>
                        <Input
                          id="phone"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="9876543210"
                          inputMode="numeric"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="addressLine">Street / House Address *</Label>
                      <Input
                        id="addressLine"
                        name="addressLine"
                        value={form.addressLine}
                        onChange={handleChange}
                        placeholder="House no., street name, locality"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          name="city"
                          value={form.city}
                          onChange={handleChange}
                          placeholder="City"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="state">State *</Label>
                        <Input
                          id="state"
                          name="state"
                          value={form.state}
                          onChange={handleChange}
                          placeholder="State"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="pincode">PIN Code *</Label>
                        <Input
                          id="pincode"
                          name="pincode"
                          value={form.pincode}
                          onChange={handleChange}
                          placeholder="6-digit PIN"
                          inputMode="numeric"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="landmark">Landmark (Optional)</Label>
                      <Input
                        id="landmark"
                        name="landmark"
                        value={form.landmark}
                        onChange={handleChange}
                        placeholder="Nearby landmark"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-sm text-[#1E3557]">
                      <Checkbox
                        checked={saveAddress}
                        onCheckedChange={(checked) =>
                          setSaveAddress(checked === true)
                        }
                      />
                      Save this address to my account for future orders
                    </label>
                  </div>
                )}
              </section>

              {/* PAYMENT METHOD (COD FIRST) */}
              <section className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6">
                <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                  Payment Method
                </h2>
                <div className="mt-4 rounded-sm border border-[#B85A3A] bg-[#F7F1E5] p-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked
                      readOnly
                      className="mt-1 accent-[#B85A3A]"
                    />
                    <div>
                      <p className="font-semibold text-[#1E3557]">
                        Cash on Delivery (COD)
                      </p>
                      <p className="mt-1 text-xs text-[#1E3557]/75">
                        Pay securely in cash or UPI upon delivery of your handmade order.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="h-fit rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-6">
              <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                Order Summary
              </h2>

              <div className="mt-4 space-y-3 divide-y divide-[#1E3557]/10">
                {items.map((item) => {
                  const product = item.product || item;
                  const id = product._id || product.id;
                  const qty = Number(item.quantity || 1);
                  const artisanName =
                    typeof product.artisan === "object"
                      ? product.artisan?.name
                      : product.artisan;

                  return (
                    <div
                      key={id}
                      className="flex items-start justify-between gap-3 pt-3 first:pt-0"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#1E3557]">
                          {product.name} × {qty}
                        </p>
                        {artisanName && (
                          <p className="text-xs text-[#1E3557]/65">
                            By {artisanName}
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-semibold text-[#1E3557]">
                        {formatPrice(Number(product.price || 0) * qty)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#1E3557]/80">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#1E3557]/80">
                  <span>Shipping</span>
                  <span>
                    {shippingCharge === 0
                      ? "Complimentary"
                      : formatPrice(shippingCharge)}
                  </span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-lg font-semibold text-[#1E3557]">
                  <span>Total Payable (COD)</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>
              </div>

              {error && (
                <p
                  className="mt-4 rounded-sm border border-[#964428]/30 bg-[#964428]/10 p-3 text-xs font-medium text-[#964428]"
                  role="alert"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                className="mt-6 w-full"
                disabled={loading}
              >
                {loading ? "Placing Order..." : "Place Order (COD)"}
              </Button>

              <div className="mt-4 space-y-1.5 text-xs text-[#1E3557]/70">
                <p className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#B85A3A]" />
                  Multi-artisan orders ship with item-level tracking.
                </p>
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C59B27]" />
                  Verified stock & prices locked at checkout.
                </p>
              </div>
            </aside>
          </form>
        </div>
      </main>
    </PageTransition>
  );
}

export default Checkout;
