import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { useAuthStore } from "./store/authStore";

import Header from "./components/Header";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import Favorites from "./components/Favorites";
import Profile from "./components/Profile";
import WelcomeModal from "./components/WelcomeModal";
import NotificationCenter from "./components/NotificationCenter";
import "./styles/App.css";

function App() {
  const { setUser, user, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const isNew = sessionStorage.getItem("isNewUser");
        if (isNew === "true") {
          setShowWelcome(true);
          sessionStorage.removeItem("isNewUser");
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Router>
      <NotificationCenter />
      {user && <Header user={user} />}
      {showWelcome && user && (
        <WelcomeModal user={user} onClose={() => setShowWelcome(false)} />
      )}

      <Routes>
        <Route
          path="/auth"
          element={user ? <Navigate to="/dashboard" /> : <AuthPage />}
        />
        <Route
          path="/dashboard"
          element={user ? <Dashboard user={user} /> : <Navigate to="/auth" />}
        />
        <Route
          path="/favorites"
          element={user ? <Favorites user={user} /> : <Navigate to="/auth" />}
        />
        <Route
          path="/profile"
          element={user ? <Profile user={user} /> : <Navigate to="/auth" />}
        />
        <Route
          path="/"
          element={
            user ? <Navigate to="/dashboard" /> : <Navigate to="/auth" />
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
