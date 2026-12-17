
import { Link } from "react-router-dom";
import { Package, ShoppingBag, PlusCircle, Store } from "lucide-react";
import { useAuth } from "../../context/useAuth";

function Dashboard() {
  const auth = useAuth();
  const user = auth?.user;

  const stats = [
    { label: "Total Products", value: "—", icon: Package },
    { label: "Total Orders", value: "—", icon: ShoppingBag },
    { label: "Shop Status", value: "Active", icon: Store },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">ARTISAN WORKSPACE</span>
          <h1>Welcome, {user?.name || user?.fullName || "Artisan"}</h1>
          <p>Manage your handmade creations and grow your shop.</p>
        </div>
        <Link to="/artisan/products/add" className="craftora-button btn-primary">
          <PlusCircle size={17} /> Add Product
        </Link>
      </div>

      <div className="dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="dashboard-stat-card" key={stat.label}>
              <div className="dashboard-stat-icon"><Icon size={22} /></div>
              <div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <section className="dashboard-panel">
        <span className="eyebrow">GET STARTED</span>
        <h2>Your creative journey starts here.</h2>
        <p>
          Add your handmade products, maintain your inventory and manage
          customer orders from one place.
        </p>
        <div className="dashboard-quick-links">
          <Link to="/artisan/products/add">Add your first product ↗</Link>
          <Link to="/artisan/products">Manage products ↗</Link>
          <Link to="/artisan/shop-profile">Update shop profile ↗</Link>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
