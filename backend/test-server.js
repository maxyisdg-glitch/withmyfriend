// Test rapide du backend
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(cors());
app.use(express.json());

// Route de test simple
app.get('/', (req, res) => {
  res.json({ 
    message: '✅ Backend YouConect fonctionne!',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/test', (req, res) => {
  res.json({ 
    status: 'success',
    message: 'Route de test OK',
    mongodb: mongoose.connection.readyState === 1 ? 'connecté' : 'déconnecté'
  });
});

// Connexion MongoDB
console.log('🔗 Connexion à MongoDB...');
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connecté');
    
    // Démarrer le serveur seulement après la connexion MongoDB
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur le port ${PORT}`);
      console.log(`📡 Test: http://localhost:${PORT}/api/test`);
      console.log('⚡ Prêt à recevoir des requêtes!');
    });
  })
  .catch(err => {
    console.error('❌ Erreur MongoDB:', err.message);
    process.exit(1);
  });

// Gestion des erreurs
process.on('uncaughtException', (err) => {
  console.error('❌ Erreur non gérée:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('❌ Promise rejetée:', err);
});
