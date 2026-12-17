import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, CheckCheck, Trash2 } from "lucide-react";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "@/services/userService";
import { formatDate } from "@/utils/formatDate";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function NotificationsPanel({ heading = "Notifications" }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getNotifications({ limit: 30 })
      .then((res) => {
        if (!active) return;
        setNotifications(res?.notifications || []);
        setUnreadCount(res?.unreadCount || 0);
      })
      .catch(() => {
        if (active) toast.error("Unable to fetch notifications.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    toast.success("All notifications marked as read.");
  };

  const handleDelete = async (id) => {
    await deleteNotification(id);
    setNotifications((prev) => prev.filter((n) => n._id !== id));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
            Activity Inbox
          </span>
          <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
            {heading} {unreadCount > 0 ? `(${unreadCount} unread)` : ""}
          </h1>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-24 w-full" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-12 text-center">
          <Bell className="mx-auto h-10 w-10 text-[#1E3557]/40" />
          <h2 className="mt-4 font-cormorant text-2xl text-[#1E3557]">
            No notifications yet
          </h2>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <article
              key={n._id}
              className={`flex flex-wrap items-start justify-between gap-4 rounded-md border p-4 ${
                n.isRead
                  ? "border-[#1E3557]/12 bg-[#EFE5D3]/45"
                  : "border-[#B85A3A]/40 bg-[#EFE5D3]"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={n.isRead ? "secondary" : "default"}>
                    {n.type}
                  </Badge>
                  <strong className="text-sm text-[#1E3557]">{n.title}</strong>
                </div>
                <p className="text-sm text-[#1E3557]/80">{n.message}</p>
                <p className="text-xs text-[#1E3557]/55">
                  {formatDate(n.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!n.isRead && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleMarkRead(n._id)}
                  >
                    Mark Read
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(n._id)}
                  aria-label="Delete notification"
                >
                  <Trash2 className="h-4 w-4 text-[#964428]" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationsPanel;
