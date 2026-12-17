
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  UserCheck,
  Package,
  ShoppingBag,
  Bell,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

const navigation = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Artisans", path: "/admin/artisans", icon: UserCheck },
  { label: "Approvals", path: "/admin/approvals", icon: UserCheck },
  { label: "Products", path: "/admin/products", icon: Package },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Notifications", path: "/admin/notifications", icon: Bell },
];

function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout">

      {/* Mobile overlay */}
      {menuOpen && (
        <div
          className="dashboard-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar ${
          menuOpen ? "sidebar-open" : ""
        }`}
      >
        <NavLink
          to="/admin/dashboard"
          className="dashboard-brand"
          onClick={() => setMenuOpen(false)}
        >
          CRAFTORA
          <span>ADMIN PANEL</span>
        </NavLink>

        {/* Admin information */}
        <div className="dashboard-user-info">
          <p>{user?.name || "Administrator"}</p>
          <span>Admin Account</span>
        </div>

        {/* Navigation */}
        <nav className="dashboard-navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `dashboard-nav-link ${
                  isActive ? "active" : ""
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <button
          type="button"
          className="dashboard-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main content */}
      <div className="dashboard-main">

        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <span>Administration</span>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default AdminLayout;
