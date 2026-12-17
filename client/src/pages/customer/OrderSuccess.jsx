import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, ArrowRight, Package } from "lucide-react";
import { formatPrice } from "@/utils/formatPrice";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

function OrderSuccess() {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-16">
        <div className="mx-auto max-w-2xl px-6">
          <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/75 p-8 text-center sm:p-10">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#1E3557] text-[#C59B27]">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <span className="mt-5 block font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Order Confirmed
            </span>
            <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
              Thank You for Supporting Handmade
            </h1>
            <p className="mt-3 text-sm text-[#1E3557]/80">
              Your order has been placed via Cash on Delivery and sent to the
              artisan studio(s) for fulfillment.
            </p>

            {order && (
              <div className="mt-8 rounded-sm border border-[#1E3557]/12 bg-[#F7F1E5] p-6 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
                      Order Number
                    </span>
                    <p className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                      {order.orderNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1E3557]/65">
                      Total Payable (COD)
                    </span>
                    <p className="font-dm-sans text-xl font-semibold text-[#1E3557]">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-2.5 text-sm">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={item._id || idx}
                      className="flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-medium text-[#1E3557]">
                          {item.productName} × {item.quantity}
                        </p>
                        <p className="text-xs text-[#1E3557]/65">
                          Studio: {item.artisanName || "Independent Artisan"}
                        </p>
                      </div>
                      <span className="font-semibold text-[#1E3557]">
                        {formatPrice(item.itemTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.deliveryAddress && (
                  <>
                    <Separator className="my-4" />
                    <div className="text-xs text-[#1E3557]/80">
                      <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E3557]">
                        Delivering To
                      </p>
                      <p className="mt-1 font-medium text-[#1E3557]">
                        {order.deliveryAddress.fullName} ·{" "}
                        {order.deliveryAddress.phone}
                      </p>
                      <p>
                        {order.deliveryAddress.addressLine},{" "}
                        {order.deliveryAddress.city},{" "}
                        {order.deliveryAddress.state} —{" "}
                        {order.deliveryAddress.pincode}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {order?._id && (
                <Button asChild size="lg">
                  <Link to={`/my-orders/${order._id}`}>
                    <Package className="h-4 w-4" />
                    Track Order
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" size="lg">
                <Link to="/my-orders">
                  View All Orders <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link to="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

export default OrderSuccess;
