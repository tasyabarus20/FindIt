// firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Konfigurasi Firebase dari Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCZnK5g86xKYuTgnLFEaYuh22MZgIJy5xM",
  authDomain: "findit-b970b.firebaseapp.com",
  projectId: "findit-b970b",
  storageBucket: "findit-b970b.firebasestorage.app",
  messagingSenderId: "783550119157",
  appId: "1:783550119157:web:076114a55404655ed0d9bc",
  measurementId: "G-CE6VSF4WC3"
};
// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Export supaya bisa dipakai di AuthContext
export const auth = getAuth(app);
export default app;