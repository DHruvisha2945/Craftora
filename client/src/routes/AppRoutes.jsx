
import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import CustomerLayout from "../layouts/CustomerLayout";
import ArtisanLayout from "../layouts/ArtisanLayout";
import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "./ProtectedRoute";

// Customer pages
import Home from "../pages/customer/Home";
import Products from "../pages/customer/Products";
import ProductDetails from "../pages/customer/ProductDetails";
import Categories from "../pages/customer/Categories";
import Collections from "../pages/customer/Collections";
import Cart from "../pages/customer/Cart";
import Wishlist from "../pages/customer/Wishlist";
import Checkout from "../pages/customer/Checkout";
import OrderSuccess from "../pages/customer/OrderSuccess";
import MyOrders from "../pages/customer/MyOrders";
import OrderDetails from "../pages/customer/OrderDetails";
import Profile from "../pages/customer/Profile";
import CustomerArtisans from "../pages/customer/Artisans";
import Login from "../pages/customer/Login";
import Register from "../pages/customer/Register";
import StoryDetails from "../pages/customer/StoryDetails";

// Artisan pages
import ArtisanDashboard from "../pages/artisan/Dashboard";
import MyProducts from "../pages/artisan/MyProducts";
import AddProduct from "../pages/artisan/AddProduct";
import EditProduct from "../pages/artisan/EditProduct";
import ArtisanOrders from "../pages/artisan/Orders";
import ShopProfile from "../pages/artisan/ShopProfile";
import Inventory from "../pages/artisan/Inventory";

// Admin pages
import AdminDashboard from "../pages/admin/Dashboard";
import Customers from "../pages/admin/Customers";
import AdminArtisans from "../pages/admin/Artisans";
import ArtisanApprovals from "../pages/admin/ArtisanApprovals";
import AdminProducts from "../pages/admin/Products";
import AdminOrders from "../pages/admin/Orders";
import Notifications from "../pages/admin/Notifications";

// Pending approval page
function PendingApproval() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F1E5] px-4">
      <div className="max-w-md text-center bg-[#EFE5D3] p-8 rounded-xl">
        <h1 className="text-2xl font-bold text-[#1E3557] mb-4">
          Application Under Review
        </h1>

        <p className="text-[#1E3557]">
          Thank you for registering as an artisan with Craftora.
          Your application is currently awaiting admin approval.
        </p>

        <p className="mt-4 text-[#964428]">
          You will be able to access your artisan dashboard
          once your application is approved.
        </p>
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
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/artisans" element={<CustomerArtisans />} />

        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />

        <Route
          path="/about"
          element={<StoryDetails defaultSlug="craftora" />}
        />

        <Route path="/stories/:slug" element={<StoryDetails />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* CUSTOMER PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/my-orders/:id" element={<OrderDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* ARTISAN PENDING APPROVAL */}
      <Route
        path="/artisan/pending-approval"
        element={
          <ProtectedRoute
            allowedRoles={["artisan"]}
            requireApproval={false}
          />
        }
      >
        <Route index element={<PendingApproval />} />
      </Route>

      {/* ARTISAN WORKSPACE */}
      <Route element={<ProtectedRoute allowedRoles={["artisan"]} />}>
        <Route path="/artisan" element={<ArtisanLayout />}>
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route path="dashboard" element={<ArtisanDashboard />} />
          <Route path="products" element={<MyProducts />} />
          <Route path="products/add" element={<AddProduct />} />
          <Route path="products/edit/:id" element={<EditProduct />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="orders" element={<ArtisanOrders />} />
          <Route path="shop-profile" element={<ShopProfile />} />
        </Route>
      </Route>

      {/* ADMIN WORKSPACE */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="customers" element={<Customers />} />
          <Route path="artisans" element={<AdminArtisans />} />
          <Route path="approvals" element={<ArtisanApprovals />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>

      {/* PAGE NOT FOUND */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

export default AppRoutes;
