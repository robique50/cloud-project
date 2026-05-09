import { useNotificationStore } from "../store/notificationStore";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";
import "../styles/NotificationCenter.css";

function NotificationCenter() {
  const { notifications, removeNotification } = useNotificationStore();

  const getIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircle size={20} />;
      case "error":
        return <AlertCircle size={20} />;
      case "info":
      default:
        return <Info size={20} />;
    }
  };

  return (
    <div className="notification-center">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`notification notification-${notification.type}`}
        >
          <div className="notification-content">
            <div className="notification-icon">
              {getIcon(notification.type)}
            </div>
            <p className="notification-message">{notification.message}</p>
          </div>

          <button
            onClick={() => removeNotification(notification.id)}
            className="notification-close"
            aria-label="Close notification"
          >
            <X size={18} />
          </button>

          {notification.duration > 0 && (
            <div
              className="notification-progress"
              style={{
                animation: `progressBar ${notification.duration}ms linear forwards`,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default NotificationCenter;
