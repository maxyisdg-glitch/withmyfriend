// ==================== SERVER.JS ====================
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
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
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/convivi';

// Connexion MongoDB avec gestion d'erreurs
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connecté');
  })
  .catch(err => {
    console.error('❌ Erreur MongoDB:', err.message);
    console.error('Vérifiez votre connexion internet et les identifiants dans .env');
  });

// Gestion des erreurs globales
process.on('unhandledRejection', (err) => {
  console.error('❌ Erreur non gérée:', err);
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Erreur de connexion MongoDB:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB déconnecté');
});

// ==================== MODELS ====================

// User Model
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
  bio: { type: String, default: '' },
  avatar: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  interests: [String],
  location: String,
  joinedDate: { type: Date, default: Date.now },
  points: { type: Number, default: 0 },
  badges: [{ icon: String, name: String, description: String, earnedAt: Date }],
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  groups: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group' }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Event Model
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '' },
  category: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String, required: true },
  isOnline: { type: Boolean, default: false },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  maxParticipants: Number,
  status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
  tags: [String],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);

// Group Model
const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  category: String,
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isPrivate: { type: Boolean, default: false },
  posts: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: String,
    image: String,
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      text: String,
      createdAt: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const Group = mongoose.model('Group', groupSchema);

// Post Model
const postSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  image: String,
  video: String,
  type: { type: String, enum: ['text', 'image', 'video', 'event'], default: 'text' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }],
  shares: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' }
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

// Game Model
const gameSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  icon: String,
  minPlayers: Number,
  maxPlayers: Number,
  activePlayers: { type: Number, default: 0 },
  activeGames: { type: Number, default: 0 },
  leaderboard: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    score: Number,
    wins: Number,
    updatedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const Game = mongoose.model('Game', gameSchema);

// Blog Post Model
const blogPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  excerpt: String,
  image: String,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: String,
  tags: [String],
  readTime: Number,
  views: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  published: { type: Boolean, default: false }
}, { timestamps: true });

const BlogPost = mongoose.model('BlogPost', blogPostSchema);

// ==================== MIDDLEWARE ====================

// Upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Type de fichier non supporté'));
    }
  }
});

// Auth middleware
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) throw new Error();
    
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) throw new Error();
    
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentification requise' });
  }
};

// ==================== ROUTES ====================

