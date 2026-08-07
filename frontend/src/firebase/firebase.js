import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA_eO6TGVhbLyHgHWZdQlI8SASTyGzhOvw",
  authDomain: "ecolife-dd6ce.firebaseapp.com",
  projectId: "ecolife-dd6ce",
  storageBucket: "ecolife-dd6ce.firebasestorage.app",
  messagingSenderId: "980808233018",
  appId: "1:980808233018:web:76def6bf1b9be8084d8503",
  measurementId: "G-X3HMX9F3BX",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

export default app;
