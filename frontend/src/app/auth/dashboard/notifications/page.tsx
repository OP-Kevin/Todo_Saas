export default function NotificationsPage() {
  const notifications = [
    {
      id: 1,
      title: "New user registered",
      time: "2 min ago",
    },
    {
      id: 2,
      title: "Payment received - $49",
      time: "1 hour ago",
    },
    {
      id: 3,
      title: "Todo completed",
      time: "3 hours ago",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Notifications
        </h1>

        <p className="text-muted">
          View all recent activities
        </p>
      </div>

      <div className="dashboard-panel">
        {notifications.map((item) => (
          <div
            key={item.id}
            className="border-b border-border p-5 last:border-0"
          >
            <h3 className="font-medium text-card-foreground">
              {item.title}
            </h3>

            <p className="mt-1 text-sm text-muted">
              {item.time}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}