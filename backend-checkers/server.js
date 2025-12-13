// ============================================
// BACKEND - Serveur Jeu de Dames Complet
// Avec invitation par ID et spectateurs
// ============================================

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Stockage des données
const games = new Map();
const users = new Map();
const pendingInvitations = new Map();

// Génération d'ID unique
function generateUserId() {
  return 'U' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generateGameId() {
  return 'G' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Bot démo pour expliquer le jeu
class DemoBot {
  constructor(game, io, gameId) {
    this.game = game;
    this.io = io;
    this.gameId = gameId;
    this.moveCount = 0;
    this.demoActive = false;
  }

  start() {
    this.demoActive = true;
    this.sendMessage("🤖 Bot Démo activé ! Je vais vous montrer comment jouer aux dames.", false);
    
    // Si la partie n'est pas démarrée, ajouter un joueur IA et démarrer
    if (!this.game.gameStarted) {
      if (!this.game.players.black) {
        this.game.players.black = { oderId: 'BOT_BLACK', name: '🤖 Bot IA' };
      }
      if (!this.game.players.red) {
        this.game.players.red = { oderId: 'BOT_RED', name: '🤖 Bot IA' };
      }
      this.game.startGame();
      this.io.to(this.gameId).emit('gameStarted', this.game.getGameState());
      this.sendMessage("🎮 Partie démo démarrée ! Observez comment jouer...", false);
    }
    
    setTimeout(() => this.explainRules(), 2000);
  }

  stop() {
    this.demoActive = false;
    this.sendMessage("🤖 Mode démo terminé. À vous de jouer !", false);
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
    this.sendMessage("📋 Les Dames se jouent sur un plateau 8x8 avec 12 pions par joueur.");
    setTimeout(() => {
      this.sendMessage("🔴 Rouge commence toujours. Les pions avancent en diagonale.");
      setTimeout(() => {
        this.sendMessage("⚡ Si vous pouvez capturer, vous DEVEZ le faire !");
        setTimeout(() => {
          this.sendMessage("👑 Atteignez la dernière rangée pour devenir une Dame et bouger dans toutes les diagonales !");
          setTimeout(() => this.makeMove(), 2000);
        }, 3000);
      }, 3000);
    }, 3000);
  }

  async makeMove() {
    if (!this.demoActive || this.game.gameOver) return;
    if (!this.game.gameStarted) {
      this.sendMessage("⚠️ La partie doit être démarrée d'abord.", false);
      return;
    }

    const moves = this.game.getPossibleMoves(this.game.currentPlayer);
    if (moves.length === 0) return;

    // Priorité aux captures
    const captureMoves = moves.filter(m => m.mustCapture);
    const moveToMake = captureMoves.length > 0 ? 
      captureMoves[Math.floor(Math.random() * captureMoves.length)] :
      moves[Math.floor(Math.random() * moves.length)];

    const from = moveToMake.from;
    const to = moveToMake.validMoves[Math.floor(Math.random() * moveToMake.validMoves.length)];

    this.moveCount++;
    const piece = this.game.board[from.row][from.col];
    
    // Expliquer le mouvement
    if (moveToMake.mustCapture) {
      this.sendMessage(`💥 Coup ${this.moveCount}: Je DOIS capturer ! Je bouge de (${from.row},${from.col}) vers (${to.row},${to.col})`);
    } else if (piece.king) {
      this.sendMessage(`👑 Coup ${this.moveCount}: Ma Dame se déplace de (${from.row},${from.col}) vers (${to.row},${to.col})`);
    } else {
      this.sendMessage(`🎯 Coup ${this.moveCount}: Je déplace mon pion de (${from.row},${from.col}) vers (${to.row},${to.col})`);
    }

    // Effectuer le mouvement
    const result = this.game.movePiece(from.row, from.col, to.row, to.col);
    
    if (result.success) {
      if (result.captured && result.captured.length > 0) {
        this.sendMessage(`✨ J'ai capturé ${result.captured.length} pion(s) !`);
      }
      if (result.becameKing) {
        this.sendMessage(`🎊 Mon pion est devenu une Dame ! Il peut maintenant aller en arrière.`);
      }

      this.io.to(this.gameId).emit('gameUpdate', this.game.getState());

      if (this.game.gameOver) {
        this.sendMessage(`🏆 Partie terminée ! ${this.game.winner === 'red' ? 'Rouge' : 'Noir'} a gagné !`);
        this.stop();
      } else {
        setTimeout(() => this.makeMove(), 3000);
      }
    }
  }
}

// Classe du jeu de dames
class CheckersGame {
  constructor(gameId, creatorId, creatorName) {
    this.gameId = gameId;
    this.board = this.initializeBoard();
    this.currentPlayer = 'red';
    this.players = {
      red: { oderId: creatorId, name: creatorName },
      black: null
    };
    this.spectators = [];
    this.gameStarted = false;
    this.gameOver = false;
    this.winner = null;
    this.demoBot = null;
    this.moveHistory = [];
    this.capturedPieces = { red: 0, black: 0 };
    this.mustContinueCapture = false;
    this.continueCaptureFrom = null;
  }

  initializeBoard() {
    const board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Pions rouges (haut)
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2 === 1) {
          board[row][col] = { color: 'red', isKing: false };
        }
      }
    }
    
    // Pions noirs (bas)
    for (let row = 5; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2 === 1) {
          board[row][col] = { color: 'black', isKing: false };
        }
      }
    }
    
    return board;
  }

  addPlayer(oderId, name) {
    if (!this.players.black) {
      this.players.black = { oderId, name };
      return 'black';
    }
    return null;
  }

  addSpectator(oderId, name) {
    if (!this.spectators.find(s => s.oderId === oderId)) {
      this.spectators.push({ oderId, name, confirmed: false });
      return true;
    }
    return false;
  }

  confirmSpectator(oderId) {
    const spectator = this.spectators.find(s => s.oderId === oderId);
    if (spectator) {
      spectator.confirmed = true;
      return true;
    }
    return false;
  }

  removeSpectator(oderId) {
    this.spectators = this.spectators.filter(s => s.oderId !== oderId);
  }

  canStart() {
    return this.players.red && this.players.black;
  }

  startGame() {
    if (this.canStart()) {
      this.gameStarted = true;
      return true;
    }
    return false;
  }

  getPossibleMoves(row, col) {
    const piece = this.board[row][col];
    if (!piece) return [];

    if (this.mustContinueCapture && this.continueCaptureFrom) {
      if (row !== this.continueCaptureFrom.row || col !== this.continueCaptureFrom.col) {
        return [];
      }
      return this.getCaptureMoves(row, col, piece);
    }

    const allCaptures = this.getAllCaptureMoves(piece.color);
    if (allCaptures.length > 0) {
      return this.getCaptureMoves(row, col, piece);
    }

    return this.getRegularMoves(row, col, piece);
  }

  getCaptureMoves(row, col, piece) {
    const captures = [];
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

    for (const [dRow, dCol] of directions) {
      const midRow = row + dRow;
      const midCol = col + dCol;
      const jumpRow = row + dRow * 2;
      const jumpCol = col + dCol * 2;

      if (this.isValidPosition(jumpRow, jumpCol)) {
        const middlePiece = this.board[midRow][midCol];
        const targetSquare = this.board[jumpRow][jumpCol];

        if (middlePiece && middlePiece.color !== piece.color && !targetSquare) {
          captures.push({
            row: jumpRow,
            col: jumpCol,
            isCapture: true,
            capturedPiece: { row: midRow, col: midCol }
          });
        }
      }
    }

    return captures;
  }

  getRegularMoves(row, col, piece) {
    const moves = [];
    const directions = piece.isKing
      ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
      : piece.color === 'red'
        ? [[1, -1], [1, 1]]
        : [[-1, -1], [-1, 1]];

    for (const [dRow, dCol] of directions) {
      const newRow = row + dRow;
      const newCol = col + dCol;

      if (this.isValidPosition(newRow, newCol) && !this.board[newRow][newCol]) {
        moves.push({ row: newRow, col: newCol, isCapture: false });
      }
    }

    return moves;
  }

  getAllCaptureMoves(color) {
    const captures = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.board[row][col];
        if (piece && piece.color === color) {
          const pieceCaps = this.getCaptureMoves(row, col, piece);
          if (pieceCaps.length > 0) {
            captures.push({ row, col, moves: pieceCaps });
          }
        }
      }
    }
    return captures;
  }

  isValidPosition(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
  }

  movePiece(fromRow, fromCol, toRow, toCol, playerColor) {
    if (playerColor !== this.currentPlayer) {
      return { success: false, error: "Ce n'est pas votre tour" };
    }

    const piece = this.board[fromRow][fromCol];
    if (!piece) {
      return { success: false, error: "Pas de pièce à cette position" };
    }

    if (piece.color !== playerColor) {
      return { success: false, error: "Cette pièce ne vous appartient pas" };
    }

    const possibleMoves = this.getPossibleMoves(fromRow, fromCol);
    const validMove = possibleMoves.find(m => m.row === toRow && m.col === toCol);

    if (!validMove) {
      return { success: false, error: "Mouvement invalide" };
    }

    const allCaptures = this.getAllCaptureMoves(playerColor);
    if (allCaptures.length > 0 && !validMove.isCapture) {
      return { success: false, error: "Capture obligatoire !" };
    }

    // Effectuer le mouvement
    this.board[toRow][toCol] = piece;
    this.board[fromRow][fromCol] = null;

    // Capture
    if (validMove.isCapture) {
      const { row: capRow, col: capCol } = validMove.capturedPiece;
      const capturedPiece = this.board[capRow][capCol];
      this.board[capRow][capCol] = null;
      
      if (capturedPiece.color === 'red') {
        this.capturedPieces.red++;
      } else {
        this.capturedPieces.black++;
      }

      // Vérifier captures multiples
      const moreCaps = this.getCaptureMoves(toRow, toCol, piece);
      if (moreCaps.length > 0) {
        this.mustContinueCapture = true;
        this.continueCaptureFrom = { row: toRow, col: toCol };
        
        // Promotion même pendant capture multiple
        if ((piece.color === 'red' && toRow === 7) || (piece.color === 'black' && toRow === 0)) {
          piece.isKing = true;
        }
        
        return { success: true, continueCapture: true, possibleCaptures: moreCaps };
      }
    }

    this.mustContinueCapture = false;
    this.continueCaptureFrom = null;

    // Promotion
    if ((piece.color === 'red' && toRow === 7) || (piece.color === 'black' && toRow === 0)) {
      piece.isKing = true;
    }

    // Changer de joueur
    this.currentPlayer = this.currentPlayer === 'red' ? 'black' : 'red';

    this.checkGameOver();

    return { success: true, continueCapture: false };
  }

  checkGameOver() {
    let redPieces = 0, blackPieces = 0;
    let redCanMove = false, blackCanMove = false;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.board[row][col];
        if (piece) {
          if (piece.color === 'red') {
            redPieces++;
            if (!redCanMove && this.getPossibleMovesForCheck(row, col, piece).length > 0) {
              redCanMove = true;
            }
          } else {
            blackPieces++;
            if (!blackCanMove && this.getPossibleMovesForCheck(row, col, piece).length > 0) {
              blackCanMove = true;
            }
          }
        }
      }
    }

    if (redPieces === 0) {
      this.gameOver = true;
      this.winner = 'black';
    } else if (blackPieces === 0) {
      this.gameOver = true;
      this.winner = 'red';
    } else if (this.currentPlayer === 'red' && !redCanMove) {
      this.gameOver = true;
      this.winner = 'black';
    } else if (this.currentPlayer === 'black' && !blackCanMove) {
      this.gameOver = true;
      this.winner = 'red';
    }
  }

  getPossibleMovesForCheck(row, col, piece) {
    const moves = [];
    const directions = piece.isKing
      ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
      : piece.color === 'red'
        ? [[1, -1], [1, 1]]
        : [[-1, -1], [-1, 1]];

    for (const [dRow, dCol] of directions) {
      const newRow = row + dRow;
      const newCol = col + dCol;
      if (this.isValidPosition(newRow, newCol) && !this.board[newRow][newCol]) {
        moves.push({ row: newRow, col: newCol });
      }
    }

    const allDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dRow, dCol] of allDirs) {
      const midRow = row + dRow;
      const midCol = col + dCol;
      const jumpRow = row + dRow * 2;
      const jumpCol = col + dCol * 2;

      if (this.isValidPosition(jumpRow, jumpCol)) {
        const middlePiece = this.board[midRow][midCol];
        const targetSquare = this.board[jumpRow][jumpCol];
        if (middlePiece && middlePiece.color !== piece.color && !targetSquare) {
          moves.push({ row: jumpRow, col: jumpCol });
        }
      }
    }

    return moves;
  }

  getGameState() {
    return {
      gameId: this.gameId,
      board: this.board,
      currentPlayer: this.currentPlayer,
      players: this.players,
      spectators: this.spectators,
      gameStarted: this.gameStarted,
      gameOver: this.gameOver,
      winner: this.winner,
      capturedPieces: this.capturedPieces,
      mustContinueCapture: this.mustContinueCapture,
      continueCaptureFrom: this.continueCaptureFrom
    };
  }
}

