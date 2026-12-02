import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "AIzaSyDKWlgsLaGJH_sCuRm--cd-ZsDINdyr-P0",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "shasha-37224.firebaseapp.com",
  databaseURL: import.meta.env?.VITE_FIREBASE_DATABASE_URL || "https://shasha-37224-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "shasha-37224",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "shasha-37224.firebasestorage.app",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "428718764667",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "1:428718764667:web:af9a53711bc9e30845e8de"
};

// Initialize Firebase modular app
export const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const database = getDatabase(app);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Helper for fallback / migration purposes
export function getOrCreateUserId() {
  const STORAGE_USER_KEY = 'athar_firebase_user_id';
  try {
    let uid = localStorage.getItem(STORAGE_USER_KEY);
    if (!uid) {
      uid = 'main_user';
      localStorage.setItem(STORAGE_USER_KEY, uid);
    }
    return uid;
  } catch {
    return 'main_user';
  }
}
