import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getAllOrders,
  updateAdminPaymentStatus,
  updateAdminOrderStatus,
} from "@/services/orderService";
import { formatPrice } from "@/utils/formatPrice";
import { formatDate } from "@/utils/formatDate";
import { ORDER_STATUS_LABELS } from "@/utils/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const loadOrders = async (filterVal = statusFilter) => {
    try {
      setLoading(true);
      const res = await getAllOrders({
        status: filterVal === "all" ? "" : filterVal,
        limit: 50,
      });
      setOrders(res?.orders || []);
    } catch {
      toast.error("Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getAllOrders({
      status: statusFilter === "all" ? "" : statusFilter,
      limit: 50,
    })
      .then((res) => {
        if (active) setOrders(res?.orders || []);
      })
      .catch(() => {
        if (active) toast.error("Unable to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleMarkPaid = async (orderId) => {
    try {
      setUpdatingId(orderId);
      await updateAdminPaymentStatus(orderId, "paid");
      toast.success("COD payment marked as paid.");
      await loadOrders();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to update payment status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      setUpdatingId(orderId);
      await updateAdminOrderStatus(orderId, nextStatus);
      toast.success(`Order status updated to ${nextStatus}.`);
      await loadOrders();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to update order status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
            Order Operations
          </span>
          <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
            All Orders ({orders.length})
          </h1>
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items / Artisans</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>COD Payment</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell>
                  <p className="font-semibold">{order.orderNumber}</p>
                  <p className="text-xs text-[#1E3557]/65">
                    {formatDate(order.createdAt)}
                  </p>
                </TableCell>
                <TableCell>
                  <p>{order.customer?.name || order.deliveryAddress?.fullName}</p>
                  <p className="text-xs text-[#1E3557]/65">
                    {order.customer?.email || ""}
                  </p>
                </TableCell>
                <TableCell>
                  <div className="space-y-1 text-xs">
                    {(order.items || []).map((item, idx) => (
                      <p key={item._id || idx}>
                        {item.productName} × {item.quantity}{" "}
                        <span className="text-[#B85A3A]">
                          ({item.artisanName || item.artisan?.name} ·{" "}
                          {ORDER_STATUS_LABELS[item.itemStatus] ||
                            item.itemStatus}
                          )
                        </span>
                      </p>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="font-semibold">
                  {formatPrice(order.totalAmount)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      order.paymentStatus === "paid" ? "brass" : "secondary"
                    }
                  >
                    {order.paymentStatus}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Select
                    value={order.orderStatus}
                    onValueChange={(val) => handleStatusChange(order._id, val)}
                    disabled={
                      updatingId === order._id ||
                      order.orderStatus === "cancelled"
                    }
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  {order.orderStatus === "delivered" &&
                    order.paymentStatus !== "paid" && (
                      <Button
                        size="sm"
                        disabled={updatingId === order._id}
                        onClick={() => handleMarkPaid(order._id)}
                      >
                        Mark Paid
                      </Button>
                    )}
                </TableCell>
              </TableRow>
            ))}
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-[#1E3557]/65">
                  No orders found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default Orders;
