
import { useEffect, useState } from "react";
import { getAllUsers } from "../../services/userService";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";

function Artisans() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadArtisans = async () => {
      try {
        const response = await getAllUsers();
        const data = response?.data?.users || response?.data || response;
        const users = Array.isArray(data) ? data : [];

        setArtisans(
          users.filter((user) => String(user.role).toLowerCase() === "artisan")
        );
      } catch (err) {
        setError(err?.response?.data?.message || "Unable to load artisans.");
      } finally {
        setLoading(false);
      }
    };

    loadArtisans();
  }, []);

  if (loading) return <Loader message="Loading artisans..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">MAKER COMMUNITY</span>
          <h1>Artisans</h1>
          <p>View artisan accounts registered on Craftora.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Artisan</th>
              <th>Email</th>
              <th>Shop Name</th>
              <th>Location</th>
              <th>Approval</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {artisans.map((artisan) => (
              <tr key={artisan._id || artisan.id}>
                <td>{artisan.name || artisan.fullName || "—"}</td>
                <td>{artisan.email || "—"}</td>
                <td>{artisan.shopName || "—"}</td>
                <td>{artisan.location || "—"}</td>
                <td>
                  <span className={`approval-status ${artisan.isApproved ? "approved" : "pending"}`}>
                    {artisan.isApproved ? "Approved" : "Pending"}
                  </span>
                </td>
                <td>{formatDate(artisan.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {artisans.length === 0 && (
          <p className="table-empty">No artisans found.</p>
        )}
      </div>
    </div>
  );
}

export default Artisans;
