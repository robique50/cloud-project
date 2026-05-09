import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useNotificationStore } from "../store/notificationStore";
import { Mail, Calendar, Shield, LogOut } from "lucide-react";
import "../styles/Profile.css";

function Profile({ user }) {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const { addNotification } = useNotificationStore();
  const [loading, setLoading] = useState(false);

  const getInitials = (name) => {
    return (
      name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U"
    );
  };

  const hasValidAvatar = user?.photoURL && user.photoURL.includes("http");

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      addNotification("Logged out successfully", "success", 3000);
      navigate("/auth");
    } catch (error) {
      addNotification("Error logging out", "error", 4000);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (user) => {
    if (!user?.metadata?.creationTime) {
      return "N/A";
    }
    return new Date(user.metadata.creationTime).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (!user) {
    return (
      <div className="profile-wrapper">
        <div className="profile-container">
          <div className="empty-state">
            <p>Please log in to view your profile</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-wrapper">
      <div className="profile-container">
        <div className="profile-header">
          <div className="avatar-wrapper">
            {hasValidAvatar ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "User"}
                className="profile-avatar"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div className="avatar-fallback">
                {getInitials(user.displayName)}
              </div>
            )}
          </div>

          <h1>{user.displayName || "User"}</h1>
          <p className="profile-email">Account Information</p>
        </div>

        <div className="profile-content">
          <div className="profile-section">
            <h2 className="section-title">Account Details</h2>

            <div className="info-group">
              <div className="info-item">
                <div className="info-icon">
                  <Mail size={20} />
                </div>
                <div className="info-text">
                  <span className="info-label">EMAIL ADDRESS</span>
                  <span className="info-value">{user.email}</span>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <Calendar size={20} />
                </div>
                <div className="info-text">
                  <span className="info-label">MEMBER SINCE</span>
                  <span className="info-value">{formatDate(user)}</span>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <Shield size={20} />
                </div>
                <div className="info-text">
                  <span className="info-label">ACCOUNT STATUS</span>
                  <span className="info-value">
                    {user.emailVerified
                      ? "✓ Verified & Active"
                      : "Pending Verification"}
                  </span>
                </div>
              </div>
            </div>

            {user.emailVerified && (
              <p className="security-notice">
                ✓ Your profile information is securely protected with end-to-end
                encryption.
              </p>
            )}
          </div>

          <div className="profile-section">
            <div className="action-buttons">
              <button
                className="btn-profile btn-logout"
                onClick={handleLogout}
                disabled={loading}
              >
                <LogOut size={18} />
                {loading ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
