// ⚠️ EXEMPLE DE CONFIGURATION FIREBASE
// Ce fichier montre la structure à suivre
// Copiez ce fichier vers firebase.config.ts et remplacez par vos vraies valeurs

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFirestore } from 'firebase/firestore';

// Configuration Firebase - REMPLACEZ PAR VOS VALEURS
const firebaseConfig = {
  apiKey: "AIzaSy...", // Votre clé API
  authDomain: "votre-projet.firebaseapp.com",
  projectId: "votre-projet-id",
  storageBucket: "votre-projet.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const storage = getStorage(app);
export const db = getFirestore(app);

googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
