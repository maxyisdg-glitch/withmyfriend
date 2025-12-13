const mongoose = require('mongoose');

const PlayerSchema = new mongoose.Schema({
  oderId: String,
  name: String,
  hand: [{
    suit: String,
    value: String,
    numValue: Number,
    id: String
  }],
  bid: { type: Number, default: null },
  tricksWon: { type: Number, default: 0 }
});

const GameSchema = new mongoose.Schema({
  gameId: { type: String, required: true, unique: true },
  players: {
    north: PlayerSchema,
    east: PlayerSchema,
    south: PlayerSchema,
    west: PlayerSchema
  },
  teams: {
    northSouth: {
      score: { type: Number, default: 0 },
      bags: { type: Number, default: 0 }
    },
    eastWest: {
      score: { type: Number, default: 0 },
      bags: { type: Number, default: 0 }
    }
  },
  spectators: [{
    oderId: String,
    name: String
  }],
  phase: { type: String, default: 'waiting' },
  currentPlayer: String,
  bids: { type: Map, of: Number },
  currentTrick: [{
    position: String,
    card: {
      suit: String,
      value: String,
      numValue: Number,
      id: String
    }
  }],
  tricks: [{
    cards: [{
      position: String,
      card: {
        suit: String,
        value: String,
        numValue: Number,
        id: String
      }
    }],
    winner: String
  }],
  leadSuit: String,
  spadeBroken: { type: Boolean, default: false },
  roundNumber: { type: Number, default: 1 },
  gameStarted: { type: Boolean, default: false },
  gameOver: { type: Boolean, default: false },
  winner: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

GameSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Game', GameSchema);
