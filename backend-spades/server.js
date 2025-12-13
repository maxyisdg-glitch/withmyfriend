// ============================================
// BACKEND - Serveur Jeu de Pique (Spades)
// Avec MongoDB Atlas et Socket.IO
// ============================================

require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const Game = require('./models/Game');
const User = require('./models/User');

// Connexion MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/spades')
  .then(() => {
    console.log('✅ MongoDB connecté');
  }).catch(err => {
    console.error('❌ Erreur MongoDB:', err.message);
    console.log('⚠️ Le serveur fonctionne en mode mémoire (sans persistance)');
  });

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:4173", 
      "https://withmyfriend-9240c.web.app",
      "https://withmyfriend-9240c.firebaseapp.com"
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.use(cors());
app.use(express.json());

// Fallback en mémoire si MongoDB échoue
const games = new Map();
const users = new Map();

function generateUserId() {
  return 'U' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generateGameId() {
  return 'S' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Bot démo pour expliquer le jeu de Pique
class SpadesDemoBot {
  constructor(game, io, gameId) {
    this.game = game;
    this.io = io;
    this.gameId = gameId;
    this.demoActive = false;
    this.step = 0;
  }

  start() {
    this.demoActive = true;
    this.step = 0;
    this.sendMessage("🤖 Bot Démo Pique activé ! Je vais vous expliquer les règles du jeu.", false);
    
    // Si la partie n'est pas démarrée, ajouter des joueurs IA et démarrer
    if (!this.game.gameStarted) {
      const positions = ['north', 'east', 'south', 'west'];
      const names = ['🤖 Bot Nord', '🤖 Bot Est', '🤖 Bot Sud', '🤖 Bot Ouest'];
      
      positions.forEach((pos, index) => {
        if (!this.game.players[pos]) {
          this.game.players[pos] = { 
            oderId: `BOT_${pos.toUpperCase()}`, 
            name: names[index] 
          };
        }
      });
      
      this.game.startGame();
      this.io.to(this.gameId).emit('gameStarted', this.game.getGameState());
      this.sendMessage("🎮 Partie démo démarrée avec 4 bots IA ! Observez...", false);
    }
    
    setTimeout(() => this.explainRules(), 2000);
  }

  stop() {
    this.demoActive = false;
    this.sendMessage("🤖 Mode démo terminé. Bonne partie !", false);
  }

  sendMessage(message, isSpectator = false) {
    this.io.to(this.gameId).emit('chatMessage', {
      from: '🤖 Bot Démo',
      message,
      isSpectator
    });
  }

  explainRules() {
    if (!this.demoActive) return;
    
    const rules = [
      "🎴 Le Pique se joue à 4 joueurs en 2 équipes : Nord-Sud contre Est-Ouest",
      "📋 Chaque joueur reçoit 13 cartes au début de chaque manche",
      "💬 Phase 1: Les ENCHÈRES - Chaque joueur annonce combien de plis il pense gagner (0-13)",
      "♠️ Le Pique (♠) est ATOUT - il bat toutes les autres couleurs",
      "🎯 Phase 2: LE JEU - Vous devez SUIVRE la couleur demandée si vous le pouvez",
      "🚫 On ne peut pas OUVRIR avec un Pique tant qu'il n'a pas été 'cassé' (joué)",
      "📊 SCORE: Si votre équipe fait son contrat, vous gagnez 10 × enchère",
      "⚠️ Attention aux SACS ! 10 sacs = -100 points de pénalité",
      "🏆 VICTOIRE: Première équipe à atteindre 500 points !",
      "✨ Regardez maintenant une partie démo..."
    ];

    this.explainStep(rules, 0);
  }

  explainStep(rules, index) {
    if (!this.demoActive || index >= rules.length) {
      if (this.demoActive) {
        setTimeout(() => this.demonstrateBidding(), 2000);
      }
      return;
    }

    this.sendMessage(rules[index]);
    setTimeout(() => this.explainStep(rules, index + 1), 3000);
  }

  demonstrateBidding() {
    if (!this.demoActive) return;
    if (!this.game.gameStarted) {
      this.sendMessage("⚠️ La partie doit être démarrée d'abord.", false);
      return;
    }
    if (this.game.phase !== 'bidding') return;

    const positions = ['north', 'east', 'south', 'west'];
    const positionNames = { north: 'Nord', east: 'Est', south: 'Sud', west: 'Ouest' };

    this.sendMessage("📢 PHASE D'ENCHÈRES - Chaque joueur annonce son contrat:");

    setTimeout(() => this.doBidForPosition(positions, 0, positionNames), 2000);
  }

  doBidForPosition(positions, index, positionNames) {
    if (!this.demoActive || index >= positions.length) {
      if (this.demoActive) {
        setTimeout(() => this.demonstratePlaying(), 3000);
      }
      return;
    }

    const pos = positions[index];
    if (this.game.bids[pos] === null) {
      // Faire une enchère intelligente basée sur les cartes
      const hand = this.game.hands[pos];
      const highCards = hand.filter(c => c.numValue >= 11 || c.suit === '♠');
      const bid = Math.min(Math.max(Math.floor(highCards.length / 2), 1), 13);

      this.sendMessage(`${positionNames[pos]} analyse sa main... Il a ${highCards.length} cartes fortes`);
      
      setTimeout(() => {
        this.game.makeBid(pos, bid);
        this.sendMessage(`${positionNames[pos]} enchérit ${bid} pli(s) !`);
        this.io.to(this.gameId).emit('gameUpdate', this.game.getState(pos));
        
        setTimeout(() => this.doBidForPosition(positions, index + 1, positionNames), 2500);
      }, 2000);
    } else {
      this.doBidForPosition(positions, index + 1, positionNames);
    }
  }

  demonstratePlaying() {
    if (!this.demoActive || this.game.phase !== 'playing') return;

    this.sendMessage("🎴 PHASE DE JEU - Les joueurs posent leurs cartes à tour de rôle");
    setTimeout(() => this.playCard(), 2000);
  }

  playCard() {
    if (!this.demoActive || this.game.phase !== 'playing' || this.game.gameOver) return;

    const currentPos = this.game.currentPlayer;
    const hand = this.game.hands[currentPos];

    if (hand.length === 0) return;

    // Choisir une carte valide
    const validCards = hand.filter(card => this.game.canPlayCard(currentPos, card));
    if (validCards.length === 0) return;

    const cardToPlay = validCards[0];
    const posNames = { north: 'Nord', east: 'Est', south: 'Sud', west: 'Ouest' };

    if (this.game.currentTrick.length === 0) {
      this.sendMessage(`${posNames[currentPos]} ouvre avec ${cardToPlay.value}${cardToPlay.suit}`);
    } else {
      this.sendMessage(`${posNames[currentPos]} joue ${cardToPlay.value}${cardToPlay.suit}`);
    }

    const result = this.game.playCard(currentPos, cardToPlay.id);

    if (result) {
      this.io.to(this.gameId).emit('gameUpdate', this.game.getState(currentPos));

      if (this.game.currentTrick.length === 0 && this.game.phase === 'playing') {
        // Pli terminé
        const winner = this.game.tricks[this.game.tricks.length - 1].winner;
        setTimeout(() => {
          this.sendMessage(`✨ ${posNames[winner]} remporte le pli !`);
          setTimeout(() => this.playCard(), 2000);
        }, 1500);
      } else {
        setTimeout(() => this.playCard(), 2000);
      }
    }
  }
}

// Classe du jeu de Pique
class SpadesGame {
  constructor(gameId, creatorId, creatorName) {
    this.gameId = gameId;
    this.players = {
      north: null,
      east: null,
      south: null,
      west: null
    };
    this.teams = {
      northSouth: { players: ['north', 'south'], score: 0, bags: 0 },
      eastWest: { players: ['east', 'west'], score: 0, bags: 0 }
    };
    this.spectators = [];
    this.deck = [];
    this.hands = { north: [], east: [], south: [], west: [] };
    this.demoBot = null;
    this.bids = { north: null, east: null, south: null, west: null };
    this.tricks = [];
    this.currentTrick = [];
    this.currentPlayer = 'north';
    this.leadSuit = null;
    this.spadeBroken = false;
    this.phase = 'waiting'; // waiting, bidding, playing, roundEnd
    this.roundNumber = 1;
    this.gameStarted = false;
    this.gameOver = false;
    this.winner = null;
    
    // Ajouter le créateur
    this.addPlayer(creatorId, creatorName);
  }

  addPlayer(oderId, name) {
    const positions = ['north', 'east', 'south', 'west'];
    for (const pos of positions) {
      if (!this.players[pos]) {
        this.players[pos] = { oderId, name };
        return pos;
      }
    }
    return null;
  }

  addSpectator(oderId, name) {
    if (!this.spectators.find(s => s.oderId === oderId)) {
      this.spectators.push({ oderId, name });
      return true;
    }
    return false;
  }

  removeSpectator(oderId) {
    this.spectators = this.spectators.filter(s => s.oderId !== oderId);
  }

  canStart() {
    return Object.values(this.players).every(p => p !== null);
  }

  startGame() {
    if (this.canStart()) {
      this.gameStarted = true;
      this.startNewRound();
      return true;
    }
    return false;
  }

  // Créer et mélanger le deck
  createDeck() {
    const suits = ['♠', '♥', '♦', '♣'];
    const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    const deck = [];
    
    for (const suit of suits) {
      for (let i = 0; i < values.length; i++) {
        deck.push({
          suit,
          value: values[i],
          numValue: i + 2,
          id: `${suit}${values[i]}`
        });
      }
    }
    
    // Mélanger
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    return deck;
  }

  startNewRound() {
    this.deck = this.createDeck();
    this.hands = { north: [], east: [], south: [], west: [] };
    this.bids = { north: null, east: null, south: null, west: null };
    this.tricks = [];
    this.currentTrick = [];
    this.currentPlayer = 'north';
    this.leadSuit = null;
    this.spadeBroken = false;
    this.phase = 'dealing';
    
    // Distribuer les cartes (13 par joueur)
    const positions = ['north', 'east', 'south', 'west'];
    for (let i = 0; i < this.deck.length; i++) {
      const pos = positions[i % 4];
      this.hands[pos].push(this.deck[i]);
    }
    
    // Trier les mains
    positions.forEach(pos => {
      this.sortHand(pos);
    });
    
    this.phase = 'bidding';
  }

  sortHand(position) {
    const suitOrder = { '♠': 0, '♥': 1, '♦': 2, '♣': 3 };
    this.hands[position].sort((a, b) => {
      if (suitOrder[a.suit] !== suitOrder[b.suit]) {
        return suitOrder[a.suit] - suitOrder[b.suit];
      }
      return b.numValue - a.numValue;
    });
  }

  makeBid(position, bid) {
    if (this.phase !== 'bidding') {
      return { success: false, error: "Ce n'est pas la phase d'enchères" };
    }
    
    if (this.bids[position] !== null) {
      return { success: false, error: "Vous avez déjà fait votre enchère" };
    }
    
    if (bid < 0 || bid > 13) {
      return { success: false, error: "L'enchère doit être entre 0 et 13" };
    }
    
    this.bids[position] = bid;
    
    // Vérifier si tous ont fait leur enchère
    if (Object.values(this.bids).every(b => b !== null)) {
      this.phase = 'playing';
      this.currentPlayer = 'north'; // Le premier joueur commence
    }
    
    return { success: true };
  }

  canPlayCard(position, card) {
    if (this.phase !== 'playing') return false;
    if (position !== this.currentPlayer) return false;
    
    const hand = this.hands[position];
    if (!hand.find(c => c.id === card.id)) return false;
    
    // Si c'est le premier joueur du pli
    if (this.currentTrick.length === 0) {
      // Si le pique n'est pas cassé, on ne peut pas commencer avec du pique
      // sauf si on n'a que des piques
      if (card.suit === '♠' && !this.spadeBroken) {
        const hasOnlySpades = hand.every(c => c.suit === '♠');
        if (!hasOnlySpades) {
          return false;
        }
      }
      return true;
    }
    
    // Doit suivre la couleur si possible
    const leadSuit = this.currentTrick[0].card.suit;
    const hasSuit = hand.some(c => c.suit === leadSuit);
    
    if (hasSuit && card.suit !== leadSuit) {
      return false;
    }
    
    return true;
  }

  playCard(position, cardId) {
    const hand = this.hands[position];
    const cardIndex = hand.findIndex(c => c.id === cardId);
    
    if (cardIndex === -1) {
      return { success: false, error: "Carte non trouvée" };
    }
    
    const card = hand[cardIndex];
    
    if (!this.canPlayCard(position, card)) {
      return { success: false, error: "Vous ne pouvez pas jouer cette carte" };
    }
    
    // Jouer la carte
    hand.splice(cardIndex, 1);
    
    // Si c'est la première carte du pli
    if (this.currentTrick.length === 0) {
      this.leadSuit = card.suit;
    }
    
    // Si on joue du pique, le casser
    if (card.suit === '♠') {
      this.spadeBroken = true;
    }
    
    this.currentTrick.push({ position, card });
    
    // Passer au joueur suivant
    const positions = ['north', 'east', 'south', 'west'];
    const currentIndex = positions.indexOf(this.currentPlayer);
    this.currentPlayer = positions[(currentIndex + 1) % 4];
    
    // Si le pli est complet
    if (this.currentTrick.length === 4) {
      this.completeTrick();
    }
    
    return { success: true };
  }

  completeTrick() {
    // Déterminer le gagnant du pli
    const leadSuit = this.currentTrick[0].card.suit;
    let winner = this.currentTrick[0];
    
    for (let i = 1; i < this.currentTrick.length; i++) {
      const current = this.currentTrick[i];
      
      // Le pique bat toutes les autres couleurs
      if (current.card.suit === '♠' && winner.card.suit !== '♠') {
        winner = current;
      } else if (winner.card.suit === '♠' && current.card.suit !== '♠') {
        // Le pique gagnant reste gagnant
        continue;
      } else if (current.card.suit === leadSuit && winner.card.suit === leadSuit) {
        // Même couleur que la couleur demandée
        if (current.card.numValue > winner.card.numValue) {
          winner = current;
        }
      } else if (current.card.suit === '♠' && winner.card.suit === '♠') {
        // Deux piques
        if (current.card.numValue > winner.card.numValue) {
          winner = current;
        }
      }
    }
    
    this.tricks.push({
      cards: [...this.currentTrick],
      winner: winner.position
    });
    
    this.currentTrick = [];
    this.leadSuit = null;
    this.currentPlayer = winner.position;
    
    // Si la manche est terminée
    if (this.tricks.length === 13) {
      this.endRound();
    }
  }

  endRound() {
    // Compter les plis par joueur
    const trickCounts = { north: 0, east: 0, south: 0, west: 0 };
    this.tricks.forEach(trick => {
      trickCounts[trick.winner]++;
    });
    
    // Calculer les scores par équipe
    const nsTeam = this.teams.northSouth;
    const ewTeam = this.teams.eastWest;
    
    // Équipe Nord-Sud
    const nsTricks = trickCounts.north + trickCounts.south;
    const nsBid = this.bids.north + this.bids.south;
    
    if (nsTricks >= nsBid) {
      // Réussi
      nsTeam.score += nsBid * 10;
      const bags = nsTricks - nsBid;
      nsTeam.bags += bags;
      
      // Pénalité si 10 sacs ou plus
      if (nsTeam.bags >= 10) {
        nsTeam.score -= 100;
        nsTeam.bags -= 10;
      }
    } else {
      // Échoué
      nsTeam.score -= nsBid * 10;
    }
    
    // Équipe Est-Ouest
    const ewTricks = trickCounts.east + trickCounts.west;
    const ewBid = this.bids.east + this.bids.west;
    
    if (ewTricks >= ewBid) {
      ewTeam.score += ewBid * 10;
      const bags = ewTricks - ewBid;
      ewTeam.bags += bags;
      
      if (ewTeam.bags >= 10) {
        ewTeam.score -= 100;
        ewTeam.bags -= 10;
      }
    } else {
      ewTeam.score -= ewBid * 10;
    }
    
    // Vérifier la fin de partie (généralement à 500 points)
    if (nsTeam.score >= 500 || ewTeam.score >= 500) {
      this.gameOver = true;
      this.winner = nsTeam.score > ewTeam.score ? 'northSouth' : 'eastWest';
      this.phase = 'gameOver';
    } else {
      this.roundNumber++;
      this.phase = 'roundEnd';
    }
  }

  getGameState(forPosition = null) {
    const state = {
      gameId: this.gameId,
      players: this.players,
      teams: this.teams,
      spectators: this.spectators,
      phase: this.phase,
      currentPlayer: this.currentPlayer,
      bids: this.bids,
      currentTrick: this.currentTrick,
      tricks: this.tricks,
      spadeBroken: this.spadeBroken,
      roundNumber: this.roundNumber,
      gameStarted: this.gameStarted,
      gameOver: this.gameOver,
      winner: this.winner,
      leadSuit: this.leadSuit
    };
    
    // Si c'est pour un joueur spécifique, inclure sa main
    if (forPosition && this.hands[forPosition]) {
      state.myHand = this.hands[forPosition];
      state.myPosition = forPosition;
    }
    
    // Pour les spectateurs, montrer toutes les mains
    if (forPosition === 'spectator') {
      state.allHands = this.hands;
    }
    
    return state;
  }
}

// ============================================
// SOCKET.IO
// ============================================

io.on('connection', (socket) => {
  console.log('🔌 Connexion:', socket.id);

  socket.on('register', (name, callback) => {
    const oderId = generateUserId();
    users.set(oderId, { socketId: socket.id, name, oderId });
    socket.oderId = oderId;
    socket.userName = name;
    console.log(`👤 ${name} enregistré: ${oderId}`);
    callback({ success: true, oderId, name });
  });

  socket.on('searchUser', (oderId, callback) => {
    const user = users.get(oderId);
    callback(user ? { found: true, name: user.name, oderId } : { found: false });
  });

  socket.on('createGame', (callback) => {
    if (!socket.oderId) {
      callback({ success: false, error: "Non enregistré" });
      return;
    }

    const gameId = generateGameId();
    const game = new SpadesGame(gameId, socket.oderId, socket.userName);
    games.set(gameId, game);
    socket.join(gameId);
    socket.currentGameId = gameId;
    socket.playerPosition = 'north';

    console.log(`🎮 Partie ${gameId} créée par ${socket.userName}`);
    callback({ 
      success: true, 
      gameId, 
      position: 'north',
      gameState: game.getGameState('north')
    });
  });

  socket.on('joinGame', ({ gameId, asSpectator }, callback) => {
    if (!socket.oderId) {
      callback({ success: false, error: "Non enregistré" });
      return;
    }

    const game = games.get(gameId);
    if (!game) {
      callback({ success: false, error: "Partie introuvable" });
      return;
    }

    if (asSpectator) {
      game.addSpectator(socket.oderId, socket.userName);
      socket.join(gameId);
      socket.currentGameId = gameId;
      socket.isSpectator = true;

      io.to(gameId).emit('spectatorJoined', {
        oderId: socket.oderId,
        name: socket.userName,
        spectators: game.spectators
      });

      callback({ 
        success: true, 
        role: 'spectator', 
        gameState: game.getGameState('spectator')
      });
    } else {
      if (game.gameStarted) {
        callback({ success: false, error: "Partie déjà commencée" });
        return;
      }

      const position = game.addPlayer(socket.oderId, socket.userName);
      if (!position) {
        callback({ success: false, error: "Partie complète (4 joueurs)" });
        return;
      }

      socket.join(gameId);
      socket.currentGameId = gameId;
      socket.playerPosition = position;

      io.to(gameId).emit('playerJoined', {
        oderId: socket.oderId,
        name: socket.userName,
        position,
        gameState: game.getGameState()
      });

      if (game.canStart()) {
        game.startGame();
        // Envoyer l'état à chaque joueur avec sa main
        ['north', 'east', 'south', 'west'].forEach(pos => {
          const player = game.players[pos];
          if (player) {
            const user = users.get(player.oderId);
            if (user) {
              io.to(user.socketId).emit('gameStarted', game.getGameState(pos));
            }
          }
        });
        // Envoyer aux spectateurs
        game.spectators.forEach(spec => {
          const user = users.get(spec.oderId);
          if (user) {
            io.to(user.socketId).emit('gameStarted', game.getGameState('spectator'));
          }
        });
      }

      callback({ 
        success: true, 
        role: 'player', 
        position,
        gameState: game.getGameState(position)
      });
    }
  });

  socket.on('invitePlayer', ({ oderId, gameId }, callback) => {
    const targetUser = users.get(oderId);
    if (!targetUser) {
      callback({ success: false, error: "Utilisateur introuvable" });
      return;
    }

    io.to(targetUser.socketId).emit('gameInvitation', {
      gameId,
      fromId: socket.oderId,
      fromName: socket.userName,
      asSpectator: false
    });

    callback({ success: true });
  });

  socket.on('inviteSpectator', ({ oderId, gameId }, callback) => {
    const targetUser = users.get(oderId);
    if (!targetUser) {
      callback({ success: false, error: "Utilisateur introuvable" });
      return;
    }

    io.to(targetUser.socketId).emit('gameInvitation', {
      gameId,
      fromId: socket.oderId,
      fromName: socket.userName,
      asSpectator: true
    });

    callback({ success: true });
  });

  socket.on('makeBid', ({ bid }, callback) => {
    const game = games.get(socket.currentGameId);
    if (!game || socket.isSpectator) {
      callback({ success: false, error: "Action non autorisée" });
      return;
    }

    const result = game.makeBid(socket.playerPosition, bid);
    
    if (result.success) {
      // Envoyer la mise à jour à tous les joueurs
      ['north', 'east', 'south', 'west'].forEach(pos => {
        const player = game.players[pos];
        if (player) {
          const user = users.get(player.oderId);
          if (user) {
            io.to(user.socketId).emit('gameUpdate', game.getGameState(pos));
          }
        }
      });
      // Spectateurs
      game.spectators.forEach(spec => {
        const user = users.get(spec.oderId);
        if (user) {
          io.to(user.socketId).emit('gameUpdate', game.getGameState('spectator'));
        }
      });
    }
    
    callback(result);
  });

  // Démarrer le mode démo
  socket.on('startDemo', (callback) => {
    const game = games.get(socket.currentGameId);
    if (!game) {
      callback({ success: false, error: "Partie introuvable" });
      return;
    }

    if (!game.demoBot) {
      game.demoBot = new SpadesDemoBot(game, io, socket.currentGameId);
    }
    game.demoBot.start();
    callback({ success: true });
  });

  // Arrêter le mode démo
  socket.on('stopDemo', (callback) => {
    const game = games.get(socket.currentGameId);
    if (!game || !game.demoBot) {
      callback({ success: false });
      return;
    }

    game.demoBot.stop();
    callback({ success: true });
  });

  socket.on('playCard', ({ cardId }, callback) => {
    const game = games.get(socket.currentGameId);
    if (!game || socket.isSpectator) {
      callback({ success: false, error: "Action non autorisée" });
      return;
    }

    const result = game.playCard(socket.playerPosition, cardId);
    
    if (result.success) {
      // Envoyer la mise à jour
      ['north', 'east', 'south', 'west'].forEach(pos => {
        const player = game.players[pos];
        if (player) {
          const user = users.get(player.oderId);
          if (user) {
            io.to(user.socketId).emit('gameUpdate', game.getGameState(pos));
          }
        }
      });
      game.spectators.forEach(spec => {
        const user = users.get(spec.oderId);
        if (user) {
          io.to(user.socketId).emit('gameUpdate', game.getGameState('spectator'));
        }
      });

      if (game.gameOver) {
        io.to(socket.currentGameId).emit('gameEnded', {
          winner: game.winner,
          finalScores: game.teams
        });
      }
    }
    
    callback(result);
  });

  socket.on('startNextRound', () => {
    const game = games.get(socket.currentGameId);
    if (!game || socket.isSpectator) return;

    if (game.phase === 'roundEnd') {
      game.startNewRound();
      
      ['north', 'east', 'south', 'west'].forEach(pos => {
        const player = game.players[pos];
        if (player) {
          const user = users.get(player.oderId);
          if (user) {
            io.to(user.socketId).emit('gameUpdate', game.getGameState(pos));
          }
        }
      });
    }
  });

  socket.on('chatMessage', (message) => {
    if (!socket.currentGameId) return;
    io.to(socket.currentGameId).emit('chatMessage', {
      from: socket.userName,
      message,
      isSpectator: socket.isSpectator
    });
  });

  socket.on('leaveGame', () => {
    handleLeave(socket);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Déconnexion:', socket.id);
    handleLeave(socket);
    if (socket.oderId) users.delete(socket.oderId);
  });
});

function handleLeave(socket) {
  if (!socket.currentGameId) return;
  const game = games.get(socket.currentGameId);
  if (!game) return;

  if (socket.isSpectator) {
    game.removeSpectator(socket.oderId);
    io.to(socket.currentGameId).emit('spectatorLeft', { name: socket.userName });
  } else {
    io.to(socket.currentGameId).emit('playerLeft', { 
      name: socket.userName, 
      position: socket.playerPosition 
    });
    
    if (game.gameStarted && !game.gameOver) {
      game.gameOver = true;
      io.to(socket.currentGameId).emit('gameEnded', {
        reason: 'abandon',
        message: `${socket.userName} a quitté la partie`
      });
    }
    games.delete(socket.currentGameId);
  }

  socket.leave(socket.currentGameId);
  socket.currentGameId = null;
}

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`🃏 Serveur Jeu de Pique sur le port ${PORT}`);
});
