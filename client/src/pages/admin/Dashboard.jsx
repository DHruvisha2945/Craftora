
import { Link } from "react-router-dom";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  Bell,
  CheckCircle,
} from "lucide-react";

function Dashboard() {
  const sections = [
    { title: "Customers", description: "Manage customer accounts.", path: "/admin/customers", icon: Users },
    { title: "Artisans", description: "View registered artisans.", path: "/admin/artisans", icon: Store },
    { title: "Approvals", description: "Review artisan applications.", path: "/admin/approvals", icon: CheckCircle },
    { title: "Products", description: "Manage marketplace products.", path: "/admin/products", icon: Package },
    { title: "Orders", description: "Monitor customer orders.", path: "/admin/orders", icon: ShoppingBag },
    { title: "Notifications", description: "View admin notifications.", path: "/admin/notifications", icon: Bell },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">CRAFTORA ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>
          <p>Manage your handmade marketplace from one place.</p>
        </div>
      </div>

      <div className="admin-overview-grid">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Link to={section.path} className="admin-overview-card" key={section.title}>
              <div className="admin-overview-icon"><Icon size={24} /></div>
              <h2>{section.title}</h2>
              <p>{section.description}</p>
              <span>Manage ↗</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default Dashboard;
