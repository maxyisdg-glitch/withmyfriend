// Configuration Firebase
// IMPORTANT: Remplacez ces valeurs par votre propre configuration Firebase
// Allez sur https://console.firebase.google.com/ pour créer un projet

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFirestore } from 'firebase/firestore';

// Configuration Firebase - With My Friend
const firebaseConfig = {
  apiKey: "AIzaSyAnTm7b-FeFkbV_bcRla4PfP6dTW7_5Uz4",
  authDomain: "withmyfriend-9240c.firebaseapp.com",
  projectId: "withmyfriend-9240c",
  storageBucket: "withmyfriend-9240c.firebasestorage.app",
  messagingSenderId: "557106712608",
  appId: "1:557106712608:web:1fb3d2167e34b3cee52c45",
  measurementId: "G-KHE88BZ4PT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const storage = getStorage(app);
export const db = getFirestore(app);

// Configure Google Provider
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
