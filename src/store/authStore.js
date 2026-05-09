import { create } from "zustand";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

export const useAuthStore = create((set) => ({
  user: null,
  loading: false,
  error: null,

  registerWithEmail: async (email, username, password) => {
    set({ loading: true, error: null });
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      const seeds = [
        "Felix",
        "Aneka",
        "Avery",
        "Ava",
        "Bella",
        "Chloe",
        "Zoey",
        "Sofia",
        "Emma",
        "Olivia",
      ];
      const randomSeed = seeds[Math.floor(Math.random() * seeds.length)];
      const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username || randomSeed}&backgroundColor=667eea`;

      await updateProfile(userCredential.user, {
        displayName: username,
        photoURL: avatarUrl,
      });

      await addDoc(collection(db, "users"), {
        uid: userCredential.user.uid,
        email,
        username,
        photoURL: avatarUrl,
        createdAt: new Date(),
      });


      set({ user: userCredential.user, loading: false });
      return userCredential.user;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  loginWithEmail: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      set({ user: userCredential.user, loading: false });
      return userCredential.user;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await signOut(auth);
      set({ user: null, loading: false, error: null });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  setUser: (user) => {
    set({ user });
  },

  clearError: () => set({ error: null }),
}));
