import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { fetchNotifications, fetchNotificationById } from "@/shared/api";
import { Bell, ChevronRight } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, EmptyState, PageLoader } from "@/shared/components/ui";

import { BACKEND_URL } from "@/config";

const Notification = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notificationDetail, setNotificationDetail] = useState<any>(null);
  const [error, setError] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);
      setError(null);

      try {
        if (id) {
          const detail = await fetchNotificationById(token, id);
          setNotificationDetail(detail);

          await fetch(
            `${BACKEND_URL}/api/notifications/${id}/mark-read/`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          setNotifications((prev) =>
            prev.map((n) =>
              n.id === parseInt(id) ? { ...n, is_read: true } : n
            )
          );
        } else {
          const data = await fetchNotifications(token);
          setNotifications(data);
        }
      } catch (err) {
        console.error("Error loading notifications:", err);
        setError("Failed to load notifications.");
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [id, token]);

  if (loading) {
    return (
      <AppShell title="Notifications">
        <PageLoader label="Loading notifications…" />
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell title="Notifications">
        <Card>
          <EmptyState icon={Bell} title="Couldn't load notifications" description={error} />
        </Card>
      </AppShell>
    );
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const openNotification = async (notif: any) => {
    try {
      await fetch(`${BACKEND_URL}/api/notifications/${notif.id}/mark-read/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );

      navigate(notif.url || `/notifications/${notif.id}`);
    } catch (error) {
      console.error("Failed to mark as read and navigate", error);
    }
  };

  return (
    <AppShell title="Notifications">
      {id ? (
        <>
          <PageHeader
            breadcrumbs={[{ label: "Notifications", to: "/notifications" }, { label: "Detail" }]}
            title="Notification"
          />
          <Card>
            <p className="text-base leading-relaxed text-ink-800">
              {notificationDetail?.message?.includes("'") ? (
                <>
                  {notificationDetail.message.split("'")[0]}
                  <Link to={notificationDetail.url || "#"} className="link">
                    {notificationDetail.message.split("'")[1]}
                  </Link>
                  {notificationDetail.message.split("'")[2]}
                </>
              ) : (
                notificationDetail?.message
              )}
            </p>
            <p className="mt-2 text-sm text-ink-500">
              {new Date(notificationDetail?.timestamp).toLocaleString()}
            </p>
            <Link to="/notifications" className="btn-secondary mt-6">
              Back to all notifications
            </Link>
          </Card>
        </>
      ) : (
        <>
          <PageHeader
            eyebrow="Inbox"
            title="Notifications"
            description={
              unreadCount > 0
                ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`
                : "You're all caught up."
            }
          />
          <Card bodyClassName="p-0">
            {notifications.length === 0 ? (
              <EmptyState
                icon={Bell}
                title="No notifications yet"
                description="Updates about leave, events and your team will show up here."
              />
            ) : (
              <ul className="divide-y divide-ink-100">
                {notifications.map((notif) => (
                  <li key={notif.id}>
                    <button
                      onClick={() => openNotification(notif)}
                      className={`group flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-brand-50/40 ${
                        notif.is_read ? "" : "bg-brand-50/30"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          notif.is_read ? "bg-ink-200" : "bg-aqua-500"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm ${
                            notif.is_read ? "font-medium text-ink-700" : "font-semibold text-ink-900"
                          }`}
                        >
                          {notif.message}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-500">
                          {new Date(notif.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {!notif.is_read && <span className="badge-aqua">New</span>}
                      <ChevronRight className="h-4 w-4 shrink-0 text-ink-300 transition group-hover:text-brand-600" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </AppShell>
  );
};

export default Notification;
