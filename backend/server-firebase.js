// ==================== SERVER.JS - FIREBASE VERSION ====================
require('dotenv').config();
const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Configuration
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_super_securise';

// Initialize Firebase Admin
const serviceAccount = {
  type: "service_account",
  project_id: "withmyfriend-9240c",
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
  private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  client_id: process.env.FIREBASE_CLIENT_ID,
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: process.env.FIREBASE_CERT_URL
};

try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: "withmyfriend-9240c.firebasestorage.app"
  });
  console.log('✅ Firebase Admin initialisé');
} catch (error) {
  console.error('❌ Erreur Firebase Admin:', error.message);
}

const db = admin.firestore();
const bucket = admin.storage().bucket();

// ==================== MIDDLEWARE ====================

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};

// Configuration Multer pour upload de fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// ==================== ROUTES AUTHENTIFICATION ====================

// Inscription
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const usersRef = db.collection('users');
    const emailQuery = await usersRef.where('email', '==', email).get();
    const usernameQuery = await usersRef.where('username', '==', username).get();

    if (!emailQuery.empty) {
      return res.status(400).json({ message: 'Email déjà utilisé' });
    }

    if (!usernameQuery.empty) {
      return res.status(400).json({ message: 'Nom d\'utilisateur déjà pris' });
    }

    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const userDoc = await usersRef.add({
      username,
      email,
      password: hashedPassword,
      fullName,
      bio: '',
      avatar: '',
      coverImage: '',
      interests: [],
      location: '',
      joinedDate: admin.firestore.FieldValue.serverTimestamp(),
      points: 0,
      badges: [],
      friends: [],
      groups: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Créer le token JWT
    const token = jwt.sign(
      { userId: userDoc.id, email, username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userData = {
      id: userDoc.id,
      username,
      email,
      fullName,
      bio: '',
      avatar: '',
      coverImage: '',
      interests: [],
      location: '',
      points: 0,
      badges: [],
      friends: [],
      groups: []
    };

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      token,
      user: userData
    });
  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Connexion
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Chercher l'utilisateur
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).get();

    if (snapshot.empty) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
    }

    const userDoc = snapshot.docs[0];
    const user = { id: userDoc.id, ...userDoc.data() };

    // Vérifier le mot de passe
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
    }

    // Créer le token JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Ne pas envoyer le mot de passe
    delete user.password;

    res.json({
      message: 'Connexion réussie',
      token,
      user
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Vérifier le token
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    const user = { id: userDoc.id, ...userDoc.data() };
    delete user.password;

    res.json({ user });
  } catch (error) {
    console.error('Erreur récupération utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// ==================== ROUTES UTILISATEURS ====================

// Récupérer le profil d'un utilisateur
app.get('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.params.id).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    const user = { id: userDoc.id, ...userDoc.data() };
    delete user.password;

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Mettre à jour le profil
app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.userId !== req.params.id) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    const { fullName, bio, interests, location } = req.body;
    
    await db.collection('users').doc(req.params.id).update({
      fullName,
      bio,
      interests,
      location,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const updatedDoc = await db.collection('users').doc(req.params.id).get();
    const user = { id: updatedDoc.id, ...updatedDoc.data() };
    delete user.password;

    res.json({ message: 'Profil mis à jour', user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Upload avatar
app.post('/api/users/:id/avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
  try {
    if (req.user.userId !== req.params.id) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    const avatarUrl = `/uploads/${req.file.filename}`;
    
    await db.collection('users').doc(req.params.id).update({
      avatar: avatarUrl,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({ message: 'Avatar mis à jour', avatarUrl });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// ==================== ROUTES ÉVÉNEMENTS ====================

// Créer un événement
app.post('/api/events', authenticateToken, async (req, res) => {
  try {
    const { title, description, category, date, location, isOnline, maxParticipants, tags } = req.body;

    const eventDoc = await db.collection('events').add({
      title,
      description,
      image: '',
      category,
      date: new Date(date),
      location,
      isOnline: isOnline || false,
      creator: req.user.userId,
      participants: [req.user.userId],
      maxParticipants: maxParticipants || null,
      status: 'upcoming',
      tags: tags || [],
      likes: [],
      comments: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const event = { id: eventDoc.id, ...req.body, creator: req.user.userId, participants: [req.user.userId] };

    res.status(201).json({ message: 'Événement créé', event });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Récupérer tous les événements
app.get('/api/events', async (req, res) => {
  try {
    const { category, status } = req.query;
    let query = db.collection('events');

    if (category) {
      query = query.where('category', '==', category);
    }
    if (status) {
      query = query.where('status', '==', status);
    }

    const snapshot = await query.orderBy('date', 'desc').get();
    const events = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Récupérer un événement
app.get('/api/events/:id', async (req, res) => {
  try {
    const eventDoc = await db.collection('events').doc(req.params.id).get();
    
    if (!eventDoc.exists) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    const event = { id: eventDoc.id, ...eventDoc.data() };
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Rejoindre un événement
app.post('/api/events/:id/join', authenticateToken, async (req, res) => {
  try {
    const eventRef = db.collection('events').doc(req.params.id);
    const eventDoc = await eventRef.get();

    if (!eventDoc.exists) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    const event = eventDoc.data();
    
    if (event.participants.includes(req.user.userId)) {
      return res.status(400).json({ message: 'Vous participez déjà à cet événement' });
    }

    await eventRef.update({
      participants: admin.firestore.FieldValue.arrayUnion(req.user.userId),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({ message: 'Vous participez maintenant à cet événement' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// ==================== ROUTES GROUPES ====================

// Créer un groupe
app.post('/api/groups', authenticateToken, async (req, res) => {
  try {
    const { name, description, category } = req.body;

    const groupDoc = await db.collection('groups').add({
      name,
      description,
      icon: '',
      coverImage: '',
      category,
      creator: req.user.userId,
      members: [req.user.userId],
      moderators: [req.user.userId],
      posts: [],
      isPrivate: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const group = { id: groupDoc.id, ...req.body, creator: req.user.userId, members: [req.user.userId] };

    res.status(201).json({ message: 'Groupe créé', group });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Récupérer tous les groupes
app.get('/api/groups', async (req, res) => {
  try {
    const snapshot = await db.collection('groups').orderBy('createdAt', 'desc').get();
    const groups = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    res.json({ groups });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// ==================== ROUTES POSTS ====================

// Créer un post
app.post('/api/posts', authenticateToken, async (req, res) => {
  try {
    const { content, images } = req.body;

    const postDoc = await db.collection('posts').add({
      content,
      images: images || [],
      author: req.user.userId,
      likes: [],
      comments: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const post = { id: postDoc.id, content, images, author: req.user.userId, likes: [], comments: [] };

    res.status(201).json({ message: 'Post créé', post });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Récupérer tous les posts
app.get('/api/posts', async (req, res) => {
  try {
    const snapshot = await db.collection('posts').orderBy('createdAt', 'desc').limit(50).get();
    const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Liker un post
app.post('/api/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const postRef = db.collection('posts').doc(req.params.id);
    const postDoc = await postRef.get();

    if (!postDoc.exists) {
      return res.status(404).json({ message: 'Post non trouvé' });
    }

    const post = postDoc.data();
    
    if (post.likes.includes(req.user.userId)) {
      // Unlike
      await postRef.update({
        likes: admin.firestore.FieldValue.arrayRemove(req.user.userId),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      res.json({ message: 'Like retiré' });
    } else {
      // Like
      await postRef.update({
        likes: admin.firestore.FieldValue.arrayUnion(req.user.userId),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      res.json({ message: 'Post liké' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// ==================== ROUTES DE TEST ====================

app.get('/', (req, res) => {
  res.json({ 
    message: 'API With My Friend - Firebase',
    version: '2.0',
    database: 'Firestore',
    endpoints: {
      auth: '/api/auth/*',
      users: '/api/users/*',
      events: '/api/events/*',
      groups: '/api/groups/*',
      posts: '/api/posts/*'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ==================== DÉMARRAGE SERVEUR ====================

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📊 Base de données: Firestore`);
  console.log(`🔗 API: http://localhost:${PORT}`);
});
