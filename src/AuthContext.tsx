import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, googleProvider, storage, db } from './firebase.config';

interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt?: string;
  lastLogin?: string;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateUserPhoto: (file: File) => Promise<string>;
  updateUserProfile: (displayName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Sauvegarder/Récupérer le profil utilisateur dans Firestore
  const saveUserProfile = async (user: User) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        lastLogin: new Date().toISOString()
      };

      if (!userDoc.exists()) {
        // Nouvel utilisateur
        profile.createdAt = new Date().toISOString();
      }

      await setDoc(userRef, profile, { merge: true });
      setUserProfile(profile);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du profil:', error);
    }
  };

  // Connexion avec Google
  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await saveUserProfile(result.user);
    } catch (error: any) {
      console.error('Erreur de connexion:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Connexion annulée');
      }
      throw new Error('Erreur lors de la connexion avec Google');
    }
  };

  // Déconnexion
  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUserProfile(null);
    } catch (error) {
      console.error('Erreur de déconnexion:', error);
      throw new Error('Erreur lors de la déconnexion');
    }
  };

  // Mise à jour de la photo de profil
  const updateUserPhoto = async (file: File): Promise<string> => {
    if (!currentUser) throw new Error('Utilisateur non connecté');

    try {
      // Créer une référence unique pour la photo
      const fileExtension = file.name.split('.').pop();
      const photoRef = ref(storage, `profile-photos/${currentUser.uid}/${Date.now()}.${fileExtension}`);

      // Upload la photo
      await uploadBytes(photoRef, file);

      // Récupérer l'URL de téléchargement
      const photoURL = await getDownloadURL(photoRef);

      // Mettre à jour le profil Firebase Auth
      await updateProfile(currentUser, { photoURL });

      // Mettre à jour Firestore
      const userRef = doc(db, 'users', currentUser.uid);
      await setDoc(userRef, { photoURL }, { merge: true });

      // Mettre à jour l'état local
      setUserProfile(prev => prev ? { ...prev, photoURL } : null);

      return photoURL;
    } catch (error) {
      console.error('Erreur lors du téléchargement de la photo:', error);
      throw new Error('Erreur lors du téléchargement de la photo');
    }
  };

  // Mise à jour du nom d'utilisateur
  const updateUserProfile = async (displayName: string) => {
    if (!currentUser) throw new Error('Utilisateur non connecté');

    try {
      await updateProfile(currentUser, { displayName });

      const userRef = doc(db, 'users', currentUser.uid);
      await setDoc(userRef, { displayName }, { merge: true });

      setUserProfile(prev => prev ? { ...prev, displayName } : null);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      throw new Error('Erreur lors de la mise à jour du profil');
    }
  };

  // Observer les changements d'authentification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        await saveUserProfile(user);
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    userProfile,
    loading,
    signInWithGoogle,
    signOut,
    updateUserPhoto,
    updateUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
