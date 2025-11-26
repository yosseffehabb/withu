// Import Firebase services
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyCnfXLXugc-9Idf7lmky1Rl3pykmKvsWyQ",
  authDomain: "withyou-3b6bf.firebaseapp.com",
  projectId: "withyou-3b6bf",
  storageBucket: "withyou-3b6bf.appspot.com",
  messagingSenderId: "443446009491",
  appId: "1:443446009491:web:4ceb4188916d282b577766",
  measurementId: "G-E4BS8ECDB2",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Optional: Initialize Analytics only in a browser environment
if (typeof window !== "undefined") {
  import("firebase/analytics")
    .then(({ getAnalytics }) => {
      const analytics = getAnalytics(app);
      console.log("Firebase Analytics initialized.");
    })
    .catch((error) => console.error("Analytics initialization failed:", error));
}

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
