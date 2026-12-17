import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Circle, XCircle } from "lucide-react";

import { getOrderById, cancelMyOrder } from "@/services/orderService";
import { formatPrice } from "@/utils/formatPrice";
import { formatDate } from "@/utils/formatDate";
import { ORDER_STATUS_LABELS } from "@/utils/constants";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const TRACKING_STEPS = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

function TrackingBar({ status }) {
  const normalized = status === "placed" ? "pending" : String(status || "").toLowerCase();
  if (normalized === "cancelled" || normalized === "rejected") {
    return (
      <div className="flex items-center gap-2 rounded-sm border border-[#964428]/30 bg-[#964428]/10 p-3 text-xs font-medium text-[#964428]">
        <XCircle className="h-4 w-4 shrink-0" />
        This item / order has been cancelled.
      </div>
    );
  }

  const activeIdx = TRACKING_STEPS.findIndex((s) => s.key === normalized);

  return (
    <div className="grid grid-cols-5 gap-2 pt-2">
      {TRACKING_STEPS.map((step, idx) => {
        const done = idx <= activeIdx;
        return (
          <div key={step.key} className="flex flex-col items-center text-center">
            <div
              className={`grid h-7 w-7 place-items-center rounded-full border ${
                done
                  ? "border-[#B85A3A] bg-[#B85A3A] text-[#F7F1E5]"
                  : "border-[#1E3557]/25 bg-[#F7F1E5] text-[#1E3557]/40"
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Circle className="h-3.5 w-3.5" />
              )}
            </div>
            <span
              className={`mt-1.5 font-montserrat text-[9px] uppercase tracking-[0.08em] ${
                done ? "font-semibold text-[#1E3557]" : "text-[#1E3557]/55"
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    getOrderById(id)
      .then((res) => {
        if (active) {
          setOrder(res?.order || null);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message || "Unable to load order details."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleCancel = async () => {
    try {
      setCancelling(true);
      const res = await cancelMyOrder(id, "Cancelled by customer");
      setOrder(res?.order || order);
      toast.success("Order cancelled and stock restored.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to cancel this order."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-[min(1000px,92%)] py-14 space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-cormorant text-4xl font-semibold text-[#1E3557]">
          Order Not Found
        </h1>
        <p className="mt-2 text-sm text-[#1E3557]/75">{error}</p>
        <Button asChild className="mt-6">
          <Link to="/my-orders">Back to My Orders</Link>
        </Button>
      </main>
    );
  }

  const canCancel =
    order.orderStatus !== "cancelled" &&
    !(order.items || []).some((i) =>
      ["processing", "shipped", "delivered"].includes(i.itemStatus)
    );

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-14">
        <div className="mx-auto w-[min(1040px,92%)] space-y-8">
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-1.5 font-montserrat text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
          </Link>

          <header className="flex flex-wrap items-start justify-between gap-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/75 p-6">
            <div>
              <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
                Order Tracking & Details
              </span>
              <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
                {order.orderNumber}
              </h1>
              <p className="mt-1 text-xs text-[#1E3557]/75">
                Placed on {formatDate(order.createdAt)} · Cash on Delivery (
                {order.paymentStatus})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="indigo">
                Overall:{" "}
                {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
              </Badge>

              {canCancel && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={cancelling}
                    >
                      Cancel Order
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will cancel order {order.orderNumber} before the
                        artisan begins preparation.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Order</AlertDialogCancel>
                      <AlertDialogAction onClick={handleCancel}>
                        Confirm Cancellation
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </header>

          {/* OVERALL TRACKING */}
          <section className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/50 p-6">
            <h2 className="mb-4 font-cormorant text-2xl font-semibold text-[#1E3557]">
              Order Progress
            </h2>
            <TrackingBar status={order.orderStatus} />
          </section>

          {/* ITEM-LEVEL MULTI-ARTISAN BREAKDOWN */}
          <section className="space-y-4">
            <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
              Items & Artisan Fulfillment ({order.items?.length || 0})
            </h2>

            {(order.items || []).map((item, idx) => (
              <article
                key={item._id || idx}
                className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {item.productImage && (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-20 w-16 shrink-0 object-cover"
                      />
                    )}
                    <div>
                      <h3 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                        {item.productName}
                      </h3>
                      <p className="text-xs text-[#1E3557]/75">
                        Studio:{" "}
                        <strong>
                          {item.artisanName || item.artisan?.name || "Artisan"}
                        </strong>{" "}
                        · Qty: {item.quantity} × {formatPrice(item.price)}
                      </p>
                      {item.cancellationReason && (
                        <p className="mt-1 text-xs text-[#964428]">
                          Note: {item.cancellationReason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <Badge variant="secondary">
                      {ORDER_STATUS_LABELS[item.itemStatus] || item.itemStatus}
                    </Badge>
                    <p className="mt-1 font-dm-sans text-lg font-semibold text-[#1E3557]">
                      {formatPrice(item.itemTotal)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#1E3557]/10 pt-3">
                  <TrackingBar status={item.itemStatus || order.orderStatus} />
                </div>
              </article>
            ))}
          </section>

          {/* DELIVERY & TOTALS */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/60 p-6">
              <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                Delivery Address
              </h2>
              {order.deliveryAddress && (
                <div className="mt-3 space-y-1 text-sm text-[#1E3557]/85">
                  <p className="font-semibold text-[#1E3557]">
                    {order.deliveryAddress.fullName}
                  </p>
                  <p>{order.deliveryAddress.addressLine}</p>
                  {order.deliveryAddress.landmark && (
                    <p>Landmark: {order.deliveryAddress.landmark}</p>
                  )}
                  <p>
                    {order.deliveryAddress.city}, {order.deliveryAddress.state} —{" "}
                    {order.deliveryAddress.pincode}
                  </p>
                  <p>Phone: {order.deliveryAddress.phone}</p>
                </div>
              )}
            </section>

            <section className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-6">
              <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                Payment Summary
              </h2>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>
                    {order.shippingCharge === 0
                      ? "Complimentary"
                      : formatPrice(order.shippingCharge)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total (COD)</span>
                  <span>{formatPrice(order.totalAmount)}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

export default OrderDetails;
