import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  IndianRupee,
  UserCheck,
  ArrowUpRight,
} from "lucide-react";

import { getAdminOverview } from "@/services/userService";
import { formatPrice } from "@/utils/formatPrice";
import { formatDate } from "@/utils/formatDate";
import { ORDER_STATUS_LABELS } from "@/utils/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminOverview()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats;

  const kpis = [
    {
      label: "Customers",
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      to: "/admin/customers",
    },
    {
      label: "Approved Artisans",
      value: stats?.approvedArtisans ?? 0,
      icon: Store,
      to: "/admin/artisans",
    },
    {
      label: "Pending Requests",
      value: stats?.pendingArtisans ?? 0,
      icon: UserCheck,
      to: "/admin/approvals",
    },
    {
      label: "Active Products",
      value: stats ? `${stats.activeProducts} / ${stats.totalProducts}` : "0",
      icon: Package,
      to: "/admin/products",
    },
    {
      label: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      to: "/admin/orders",
    },
    {
      label: "Marketplace Revenue",
      value: formatPrice(stats?.totalRevenue ?? 0),
      icon: IndianRupee,
      to: "/admin/orders",
    },
  ];

  const categoryDist = stats?.categoryDistribution || [];
  const maxCatCount = Math.max(1, ...categoryDist.map((c) => c.count));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
            Craftora Administration
          </span>
          <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
            Marketplace Overview
          </h1>
          <p className="mt-1 text-sm text-[#1E3557]/75">
            Live statistics directly from Craftora&apos;s MongoDB collections.
          </p>
        </div>

        {(stats?.pendingArtisans || 0) > 0 && (
          <Button asChild>
            <Link to="/admin/approvals">
              Review {stats.pendingArtisans} Pending Artisan
              {stats.pendingArtisans === 1 ? "" : "s"}{" "}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Skeleton key={n} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link key={kpi.label} to={kpi.to} className="group block">
                <Card className="bg-[#EFE5D3] transition-shadow group-hover:shadow-md">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-sm bg-[#1E3557] text-[#C59B27]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E3557]/70">
                        {kpi.label}
                      </p>
                      <p className="mt-1 font-dm-sans text-2xl font-semibold text-[#1E3557]">
                        {kpi.value}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="bg-[#EFE5D3]/70">
          <CardHeader>
            <CardTitle>Active Products by Category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {categoryDist.length === 0 ? (
              <p className="text-sm text-[#1E3557]/70">No active products yet.</p>
            ) : (
              categoryDist.map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{item.category}</span>
                    <span>{item.count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F7F1E5]">
                    <div
                      className="h-full bg-[#B85A3A]"
                      style={{
                        width: `${Math.round((item.count / maxCatCount) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="bg-[#EFE5D3]/70">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Link
              to="/admin/orders"
              className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B85A3A] hover:underline"
            >
              Manage Orders ↗
            </Link>
          </CardHeader>
          <CardContent>
            {(data?.recentOrders || []).length === 0 ? (
              <p className="text-sm text-[#1E3557]/70">No orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {data.recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between rounded-sm bg-[#F7F1E5] p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold">{order.orderNumber}</p>
                      <p className="text-xs text-[#1E3557]/70">
                        {order.customer?.name || "Customer"} ·{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">
                        {ORDER_STATUS_LABELS[order.orderStatus] ||
                          order.orderStatus}
                      </Badge>
                      <p className="mt-1 font-semibold">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;
