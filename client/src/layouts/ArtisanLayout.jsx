import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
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
  Bell,
  Settings,
  ExternalLink,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import { getNotifications } from "@/services/userService";
import { Badge } from "@/components/ui/badge";

const navigation = [
  { label: "Overview", path: "/artisan/dashboard", icon: LayoutDashboard },
  { label: "My Products", path: "/artisan/products", icon: Package },
  { label: "Add Product", path: "/artisan/products/add", icon: PlusCircle },
  { label: "Inventory", path: "/artisan/inventory", icon: Boxes },
  { label: "Orders", path: "/artisan/orders", icon: ShoppingBag },
  { label: "Shop Profile", path: "/artisan/shop-profile", icon: Store },
  { label: "Notifications", path: "/artisan/notifications", icon: Bell },
  { label: "Settings", path: "/artisan/settings", icon: Settings },
];

function ArtisanLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    getNotifications({ limit: 1 })
      .then((res) => setUnreadCount(res?.unreadCount || 0))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#F7F1E5] text-[#1E3557]">
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1E3557]/50 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#1E3557]/12 bg-[#1E3557] text-[#F7F1E5] transition-transform duration-200 lg:static lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-[#F7F1E5]/12 px-6 py-5">
          <NavLink
            to="/artisan/dashboard"
            onClick={() => setMenuOpen(false)}
            className="block font-cormorant text-3xl font-bold tracking-wider text-[#F7F1E5]"
          >
            CRAFTORA<span className="text-[#C59B27]">.</span>
          </NavLink>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C59B27]">
            Artisan Studio
          </span>
        </div>

        <div className="border-b border-[#F7F1E5]/12 px-6 py-4">
          <p className="font-semibold text-[#F7F1E5]">{user?.name || "Artisan"}</p>
          <Badge variant="brass" className="mt-1.5 bg-[#C59B27]/20 text-[#F7F1E5]">
            Approved Artisan
          </Badge>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-sm px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#B85A3A] text-[#F7F1E5]"
                    : "text-[#F7F1E5]/80 hover:bg-[#F7F1E5]/10 hover:text-[#F7F1E5]"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon size={17} />
                <span>{label}</span>
              </span>
              {label === "Notifications" && unreadCount > 0 && (
                <span className="rounded-full bg-[#C59B27] px-2 py-0.5 text-[10px] font-bold text-[#1E3557]">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-[#F7F1E5]/12 p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-sm px-3.5 py-2 text-xs text-[#F7F1E5]/75 hover:bg-[#F7F1E5]/10 hover:text-[#F7F1E5]"
          >
            <ExternalLink size={15} />
            View Marketplace
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-sm px-3.5 py-2.5 text-sm font-medium text-[#F7F1E5]/85 hover:bg-[#964428]"
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#1E3557]/12 bg-[#EFE5D3]/70 px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="text-[#1E3557] lg:hidden"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
            <span className="font-montserrat text-xs font-semibold uppercase tracking-[0.16em] text-[#1E3557]">
              Artisan Workspace
            </span>
          </div>
          <span className="text-xs text-[#1E3557]/70">{user?.email}</span>
        </header>

        <main className="flex-1 p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default ArtisanLayout;
