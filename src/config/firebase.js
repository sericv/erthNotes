import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDKWlgsLaGJ_hCuRm--cd-ZsDINdyr-P0",
  authDomain: "shasha-37224.firebaseapp.com",
  databaseURL: "https://shasha-37224-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "shasha-37224",
  storageBucket: "shasha-37224.firebasestorage.app",
  messagingSenderId: "428718764667",
  appId: "1:428718764667:web:af9a53711bc9e30845e8de"
};

// Initialize Firebase modular app
export const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const database = getDatabase(app);

// Use a shared default user identifier so all devices and sessions sync together
export function getOrCreateUserId() {
  const STORAGE_USER_KEY = 'athar_firebase_user_id';
  try {
    let uid = localStorage.getItem(STORAGE_USER_KEY);
    // If not set or if using old random user id, set to main_user
    if (!uid || uid.startsWith('user_')) {
      uid = 'main_user';
      localStorage.setItem(STORAGE_USER_KEY, uid);
    }
    return uid;
  } catch {
    return 'main_user';
  }
}
