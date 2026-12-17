
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  LogOut,
  Menu,
  X,
  Boxes,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

const navigation = [
  {
    label: "Dashboard",
    path: "/artisan/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Products",
    path: "/artisan/products",
    icon: Package,
  },
  {
    label: "Add Product",
    path: "/artisan/products/add",
    icon: PlusCircle,
  },
  {
    label: "Inventory",
    path: "/artisan/inventory",
    icon: Boxes,
  },
  {
    label: "Orders",
    path: "/artisan/orders",
    icon: ShoppingBag,
  },
  {
    label: "Shop Profile",
    path: "/artisan/shop-profile",
    icon: Store,
  },
];

function ArtisanLayout() {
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
          to="/artisan/dashboard"
          className="dashboard-brand"
          onClick={() => setMenuOpen(false)}
        >
          CRAFTORA
          <span>ARTISAN STUDIO</span>
        </NavLink>

        {/* Artisan information */}
        <div className="dashboard-user-info">
          <p>{user?.name || "Artisan"}</p>
          <span>Artisan Account</span>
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

      {/* Main area */}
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

          <span>Artisan Workspace</span>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default ArtisanLayout;