// AUTH ROUTES
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;
    
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Utilisateur déjà existant' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      email,
      password: hashedPassword,
      fullName
    });
    
    await user.save();
    
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        points: user.points
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// USER ROUTES
app.get('/api/users/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select('-password')
      .populate('friends', 'username fullName avatar')
      .populate('groups', 'name icon members');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/me', authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    delete updates.password; // Ne pas permettre la mise à jour du mot de passe ici
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      updates,
      { new: true }
    ).select('-password');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('friends', 'username fullName avatar');
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// EVENT ROUTES
app.get('/api/events', authMiddleware, async (req, res) => {
  try {
    const { category, search, upcoming } = req.query;
    let query = {};
    
    if (category) query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };
    if (upcoming) query.date = { $gte: new Date() };
    
    const events = await Event.find(query)
      .populate('creator', 'username fullName avatar')
      .populate('participants', 'username fullName avatar')
      .sort({ date: 1 });
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/events', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      creator: req.userId,
      image: req.file ? `/uploads/${req.file.filename}` : ''
    };
    
    const event = new Event(eventData);
    await event.save();
    
    await event.populate('creator', 'username fullName avatar');
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/events/:id', authMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('creator', 'username fullName avatar')
      .populate('participants', 'username fullName avatar')
      .populate('comments.user', 'username fullName avatar');
    
    if (!event) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }
    
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/events/:id/participate', authMiddleware, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }
    
    if (event.participants.includes(req.userId)) {
      return res.status(400).json({ error: 'Déjà participant' });
    }
    
    event.participants.push(req.userId);
    await event.save();
    
    await event.populate('participants', 'username fullName avatar');
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST ROUTES
app.get('/api/posts', authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'username fullName avatar')
      .populate('comments.user', 'username fullName avatar')
      .populate('event', 'title date location')
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts', authMiddleware, upload.single('media'), async (req, res) => {
  try {
    const postData = {
      user: req.userId,
      content: req.body.content,
      type: req.body.type || 'text'
    };
    
    if (req.file) {
      if (req.file.mimetype.startsWith('image')) {
        postData.image = `/uploads/${req.file.filename}`;
        postData.type = 'image';
      } else if (req.file.mimetype.startsWith('video')) {
        postData.video = `/uploads/${req.file.filename}`;
        postData.type = 'video';
      }
    }
    
    const post = new Post(postData);
    await post.save();
    
    await post.populate('user', 'username fullName avatar');
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post non trouvé' });
    }
    
    const likeIndex = post.likes.indexOf(req.userId);
    if (likeIndex > -1) {
      post.likes.splice(likeIndex, 1);
    } else {
      post.likes.push(req.userId);
    }
    
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts/:id/comment', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post non trouvé' });
    }
    
    post.comments.push({
      user: req.userId,
      text: req.body.text
    });
    
    await post.save();
    await post.populate('comments.user', 'username fullName avatar');
    
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GROUP ROUTES
app.get('/api/groups', authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find()
      .populate('creator', 'username fullName avatar')
      .populate('members', 'username fullName avatar')
      .sort({ createdAt: -1 });
    
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/groups', authMiddleware, async (req, res) => {
  try {
    const group = new Group({
      ...req.body,
      creator: req.userId,
      members: [req.userId],
      moderators: [req.userId]
    });
    
    await group.save();
    await group.populate('creator', 'username fullName avatar');
    
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/groups/:id/join', authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ error: 'Groupe non trouvé' });
    }
    
    if (group.members.includes(req.userId)) {
      return res.status(400).json({ error: 'Déjà membre' });
    }
    
    group.members.push(req.userId);
    await group.save();
    
    res.json(group);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GAME ROUTES
app.get('/api/games', authMiddleware, async (req, res) => {
  try {
    const games = await Game.find()
      .populate('leaderboard.user', 'username fullName avatar');
    
    res.json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/games/:id/score', authMiddleware, async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    const { score, won } = req.body;
    
    const leaderboardEntry = game.leaderboard.find(
      entry => entry.user.toString() === req.userId.toString()
    );
    
    if (leaderboardEntry) {
      leaderboardEntry.score += score;
      if (won) leaderboardEntry.wins += 1;
      leaderboardEntry.updatedAt = new Date();
    } else {
      game.leaderboard.push({
        user: req.userId,
        score,
        wins: won ? 1 : 0
      });
    }
    
    game.leaderboard.sort((a, b) => b.score - a.score);
    await game.save();
    
    // Update user points
    await User.findByIdAndUpdate(req.userId, {
      $inc: { points: score }
    });
    
    res.json(game);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// BLOG ROUTES
app.get('/api/blog', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { published: true };
    
    if (category) query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };
    
    const posts = await BlogPost.find(query)
      .populate('author', 'username fullName avatar')
      .sort({ createdAt: -1 });
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/blog/:id', async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id)
      .populate('author', 'username fullName avatar');
    
    if (!post) {
      return res.status(404).json({ error: 'Article non trouvé' });
    }
    
    post.views += 1;
    await post.save();
    
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SEARCH ROUTE
app.get('/api/search', authMiddleware, async (req, res) => {
  try {
    const { q } = req.query;
    
    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } }
      ]
    }).select('username fullName avatar').limit(10);
    
    const events = await Event.find({
      title: { $regex: q, $options: 'i' }
    }).populate('creator', 'username fullName').limit(10);
    
    const groups = await Group.find({
      name: { $regex: q, $options: 'i' }
    }).limit(10);
    
    res.json({ users, events, groups });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// STATS ROUTE
app.get('/api/stats', authMiddleware, async (req, res) => {
  try {
    const upcomingEvents = await Event.countDocuments({ 
      date: { $gte: new Date() } 
    });
    
    const totalGroups = await Group.countDocuments();
    const totalUsers = await User.countDocuments();
    
    const user = await User.findById(req.userId);
    
    res.json({
      upcomingEvents,
      totalGroups,
      totalUsers,
      userPoints: user.points,
      userBadges: user.badges.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});
