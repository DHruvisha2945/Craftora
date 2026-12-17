import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";

import {
  getArtisanOrders,
  updateArtisanOrderStatus,
} from "@/services/orderService";
import { formatPrice } from "@/utils/formatPrice";
import { formatDate } from "@/utils/formatDate";
import { ORDER_STATUS_LABELS } from "@/utils/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const NEXT_ACTIONS = {
  pending: [
    { status: "confirmed", label: "Confirm Order" },
    { status: "cancelled", label: "Cancel Items", destructive: true },
  ],
  confirmed: [
    { status: "processing", label: "Mark Processing" },
    { status: "cancelled", label: "Cancel Items", destructive: true },
  ],
  processing: [{ status: "shipped", label: "Mark Shipped" }],
  shipped: [{ status: "delivered", label: "Mark Delivered" }],
  delivered: [],
  cancelled: [],
};

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [cancelDialog, setCancelDialog] = useState({
    open: false,
    orderId: "",
    reason: "",
  });

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await getArtisanOrders();
      setOrders(res?.orders || []);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to load studio orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getArtisanOrders()
      .then((res) => {
        if (active) setOrders(res?.orders || []);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err?.response?.data?.message || "Unable to load studio orders."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (orderId, nextStatus, reason = "") => {
    if (nextStatus === "cancelled" && !reason.trim()) {
      setCancelDialog({ open: true, orderId, reason: "" });
      return;
    }

    try {
      setSavingId(orderId);
      const res = await updateArtisanOrderStatus(orderId, nextStatus, reason);
      if (res?.order) {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? res.order : o))
        );
      } else {
        await loadOrders();
      }
      toast.success(`Items updated to ${ORDER_STATUS_LABELS[nextStatus] || nextStatus}.`);
      setCancelDialog({ open: false, orderId: "", reason: "" });
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to update order status."
      );
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Studio Fulfillment
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          Incoming Order Items
        </h1>
        <p className="mt-1 text-sm text-[#1E3557]/75">
          View and fulfill only the items belonging to your studio. Multi-artisan
          orders isolate your fulfillment state cleanly.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <Skeleton key={n} className="h-40 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#1E3557]/40" />
          <h2 className="mt-4 font-cormorant text-2xl text-[#1E3557]">
            No orders yet
          </h2>
          <p className="mt-1 text-sm text-[#1E3557]/75">
            Customer orders containing your products will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = String(order.orderStatus || "pending").toLowerCase();
            const actions = NEXT_ACTIONS[status] || [];

            return (
              <article
                key={order._id}
                className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3557]/10 pb-3">
                  <div>
                    <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
                      {order.orderNumber}
                    </span>
                    <p className="text-xs text-[#1E3557]/70">
                      {formatDate(order.createdAt)} · Customer:{" "}
                      {order.customer?.name ||
                        order.deliveryAddress?.fullName ||
                        "Customer"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="indigo">
                      Your Fulfillment: {ORDER_STATUS_LABELS[status] || status}
                    </Badge>
                    <strong className="font-dm-sans text-lg">
                      {formatPrice(order.artisanSubtotal)}
                    </strong>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={item._id || idx}
                      className="flex items-center justify-between rounded-sm bg-[#F7F1E5] p-3 text-sm"
                    >
                      <span>
                        <strong>{item.productName}</strong> × {item.quantity}
                      </span>
                      <span className="font-medium">
                        {formatPrice(item.itemTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.deliveryAddress && (
                  <p className="mt-3 text-xs text-[#1E3557]/75">
                    Ship to: {order.deliveryAddress.fullName},{" "}
                    {order.deliveryAddress.city}, {order.deliveryAddress.state}{" "}
                    — {order.deliveryAddress.pincode}
                  </p>
                )}

                {actions.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#1E3557]/10 pt-3">
                    {actions.map((act) => (
                      <Button
                        key={act.status}
                        size="sm"
                        variant={act.destructive ? "destructive" : "default"}
                        disabled={savingId === order._id}
                        onClick={() =>
                          handleStatusUpdate(order._id, act.status)
                        }
                      >
                        {act.label}
                      </Button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Dialog
        open={cancelDialog.open}
        onOpenChange={(open) =>
          setCancelDialog((prev) => ({ ...prev, open }))
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Your Order Items</DialogTitle>
            <DialogDescription>
              Provide a brief reason for cancelling. Stock will be automatically
              restored and the customer notified.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={cancelDialog.reason}
            onChange={(e) =>
              setCancelDialog((prev) => ({ ...prev, reason: e.target.value }))
            }
            placeholder="Reason for cancellation (required)"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setCancelDialog({ open: false, orderId: "", reason: "" })
              }
            >
              Keep Items
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                handleStatusUpdate(
                  cancelDialog.orderId,
                  "cancelled",
                  cancelDialog.reason
                )
              }
            >
              Confirm Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Orders;
