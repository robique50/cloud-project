import { Cloud } from "lucide-react";
import "../styles/WelcomeModal.css";

function WelcomeModal({ user, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal-content welcome-modal">
        <div className="modal-header">
          <Cloud size={48} color="#4285F4" />
          <h1>Welcome, {user.displayName || "Friend"}!</h1>
        </div>
        <p className="modal-text">
          Your CloudWeather account has been created successfully.
        </p>
        <button className="btn btn-primary" onClick={onClose}>
          Get Started
        </button>
      </div>
    </div>
  );
}

export default WelcomeModal;
