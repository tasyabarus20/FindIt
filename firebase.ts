// firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Konfigurasi Firebase dari Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyAbSwUYUbUNQnw9tZbuQqYpnqZLJD_5SCo",
  authDomain: "findit-5381e.firebaseapp.com",
  projectId: "findit-5381e",
  storageBucket: "findit-5381e.firebasestorage.app",
  messagingSenderId: "473732201515",
  appId: "1:473732201515:web:93f7b5d6fdebac3e9c3e6e",
  measurementId: "G-DY6Y4GJZYR"
};
// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Export supaya bisa dipakai di AuthContext
export const auth = getAuth(app);
export default app;