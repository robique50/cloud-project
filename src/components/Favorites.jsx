import React, { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useNotificationStore } from "../store/notificationStore";
import { Trash2, MessageCircle, AlertCircle, Heart } from "lucide-react";
import "../styles/Favorites.css";

function Favorites({ user }) {
  const [favorites, setFavorites] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editNote, setEditNote] = useState("");
  const [loading, setLoading] = useState(true);

  const { addNotification } = useNotificationStore();

  useEffect(() => {
    const favRef = collection(db, "favorites");
    const q = query(favRef, where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setFavorites(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const handleStartEdit = (id, currentNote) => {
    setEditingId(id);
    setEditNote(currentNote || "");
  };

  const handleUpdateNote = async (id) => {
    try {
      const docRef = doc(db, "favorites", id);
      await updateDoc(docRef, { note: editNote });
      setEditingId(null);
      setEditNote("");
      addNotification("Note updated!", "success", 3000);
    } catch (err) {
      addNotification("Could not update note.", "error", 4000);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditNote("");
  };

  const handleDelete = async (id, cityName) => {
    try {
      const docRef = doc(db, "favorites", id);
      await deleteDoc(docRef);
      addNotification(`Removed ${cityName} from favorites`, "success", 3000);
    } catch (err) {
      addNotification("Could not delete from favorites.", "error", 4000);
    }
  };

  if (loading) {
    return (
      <div className="favorites-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="favorites-wrapper">
      <div className="favorites-header">
        <div className="header-content">
          <h1>Your Favorites</h1>
          <p>Quick access to your saved locations</p>
        </div>
        {favorites.length > 0 && (
          <div className="header-stats">
            <span className="stat-badge">{favorites.length} saved</span>
          </div>
        )}
      </div>

      <div className="favorites-container">
        {favorites.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Heart size={64} strokeWidth={1} />
            </div>
            <h2>No favorites yet</h2>
            <p>Start saving your favorite locations from the Dashboard</p>
          </div>
        ) : (
          <div className="favorites-list">
            {favorites.map((fav, index) => (
              <div
                key={fav.id}
                className="favorite-item"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="item-header">
                  <div className="city-info">
                    <h3>{fav.cityName}</h3>
                    <span className="temperature">{fav.currentTemp}°C</span>
                  </div>
                  <button
                    onClick={() => handleDelete(fav.id, fav.cityName)}
                    className="btn-delete"
                    title="Remove from favorites"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {editingId === fav.id ? (
                  <div className="edit-section">
                    <div className="edit-input-wrapper">
                      <MessageCircle size={18} />
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Add a personal note..."
                        className="edit-input"
                        autoFocus
                      />
                    </div>
                    <div className="edit-actions">
                      <button
                        onClick={() => handleUpdateNote(fav.id)}
                        className="btn-action btn-save"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancel}
                        className="btn-action btn-cancel"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="note-section">
                    {fav.note ? (
                      <>
                        <p className="note-text">{fav.note}</p>
                        <button
                          onClick={() => handleStartEdit(fav.id, fav.note)}
                          className="btn-edit-note"
                        >
                          Edit note
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleStartEdit(fav.id, "")}
                        className="btn-add-note"
                      >
                        <MessageCircle size={16} />
                        Add a note
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorites;
