
import { useEffect, useState } from "react";
import { Bell, CheckCheck, UserPlus, ShoppingBag } from "lucide-react";
import { formatDate } from "../../utils/formatDate";
import Loader from "../../components/common/Loader";
import { getNotifications, markNotificationRead } from "../../services/userService";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await getNotifications();
        const data =
          response?.data?.notifications || response?.data || response;

        setNotifications(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err?.response?.data?.message || "Unable to load notifications."
        );
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const handleRead = async (notification) => {
    const id = notification._id || notification.id;

    try {
      setUpdatingId(id);
      await markNotificationRead(id);

      setNotifications((current) =>
        current.map((item) =>
          (item._id || item.id) === id
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (err) {
      setError(
        err?.response?.data?.message || "Unable to update notification."
      );
    } finally {
      setUpdatingId("");
    }
  };

  if (loading) return <Loader message="Loading notifications..." />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">CRAFTORA UPDATES</span>
          <h1>Notifications</h1>
          <p>Stay updated about activity across your marketplace.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell size={42} />
          <h2>No notifications</h2>
          <p>New marketplace updates will appear here.</p>
        </div>
      ) : (
        <div className="notification-list">
          {notifications.map((notification) => {
            const id = notification._id || notification.id;
            const isRead = notification.isRead;
            const type = String(notification.type || "").toLowerCase();

            const Icon = type.includes("artisan")
              ? UserPlus
              : type.includes("order")
                ? ShoppingBag
                : Bell;

            return (
              <article
                className={`notification-card ${isRead ? "read" : "unread"}`}
                key={id}
              >
                <div className="notification-icon">
                  <Icon size={21} />
                </div>

                <div className="notification-content">
                  <h3>{notification.title || "Craftora Update"}</h3>
                  <p>
                    {notification.message ||
                      notification.description ||
                      "You have a new notification."}
                  </p>
                  <span>{formatDate(notification.createdAt)}</span>
                </div>

                {!isRead && (
                  <button
                    className="notification-read-button"
                    onClick={() => handleRead(notification)}
                    disabled={updatingId === id}
                    title="Mark as read"
                  >
                    <CheckCheck size={18} />
                    {updatingId === id ? "Updating..." : "Mark read"}
                  </button>
                )}

                {isRead && (
                  <span className="notification-read-label">Read</span>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Notifications;