// ============================================
// SOCKET.IO
// ============================================

io.on('connection', (socket) => {
  console.log('🔌 Connexion:', socket.id);

  // Enregistrer utilisateur
  socket.on('register', (name, callback) => {
    const oderId = generateUserId();
    users.set(oderId, { socketId: socket.id, name, oderId });
    socket.oderId = oderId;
    socket.userName = name;
    console.log(`👤 ${name} enregistré: ${oderId}`);
    callback({ success: true, oderId, name });
  });

  // Rechercher un utilisateur par ID
  socket.on('searchUser', (oderId, callback) => {
    const user = users.get(oderId);
    if (user) {
      callback({ found: true, name: user.name, oderId });
    } else {
      callback({ found: false });
    }
  });

  // Créer une partie
  socket.on('createGame', (callback) => {
    if (!socket.oderId) {
      callback({ success: false, error: "Non enregistré" });
      return;
    }

    const gameId = generateGameId();
    const game = new CheckersGame(gameId, socket.oderId, socket.userName);
    games.set(gameId, game);
    socket.join(gameId);
    socket.currentGameId = gameId;
    socket.playerColor = 'red';

    console.log(`🎮 Partie ${gameId} créée par ${socket.userName}`);
    callback({ success: true, gameId, playerColor: 'red', gameState: game.getGameState() });
  });

  // Rejoindre par ID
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

      console.log(`👁️ Spectateur ${socket.userName} rejoint ${gameId}`);
      
      io.to(gameId).emit('spectatorJoined', {
        oderId: socket.oderId,
        name: socket.userName,
        spectators: game.spectators
      });

      callback({ success: true, role: 'spectator', gameState: game.getGameState() });
    } else {
      if (game.gameStarted) {
        callback({ success: false, error: "Partie déjà commencée" });
        return;
      }

      const color = game.addPlayer(socket.oderId, socket.userName);
      if (!color) {
        callback({ success: false, error: "Partie complète" });
        return;
      }

      socket.join(gameId);
      socket.currentGameId = gameId;
      socket.playerColor = color;

      console.log(`🎮 ${socket.userName} rejoint ${gameId} (${color})`);

      io.to(gameId).emit('playerJoined', {
        oderId: socket.oderId,
        name: socket.userName,
        color,
        gameState: game.getGameState()
      });

      if (game.canStart()) {
        game.startGame();
        io.to(gameId).emit('gameStarted', game.getGameState());
        console.log(`🚀 Partie ${gameId} démarrée !`);
      }

      callback({ success: true, role: 'player', playerColor: color, gameState: game.getGameState() });
    }
  });

  // Inviter un joueur
  socket.on('invitePlayer', ({ oderId, gameId }, callback) => {
    const targetUser = users.get(oderId);
    if (!targetUser) {
      callback({ success: false, error: "Utilisateur introuvable" });
      return;
    }

    const game = games.get(gameId);
    if (!game) {
      callback({ success: false, error: "Partie introuvable" });
      return;
    }

    io.to(targetUser.socketId).emit('gameInvitation', {
      gameId,
      fromId: socket.oderId,
      fromName: socket.userName,
      asSpectator: false
    });

    console.log(`📨 Invitation de ${socket.userName} à ${targetUser.name}`);
    callback({ success: true });
  });

  // Inviter un spectateur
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

    console.log(`📨 Invitation spectateur de ${socket.userName} à ${targetUser.name}`);
    callback({ success: true });
  });

  // Confirmer spectateur (par le créateur)
  socket.on('confirmSpectator', ({ oderId, gameId }, callback) => {
    const game = games.get(gameId);
    if (!game) {
      callback({ success: false, error: "Partie introuvable" });
      return;
    }

    if (game.confirmSpectator(oderId)) {
      io.to(gameId).emit('spectatorConfirmed', { oderId, spectators: game.spectators });
      callback({ success: true });
    } else {
      callback({ success: false, error: "Spectateur non trouvé" });
    }
  });

  // Démarrer le mode démo
  socket.on('startDemo', (callback) => {
    const game = games.get(socket.currentGameId);
    if (!game) {
      callback({ success: false, error: "Partie introuvable" });
      return;
    }

    if (!game.demoBot) {
      game.demoBot = new DemoBot(game, io, socket.currentGameId);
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

  // Sélectionner une pièce
  socket.on('selectPiece', ({ row, col }) => {
    const game = games.get(socket.currentGameId);
    if (!game || !game.gameStarted || game.gameOver) return;
    if (socket.isSpectator) return;

    const piece = game.board[row][col];
    if (!piece || piece.color !== socket.playerColor) return;
    if (game.currentPlayer !== socket.playerColor) return;

    const possibleMoves = game.getPossibleMoves(row, col);

    io.to(socket.currentGameId).emit('pieceSelected', {
      row, col, possibleMoves, byPlayer: socket.playerColor
    });
  });

  // Déplacer une pièce
  socket.on('movePiece', ({ fromRow, fromCol, toRow, toCol }) => {
    const game = games.get(socket.currentGameId);
    if (!game || !game.gameStarted || socket.isSpectator) return;

    const result = game.movePiece(fromRow, fromCol, toRow, toCol, socket.playerColor);

    if (result.success) {
      io.to(socket.currentGameId).emit('gameUpdate', {
        gameState: game.getGameState(),
        lastMove: { from: { row: fromRow, col: fromCol }, to: { row: toRow, col: toCol } },
        continueCapture: result.continueCapture,
        possibleCaptures: result.possibleCaptures
      });

      if (game.gameOver) {
        io.to(socket.currentGameId).emit('gameEnded', {
          winner: game.winner,
          winnerName: game.players[game.winner]?.name,
          gameState: game.getGameState()
        });
        console.log(`🏆 ${gameId} terminée - Gagnant: ${game.winner}`);
      }
    } else {
      socket.emit('moveError', { error: result.error });
    }
  });

  // Désélectionner
  socket.on('deselectPiece', () => {
    io.to(socket.currentGameId).emit('pieceDeselected');
  });

  // Chat
  socket.on('chatMessage', (message) => {
    if (!socket.currentGameId) return;
    io.to(socket.currentGameId).emit('chatMessage', {
      from: socket.userName,
      message,
      isSpectator: socket.isSpectator
    });
  });

  // Quitter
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
    io.to(socket.currentGameId).emit('playerLeft', { name: socket.userName, color: socket.playerColor });
    if (game.gameStarted && !game.gameOver) {
      game.gameOver = true;
      game.winner = socket.playerColor === 'red' ? 'black' : 'red';
      io.to(socket.currentGameId).emit('gameEnded', {
        winner: game.winner,
        reason: 'abandon',
        gameState: game.getGameState()
      });
    }
    games.delete(socket.currentGameId);
  }

  socket.leave(socket.currentGameId);
  socket.currentGameId = null;
}

// API
app.get('/api/games', (req, res) => {
  const activeGames = [];
  games.forEach((game, gameId) => {
    if (!game.gameStarted) {
      activeGames.push({ gameId, creator: game.players.red.name, spectators: game.spectators.length });
    }
  });
  res.json(activeGames);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🎮 Serveur Jeu de Dames sur le port ${PORT}`);
});
