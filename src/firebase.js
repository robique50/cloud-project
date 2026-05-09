import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyARljMKsrHilHBcU1ZSIyXAk5tgZ5kDqsQ",
  authDomain: "cloud-project-37e8c.firebaseapp.com",
  projectId: "cloud-project-37e8c",
  storageBucket: "cloud-project-37e8c.firebasestorage.app",
  messagingSenderId: "10535852925",
  appId: "1:10535852925:web:4077d4a07e51daa95b8a14",
  measurementId: "G-DT7766X3H8",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
