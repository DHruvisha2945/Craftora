import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";

// Layouts
import CustomerLayout from "@/layouts/CustomerLayout";
import ArtisanLayout from "@/layouts/ArtisanLayout";
import AdminLayout from "@/layouts/AdminLayout";
import ProtectedRoute from "@/routes/ProtectedRoute";

// Shared Components
import AccountSettings from "@/components/common/AccountSettings";
import NotificationsPanel from "@/components/common/NotificationsPanel";
import { useAuth } from "@/context/useAuth";
import { getNotifications } from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Customer pages
import Home from "@/pages/customer/Home";
import Products from "@/pages/customer/Products";
import ProductDetails from "@/pages/customer/ProductDetails";
import Categories from "@/pages/customer/Categories";
import Collections from "@/pages/customer/Collections";
import Cart from "@/pages/customer/Cart";
import Wishlist from "@/pages/customer/Wishlist";
import Checkout from "@/pages/customer/Checkout";
import OrderSuccess from "@/pages/customer/OrderSuccess";
import MyOrders from "@/pages/customer/MyOrders";
import OrderDetails from "@/pages/customer/OrderDetails";
import Profile from "@/pages/customer/Profile";
import CustomerArtisans from "@/pages/customer/Artisans";
import ArtisanProfile from "@/pages/customer/ArtisanProfile";
import Login from "@/pages/customer/Login";
import Register from "@/pages/customer/Register";
import ForgotPassword from "@/pages/customer/ForgotPassword";
import StoryDetails from "@/pages/customer/StoryDetails";
import Contact from "@/pages/customer/Contact";
import {
  PrivacyPolicy,
  TermsAndConditions,
  ShippingPolicy,
  ReturnPolicy,
} from "@/pages/customer/PolicyPages";
import NotFound from "@/pages/customer/NotFound";

// Artisan pages
import ArtisanDashboard from "@/pages/artisan/Dashboard";
import MyProducts from "@/pages/artisan/MyProducts";
import AddProduct from "@/pages/artisan/AddProduct";
import EditProduct from "@/pages/artisan/EditProduct";
import ArtisanOrders from "@/pages/artisan/Orders";
import ShopProfile from "@/pages/artisan/ShopProfile";
import Inventory from "@/pages/artisan/Inventory";

// Admin pages
import AdminDashboard from "@/pages/admin/Dashboard";
import Customers from "@/pages/admin/Customers";
import AdminArtisans from "@/pages/admin/Artisans";
import ArtisanApprovals from "@/pages/admin/ArtisanApprovals";
import AdminProducts from "@/pages/admin/Products";
import AdminOrders from "@/pages/admin/Orders";
import AdminNotifications from "@/pages/admin/Notifications";
import ActivityLogs from "@/pages/admin/ActivityLogs";

function PendingApproval() {
  const { user, logout, refreshUser } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    refreshUser?.();
    getNotifications({ limit: 5 })
      .then((res) => setNotifications(res?.notifications || []))
      .catch(() => {});
  }, [refreshUser]);

  const status = String(user?.artisanStatus || "pending").toLowerCase();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F1E5] px-4 py-12">
      <div className="max-w-lg w-full rounded-md border border-[#1E3557]/15 bg-[#EFE5D3] p-8 text-center">
        <Badge variant={status === "rejected" ? "destructive" : "brass"}>
          Status: {status}
        </Badge>

        <h1 className="mt-4 font-cormorant text-4xl font-semibold text-[#1E3557]">
          {status === "rejected"
            ? "Application Not Approved"
            : "Application Under Review"}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/85">
          {status === "rejected"
            ? "Your artisan studio application was not approved at this time. Please reach out to our team if you would like to share more details about your craft."
            : "Thank you for applying to Craftora. Only approved artisans can list handmade products or fulfill orders. Once an administrator reviews your account, your studio dashboard will unlock automatically."}
        </p>

        {notifications.length > 0 && (
          <div className="mt-6 space-y-2 rounded-sm border border-[#1E3557]/12 bg-[#F7F1E5] p-4 text-left">
            <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B85A3A]">
              Recent Updates
            </p>
            {notifications.map((n) => (
              <div key={n._id} className="text-xs text-[#1E3557]/85">
                <strong>{n.title}:</strong> {n.message}
              </div>
            ))}
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {status === "approved" ? (
            <Button asChild>
              <Link to="/artisan/dashboard">Open Artisan Dashboard</Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to="/">Return to Marketplace</Link>
            </Button>
          )}
          <Button variant="ghost" onClick={logout}>
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* CUSTOMER WEBSITE */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />

        <Route path="/products" element={<Products />} />
        <Route path="/search" element={<Products isSearchPage />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/artisans" element={<CustomerArtisans />} />
        <Route path="/artisans/:id" element={<ArtisanProfile />} />

        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="/about" element={<StoryDetails defaultSlug="craftora" />} />
        <Route path="/stories/:slug" element={<StoryDetails />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/shipping-policy" element={<ShippingPolicy />} />
        <Route path="/return-policy" element={<ReturnPolicy />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* CUSTOMER PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/my-orders/:id" element={<OrderDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* CUSTOM 404 PAGE */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* ARTISAN PENDING APPROVAL */}
      <Route
        path="/artisan/pending-approval"
        element={
          <ProtectedRoute allowedRoles={["artisan"]} requireApproval={false} />
        }
      >
        <Route index element={<PendingApproval />} />
      </Route>

      {/* ARTISAN WORKSPACE (APPROVED ONLY) */}
      <Route element={<ProtectedRoute allowedRoles={["artisan"]} />}>
        <Route path="/artisan" element={<ArtisanLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ArtisanDashboard />} />
          <Route path="products" element={<MyProducts />} />
          <Route path="products/add" element={<AddProduct />} />
          <Route path="products/edit/:id" element={<EditProduct />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="orders" element={<ArtisanOrders />} />
          <Route path="shop-profile" element={<ShopProfile />} />
          <Route
            path="notifications"
            element={<NotificationsPanel heading="Studio Notifications" />}
          />
          <Route
            path="settings"
            element={<AccountSettings title="Artisan Account Settings" />}
          />
        </Route>
      </Route>

      {/* ADMIN WORKSPACE */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="customers" element={<Customers />} />
          <Route path="artisans" element={<AdminArtisans />} />
          <Route path="approvals" element={<ArtisanApprovals />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="activity-logs" element={<ActivityLogs />} />
          <Route
            path="settings"
            element={<AccountSettings title="Admin Account Settings" />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
