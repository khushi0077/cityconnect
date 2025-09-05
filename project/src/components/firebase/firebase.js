// Firebase core setup
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { initializeFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBGS5bCBo8PVkqHKJjbg7ZvSDhDyVltIlk",
  authDomain: "cityconnect-471e9.firebaseapp.com",
  databaseURL:
    "https://cityconnect-471e9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "cityconnect-471e9",
  storageBucket: "cityconnect-471e9.appspot.com",
  messagingSenderId: "470221584396",
  appId: "1:470221584396:web:e8ca9c60603d0a664e5629",
  measurementId: "G-KFFV10KV82",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Use long polling so Firestore works behind strict proxies/ISPs
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false,
});
// Initialize Realtime Database
const rtdb = getDatabase(app);
let analytics = null;
try {
  // Only initialize analytics in environments where it's supported (browser)
  if (typeof window !== 'undefined') {
    analytics = getAnalytics(app);
  }
} catch (e) {
  // Ignore analytics initialization errors
}

export { auth, analytics, app, db, rtdb };