import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { Cloud, LogOut, User, Heart } from "lucide-react";
import "../styles/Header.css";

function Header({ user }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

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

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-logo">
          <Cloud size={24} color="white" />
          <span>CloudWeather</span>
        </div>

        <nav className="header-nav">
          <a href="/dashboard" className="nav-link">
            Dashboard
          </a>
          <a href="/favorites" className="nav-link">
            Favorites
          </a>
        </nav>

        <div className="header-profile" ref={dropdownRef}>
          <button
            className="profile-button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-expanded={dropdownOpen}
          >
            {hasValidAvatar ? (
              <img
                src={user.photoURL}
                alt="Profile"
                className="profile-avatar"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div className="profile-avatar-fallback">
                {getInitials(user?.displayName)}
              </div>
            )}
            <span className="profile-name">
              {user?.displayName || user?.email?.split("@")[0]}
            </span>
          </button>

          {dropdownOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <div className="dropdown-avatar">
                  {hasValidAvatar ? (
                    <img
                      src={user.photoURL}
                      alt="Profile"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="avatar-fallback">
                      {getInitials(user?.displayName)}
                    </div>
                  )}
                </div>
                <div className="dropdown-user-info">
                  <p className="dropdown-name">{user?.displayName || "User"}</p>
                  <p className="dropdown-email">{user?.email}</p>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <a href="/profile" className="dropdown-item">
                <User size={16} />
                <span>View Profile</span>
              </a>

              <a href="/favorites" className="dropdown-item">
                <Heart size={16} />
                <span>Favorites</span>
              </a>

              <div className="dropdown-divider"></div>

              <button onClick={handleLogout} className="dropdown-item logout">
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
