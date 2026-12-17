import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ArrowUpRight } from "lucide-react";

import { getMyOrders } from "@/services/orderService";
import { formatPrice } from "@/utils/formatPrice";
import { formatDate } from "@/utils/formatDate";
import { ORDER_STATUS_LABELS } from "@/utils/constants";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function statusVariant(status) {
  const s = String(status || "").toLowerCase();
  if (s === "delivered") return "brass";
  if (s === "cancelled" || s === "rejected") return "destructive";
  if (s === "shipped" || s === "processing" || s === "confirmed") return "indigo";
  return "secondary";
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMyOrders()
      .then((res) => {
        if (active) setOrders(res?.orders || []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message || "Unable to fetch your orders."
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

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-14">
        <div className="mx-auto w-[min(1100px,92%)]">
          <header className="mb-10 border-b border-[#1E3557]/12 pb-6">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
              Order History
            </span>
            <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
              My Orders
            </h1>
          </header>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-36 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-md border border-[#964428]/30 bg-[#EFE5D3] p-6 text-sm text-[#964428]">
              {error}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65 px-6 py-16 text-center">
              <Package className="mx-auto h-12 w-12 text-[#1E3557]/35" />
              <h2 className="mt-4 font-cormorant text-3xl font-semibold text-[#1E3557]">
                No orders placed yet
              </h2>
              <p className="mt-2 text-sm text-[#1E3557]/75">
                Once you place a handmade order, you can track every artisan
                studio&apos;s fulfillment right here.
              </p>
              <Button asChild className="mt-6">
                <Link to="/products">Explore Handmade Finds</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const statusLabel =
                  ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus;

                return (
                  <article
                    key={order._id}
                    className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/65 p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3557]/10 pb-4">
                      <div>
                        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
                          {order.orderNumber}
                        </span>
                        <p className="text-xs text-[#1E3557]/70">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <Badge variant={statusVariant(order.orderStatus)}>
                          {statusLabel}
                        </Badge>
                        <strong className="font-dm-sans text-lg text-[#1E3557]">
                          {formatPrice(order.totalAmount)}
                        </strong>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(order.items || []).map((item, idx) => (
                        <div
                          key={item._id || idx}
                          className="flex items-center gap-3 rounded-sm bg-[#F7F1E5]/80 p-3"
                        >
                          {item.productImage && (
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="h-14 w-12 shrink-0 object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#1E3557]">
                              {item.productName} × {item.quantity}
                            </p>
                            <p className="text-xs text-[#1E3557]/70">
                              {item.artisanName || item.artisan?.name || "Artisan"} ·{" "}
                              <span className="font-medium text-[#B85A3A]">
                                {ORDER_STATUS_LABELS[item.itemStatus] ||
                                  item.itemStatus ||
                                  statusLabel}
                              </span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-2">
                      <span className="text-xs text-[#1E3557]/70">
                        Payment: Cash on Delivery ({order.paymentStatus})
                      </span>
                      <Button asChild variant="outline" size="sm">
                        <Link to={`/my-orders/${order._id}`}>
                          Order Details & Tracking{" "}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </PageTransition>
  );
}

export default MyOrders;
