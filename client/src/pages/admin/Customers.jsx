
import { useEffect, useState } from "react";
import { getAllUsers } from "../../services/userService";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const response = await getAllUsers();
        const data = response?.data?.users || response?.data || response;
        const users = Array.isArray(data) ? data : [];

        setCustomers(
          users.filter((user) => String(user.role).toLowerCase() === "customer")
        );
      } catch (err) {
        setError(err?.response?.data?.message || "Unable to load customers.");
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  if (loading) return <Loader message="Loading customers..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">USER MANAGEMENT</span>
          <h1>Customers</h1>
          <p>View the customers registered on Craftora.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer._id || customer.id}>
                <td>{customer.name || customer.fullName || "—"}</td>
                <td>{customer.email || "—"}</td>
                <td>{customer.phone || "—"}</td>
                <td>{formatDate(customer.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {customers.length === 0 && (
          <p className="table-empty">No customers found.</p>
        )}
      </div>
    </div>
  );
}

export default Customers;
