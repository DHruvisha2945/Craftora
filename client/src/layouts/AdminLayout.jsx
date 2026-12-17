import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Store,
  Package,
  ShoppingBag,
  Bell,
  ClipboardList,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import { getNotifications } from "@/services/userService";

const navigation = [
  { label: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Pending Requests", path: "/admin/approvals", icon: UserCheck },
  { label: "Artisans", path: "/admin/artisans", icon: Store },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Products", path: "/admin/products", icon: Package },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Notifications", path: "/admin/notifications", icon: Bell },
  { label: "Activity Logs", path: "/admin/activity-logs", icon: ClipboardList },
  { label: "Settings", path: "/admin/settings", icon: Settings },
];

function AdminLayout() {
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
            to="/admin/dashboard"
            onClick={() => setMenuOpen(false)}
            className="block font-cormorant text-3xl font-bold tracking-wider text-[#F7F1E5]"
          >
            CRAFTORA<span className="text-[#C59B27]">.</span>
          </NavLink>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C59B27]">
            Admin Panel
          </span>
        </div>

        <div className="border-b border-[#F7F1E5]/12 px-6 py-4">
          <p className="font-semibold text-[#F7F1E5]">
            {user?.name || "Administrator"}
          </p>
          <span className="text-xs text-[#F7F1E5]/65">Marketplace Admin</span>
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
              Administration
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

export default AdminLayout;
