import { 
  collection, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db, auth, storage } from '../firebase.config';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// ==================== UTILISATEURS ====================

export const createUserProfile = async (userId: string, userData: any) => {
  try {
    await addDoc(collection(db, 'users'), {
      uid: userId,
      ...userData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    console.error('Erreur création profil:', error);
    return { success: false, error: error.message };
  }
};

export const getUserProfile = async (userId: string) => {
  try {
    const q = query(collection(db, 'users'), where('uid', '==', userId));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const userDoc = querySnapshot.docs[0];
      return { success: true, data: { id: userDoc.id, ...userDoc.data() } };
    }
    return { success: false, error: 'Utilisateur non trouvé' };
  } catch (error: any) {
    console.error('Erreur récupération profil:', error);
    return { success: false, error: error.message };
  }
};

export const updateUserProfile = async (userId: string, updates: any) => {
  try {
    const q = query(collection(db, 'users'), where('uid', '==', userId));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const userDocRef = doc(db, 'users', querySnapshot.docs[0].id);
      await updateDoc(userDocRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    }
    return { success: false, error: 'Utilisateur non trouvé' };
  } catch (error: any) {
    console.error('Erreur mise à jour profil:', error);
    return { success: false, error: error.message };
  }
};

export const uploadAvatar = async (userId: string, file: File) => {
  try {
    const storageRef = ref(storage, `avatars/${userId}/${Date.now()}-${file.name}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    
    await updateUserProfile(userId, { avatar: downloadURL });
    
    return { success: true, url: downloadURL };
  } catch (error: any) {
    console.error('Erreur upload avatar:', error);
    return { success: false, error: error.message };
  }
};

// ==================== ÉVÉNEMENTS ====================

export const createEvent = async (eventData: any) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const eventDoc = await addDoc(collection(db, 'events'), {
      ...eventData,
      creator: user.uid,
      participants: [user.uid],
      likes: [],
      comments: [],
      status: 'upcoming',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    return { success: true, id: eventDoc.id };
  } catch (error: any) {
    console.error('Erreur création événement:', error);
    return { success: false, error: error.message };
  }
};

export const getEvents = async (filters: any = {}) => {
  try {
    let q = query(collection(db, 'events'));

    if (filters.category) {
      q = query(q, where('category', '==', filters.category));
    }
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }

    q = query(q, orderBy('date', 'desc'), limit(50));

    const querySnapshot = await getDocs(q);
    const events = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: events };
  } catch (error: any) {
    console.error('Erreur récupération événements:', error);
    return { success: false, error: error.message };
  }
};

export const getEvent = async (eventId: string) => {
  try {
    const eventDoc = await getDoc(doc(db, 'events', eventId));
    
    if (eventDoc.exists()) {
      return { success: true, data: { id: eventDoc.id, ...eventDoc.data() } };
    }
    return { success: false, error: 'Événement non trouvé' };
  } catch (error: any) {
    console.error('Erreur récupération événement:', error);
    return { success: false, error: error.message };
  }
};

export const joinEvent = async (eventId: string) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      participants: arrayUnion(user.uid),
      updatedAt: serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur rejoindre événement:', error);
    return { success: false, error: error.message };
  }
};

export const leaveEvent = async (eventId: string) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      participants: arrayRemove(user.uid),
      updatedAt: serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur quitter événement:', error);
    return { success: false, error: error.message };
  }
};

// ==================== GROUPES ====================

export const createGroup = async (groupData: any) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const groupDoc = await addDoc(collection(db, 'groups'), {
      ...groupData,
      creator: user.uid,
      members: [user.uid],
      moderators: [user.uid],
      posts: [],
      isPrivate: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    return { success: true, id: groupDoc.id };
  } catch (error: any) {
    console.error('Erreur création groupe:', error);
    return { success: false, error: error.message };
  }
};

export const getGroups = async () => {
  try {
    const q = query(collection(db, 'groups'), orderBy('createdAt', 'desc'), limit(50));
    const querySnapshot = await getDocs(q);
    const groups = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: groups };
  } catch (error: any) {
    console.error('Erreur récupération groupes:', error);
    return { success: false, error: error.message };
  }
};

export const joinGroup = async (groupId: string) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const groupRef = doc(db, 'groups', groupId);
    await updateDoc(groupRef, {
      members: arrayUnion(user.uid),
      updatedAt: serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur rejoindre groupe:', error);
    return { success: false, error: error.message };
  }
};

// ==================== POSTS ====================

export const createPost = async (postData: any) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const postDoc = await addDoc(collection(db, 'posts'), {
      ...postData,
      author: user.uid,
      likes: [],
      comments: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    return { success: true, id: postDoc.id };
  } catch (error: any) {
    console.error('Erreur création post:', error);
    return { success: false, error: error.message };
  }
};

export const getPosts = async () => {
  try {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    const querySnapshot = await getDocs(q);
    const posts = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: posts };
  } catch (error: any) {
    console.error('Erreur récupération posts:', error);
    return { success: false, error: error.message };
  }
};

export const likePost = async (postId: string) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const postRef = doc(db, 'posts', postId);
    const postDoc = await getDoc(postRef);

    if (postDoc.exists()) {
      const post = postDoc.data();
      const likes = post.likes || [];

      if (likes.includes(user.uid)) {
        // Unlike
        await updateDoc(postRef, {
          likes: arrayRemove(user.uid),
          updatedAt: serverTimestamp()
        });
      } else {
        // Like
        await updateDoc(postRef, {
          likes: arrayUnion(user.uid),
          updatedAt: serverTimestamp()
        });
      }
      return { success: true };
    }
    return { success: false, error: 'Post non trouvé' };
  } catch (error: any) {
    console.error('Erreur like post:', error);
    return { success: false, error: error.message };
  }
};

export const addComment = async (postId: string, commentText: string) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      comments: arrayUnion({
        user: user.uid,
        text: commentText,
        createdAt: new Date().toISOString()
      }),
      updatedAt: serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur ajout commentaire:', error);
    return { success: false, error: error.message };
  }
};

// ==================== MESSAGES ====================

export const sendMessage = async (recipientId: string, message: string) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    await addDoc(collection(db, 'messages'), {
      from: user.uid,
      to: recipientId,
      message,
      read: false,
      createdAt: serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erreur envoi message:', error);
    return { success: false, error: error.message };
  }
};

export const getMessages = async (userId: string) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Non authentifié' };
    }

    const q = query(
      collection(db, 'messages'),
      where('from', 'in', [user.uid, userId]),
      where('to', 'in', [user.uid, userId]),
      orderBy('createdAt', 'asc')
    );

    const querySnapshot = await getDocs(q);
    const messages = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return { success: true, data: messages };
  } catch (error: any) {
    console.error('Erreur récupération messages:', error);
    return { success: false, error: error.message };
  }
};
