import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useNotificationStore } from "../store/notificationStore";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { Cloud, Mail, Lock, User, AlertCircle } from "lucide-react";
import "../styles/Auth.css";

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { loginWithEmail, registerWithEmail } = useAuthStore();
  const { addNotification } = useNotificationStore();

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!email.trim()) {
        throw new Error("Email is required");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email");
      }
      if (!password || password.length < 6) {
        throw new Error("Password must be at least 6 characters");
      }

      if (isLogin) {
        await loginWithEmail(email, password);
        addNotification("Welcome back! 👋", "success", 3000);
      } else {
        if (!username.trim()) {
          throw new Error("Username is required");
        }
        if (username.length < 3) {
          throw new Error("Username must be at least 3 characters");
        }
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        await registerWithEmail(email, username, password);
        addNotification("Account created successfully! 🎉", "success", 3000);
        sessionStorage.setItem("isNewUser", "true");
      }
      navigate("/dashboard");
    } catch (err) {
      const errorMsg = err.message || "Authentication failed";
      setError(errorMsg);
      addNotification(errorMsg, "error", 4000);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      const originalError = console.error;
      console.error = (...args) => {
        if (
          typeof args[0] === "string" &&
          args[0].includes("Cross-Origin-Opener-Policy")
        ) {
          return;
        }
        originalError.apply(console, args);
      };

      await signInWithPopup(auth, googleProvider);

      console.error = originalError;

      addNotification("Signed in with Google! 🎉", "success", 3000);
      sessionStorage.setItem("isNewUser", "true");
      navigate("/dashboard");
    } catch (err) {
      console.error = originalError;

      if (err.code !== "auth/popup-closed-by-user") {
        const errorMsg = err.message || "Google sign-in failed";
        setError(errorMsg);
        addNotification(errorMsg, "error", 4000);
      } else {
        addNotification("Google sign-in cancelled.", "info", 3000);}
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <Cloud size={48} color="#667eea" />
          <h1>CloudWeather</h1>
          <p>Your personal weather companion</p>
        </div>

        <form onSubmit={handleEmailAuth} className="auth-form">
          {error && (
            <div className="error-message">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="username">
                <User size={18} />
                <span>Username</span>
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose your username"
                required
                disabled={loading}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">
              <Mail size={18} />
              <span>Email Address</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <Lock size={18} />
              <span>Password</span>
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
              disabled={loading}
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">
                <Lock size={18} />
                <span>Confirm Password</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                required
                disabled={loading}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading
              ? "Processing..."
              : isLogin
                ? "Sign In with Email"
                : "Create Account"}
          </button>
        </form>

        <div className="divider">or continue with</div>

        <button
          onClick={handleGoogleSignIn}
          className="btn btn-google btn-block"
          disabled={loading}
          type="button"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Sign in with Google
        </button>

        <p className="auth-toggle">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setEmail("");
              setUsername("");
              setPassword("");
              setConfirmPassword("");
            }}
            className="link-btn"
          >
            {isLogin ? "Create Account" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthPage;
