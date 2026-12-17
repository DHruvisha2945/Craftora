import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  PlusCircle,
  Store,
  IndianRupee,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import { getArtisanStats } from "@/services/orderService";
import { formatPrice } from "@/utils/formatPrice";
import { formatDate } from "@/utils/formatDate";
import { ORDER_STATUS_LABELS } from "@/utils/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getArtisanStats()
      .then((res) => {
        if (active) {
          setStats(res?.stats || null);
          setRecentOrders(res?.recentOrders || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const metricCards = [
    {
      label: "Active Products",
      value: stats ? `${stats.activeProducts} / ${stats.totalProducts}` : "0",
      icon: Package,
    },
    {
      label: "Incoming Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
    },
    {
      label: "Pending Items",
      value: stats?.pendingItemsCount ?? 0,
      icon: AlertTriangle,
    },
    {
      label: "Studio Earnings",
      value: formatPrice(stats?.totalEarnings ?? 0),
      icon: IndianRupee,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
            Artisan Studio Overview
          </span>
          <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
            Welcome, {user?.name || "Artisan"}
          </h1>
          <p className="mt-1 text-sm text-[#1E3557]/75">
            Live marketplace metrics for {stats?.shopName || "your studio"}.
          </p>
        </div>

        <Button asChild>
          <Link to="/artisan/products/add">
            <PlusCircle className="h-4 w-4" /> Add Product
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} className="bg-[#EFE5D3]">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-sm bg-[#1E3557] text-[#C59B27]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E3557]/70">
                      {card.label}
                    </p>
                    <p className="mt-1 font-dm-sans text-2xl font-semibold text-[#1E3557]">
                      {card.value}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {stats && (stats.outOfStockCount > 0 || stats.lowStockCount > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#C59B27]/50 bg-[#EFE5D3] p-4 text-sm">
          <div className="flex items-center gap-2.5 text-[#1E3557]">
            <AlertTriangle className="h-4 w-4 text-[#B85A3A]" />
            <span>
              Inventory notice: <strong>{stats.outOfStockCount}</strong> out of
              stock, <strong>{stats.lowStockCount}</strong> low stock (≤ 5).
            </span>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/artisan/inventory">Update Stock</Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="bg-[#EFE5D3]/70">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Order Items</CardTitle>
            <Link
              to="/artisan/orders"
              className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:underline"
            >
              View All ↗
            </Link>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-[#1E3557]/70">
                No customer orders for your products yet.
              </p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between rounded-sm border border-[#1E3557]/10 bg-[#F7F1E5] p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#1E3557]">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#1E3557]/70">
                        {order.items?.length || 0} item(s) ·{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">
                        {ORDER_STATUS_LABELS[order.orderStatus] ||
                          order.orderStatus}
                      </Badge>
                      <p className="mt-1 font-semibold">
                        {formatPrice(order.artisanSubtotal)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-[#EFE5D3]/70">
          <CardHeader>
            <CardTitle>Studio Checklist</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-sm bg-[#F7F1E5] p-3.5">
              <div className="flex items-center gap-2.5">
                <Store className="h-4 w-4 text-[#B85A3A]" />
                <span>
                  Storefront Status:{" "}
                  <strong>
                    {stats?.shopPublished ? "Published" : "Needs Setup"}
                  </strong>
                </span>
              </div>
              <Link
                to="/artisan/shop-profile"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85A3A] hover:underline"
              >
                Edit Studio <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="flex items-center justify-between rounded-sm bg-[#F7F1E5] p-3.5">
              <span>Manage catalog & upload studio photos</span>
              <Link
                to="/artisan/products"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85A3A] hover:underline"
              >
                My Products <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="flex items-center justify-between rounded-sm bg-[#F7F1E5] p-3.5">
              <span>Confirm and ship incoming orders</span>
              <Link
                to="/artisan/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85A3A] hover:underline"
              >
                Fulfill Orders <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;
