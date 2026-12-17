
import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import {
  getAllUsers,
  updateUserStatus,
} from "../../services/userService";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";

function ArtisanApprovals() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const loadArtisans = async () => {
    try {
      setLoading(true);
      const response = await getAllUsers();
      const data = response?.data?.users || response?.data || response;
      const users = Array.isArray(data) ? data : [];

      setArtisans(
        users.filter(
          (user) =>
            String(user.role).toLowerCase() === "artisan" &&
            !user.isApproved
        )
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArtisans();
  }, []);

  const handleDecision = async (id, isApproved) => {
    try {
      setUpdatingId(id);
      await updateUserStatus(id, { isApproved });

      setArtisans((current) =>
        current.filter((artisan) => (artisan._id || artisan.id) !== id)
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update application.");
    } finally {
      setUpdatingId("");
    }
  };

  if (loading) return <Loader message="Loading artisan applications..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">ADMIN REVIEW</span>
          <h1>Artisan Approvals</h1>
          <p>Review and approve artisans who want to sell on Craftora.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      {artisans.length === 0 ? (
        <div className="empty-state">
          <h2>All caught up!</h2>
          <p>There are no pending artisan applications.</p>
        </div>
      ) : (
        <div className="approval-list">
          {artisans.map((artisan) => {
            const id = artisan._id || artisan.id;

            return (
              <article className="approval-card" key={id}>
                <div className="approval-card-content">
                  <span className="eyebrow">ARTISAN APPLICATION</span>
                  <h2>{artisan.name || artisan.fullName || "Artisan"}</h2>
                  <p><strong>Email:</strong> {artisan.email}</p>
                  <p><strong>Shop:</strong> {artisan.shopName || "Not provided"}</p>
                  <p><strong>Location:</strong> {artisan.location || "Not provided"}</p>
                  <p><strong>Registered:</strong> {formatDate(artisan.createdAt)}</p>
                </div>

                <div className="approval-actions">
                  <button
                    className="approve-button"
                    onClick={() => handleDecision(id, true)}
                    disabled={updatingId === id}
                  >
                    <Check size={16} /> Approve
                  </button>

                  <button
                    className="reject-button"
                    onClick={() => handleDecision(id, false)}
                    disabled={updatingId === id}
                  >
                    <X size={16} /> Reject
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ArtisanApprovals;
