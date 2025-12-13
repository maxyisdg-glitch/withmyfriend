/**
 * Service Firestore pour le jeu de Pique
 * Remplace Socket.IO par Firestore en temps réel
 */
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  onSnapshot, 
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../firebase.config';

export interface Card {
  suit: string;
  value: string;
  numValue: number;
  id: string;
}

export interface Player {
  uid: string;
  name: string;
  position: 'north' | 'south' | 'east' | 'west';
  hand: Card[];
  bid: number | null;
  tricksWon: number;
}

export interface GameState {
  gameId: string;
  createdBy: string;
  players: {
    north: Player | null;
    south: Player | null;
    east: Player | null;
    west: Player | null;
  };
  teams: {
    northSouth: { score: number; bags: number };
    eastWest: { score: number; bags: number };
  };
  phase: 'waiting' | 'bidding' | 'playing' | 'roundEnd' | 'gameOver';
  currentPlayer: string | null;
  currentTrick: Array<{ position: string; card: Card }>;
  leadSuit: string | null;
  spadeBroken: boolean;
  roundNumber: number;
  deck: Card[];
  winner: string | null;
  lastUpdate: Timestamp;
}

// Génération du deck
function createDeck(): Card[] {
  const suits = ['♠', '♥', '♦', '♣'];
  const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const numValues = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  
  const deck: Card[] = [];
  for (const suit of suits) {
    for (let i = 0; i < values.length; i++) {
      deck.push({
        suit,
        value: values[i],
        numValue: numValues[i],
        id: `${suit}-${values[i]}`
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

// Créer une nouvelle partie
export async function createGame(userId: string, userName: string): Promise<string> {
  const gameId = 'S' + Math.random().toString(36).substring(2, 8).toUpperCase();
  
  const initialState: GameState = {
    gameId,
    createdBy: userId,
    players: {
      north: { uid: userId, name: userName, position: 'north', hand: [], bid: null, tricksWon: 0 },
      south: null,
      east: null,
      west: null,
    },
    teams: {
      northSouth: { score: 0, bags: 0 },
      eastWest: { score: 0, bags: 0 },
    },
    phase: 'waiting',
    currentPlayer: null,
    currentTrick: [],
    leadSuit: null,
    spadeBroken: false,
    roundNumber: 1,
    deck: [],
    winner: null,
    lastUpdate: serverTimestamp() as Timestamp,
  };
  
  await setDoc(doc(db, 'spadesGames', gameId), initialState);
  return gameId;
}

// Rejoindre une partie
export async function joinGame(gameId: string, userId: string, userName: string): Promise<boolean> {
  const gameRef = doc(db, 'spadesGames', gameId);
  const gameSnap = await getDoc(gameRef);
  
  if (!gameSnap.exists()) {
    throw new Error('Partie introuvable');
  }
  
  const game = gameSnap.data() as GameState;
  
  // Trouver une position libre
  const positions: Array<'north' | 'south' | 'east' | 'west'> = ['south', 'east', 'west'];
  let assignedPosition: string | null = null;
  
  for (const pos of positions) {
    if (!game.players[pos]) {
      assignedPosition = pos;
      break;
    }
  }
  
  if (!assignedPosition) {
    throw new Error('Partie complète');
  }
  
  await updateDoc(gameRef, {
    [`players.${assignedPosition}`]: {
      uid: userId,
      name: userName,
      position: assignedPosition,
      hand: [],
      bid: null,
      tricksWon: 0,
    },
    lastUpdate: serverTimestamp(),
  });
  
  // Si 4 joueurs, démarrer la partie
  const updatedGame = await getDoc(gameRef);
  const state = updatedGame.data() as GameState;
  if (state.players.north && state.players.south && state.players.east && state.players.west) {
    await startGame(gameId);
  }
  
  return true;
}

// Démarrer la partie et distribuer les cartes
async function startGame(gameId: string) {
  const gameRef = doc(db, 'spadesGames', gameId);
  const deck = createDeck();
  
  const hands = {
    north: deck.slice(0, 13),
    south: deck.slice(13, 26),
    east: deck.slice(26, 39),
    west: deck.slice(39, 52),
  };
  
  await updateDoc(gameRef, {
    'players.north.hand': hands.north,
    'players.south.hand': hands.south,
    'players.east.hand': hands.east,
    'players.west.hand': hands.west,
    phase: 'bidding',
    currentPlayer: 'north',
    deck,
    lastUpdate: serverTimestamp(),
  });
}

// Faire une enchère
export async function makeBid(gameId: string, userId: string, bid: number): Promise<void> {
  const gameRef = doc(db, 'spadesGames', gameId);
  const gameSnap = await getDoc(gameRef);
  
  if (!gameSnap.exists()) throw new Error('Partie introuvable');
  
  const game = gameSnap.data() as GameState;
  const userPosition = Object.values(game.players).find(p => p?.uid === userId)?.position;
  
  if (!userPosition) throw new Error('Joueur introuvable');
  if (game.currentPlayer !== userPosition) throw new Error('Pas votre tour');
  
  await updateDoc(gameRef, {
    [`players.${userPosition}.bid`]: bid,
    lastUpdate: serverTimestamp(),
  });
  
  // Passer au joueur suivant
  const positions = ['north', 'east', 'south', 'west'];
  const currentIndex = positions.indexOf(userPosition);
  const nextPosition = positions[(currentIndex + 1) % 4];
  
  // Vérifier si tous ont enchéri
  const updatedGame = await getDoc(gameRef);
  const state = updatedGame.data() as GameState;
  const allBidsMade = Object.values(state.players).every(p => p?.bid !== null);
  
  if (allBidsMade) {
    await updateDoc(gameRef, {
      phase: 'playing',
      currentPlayer: 'north',
      lastUpdate: serverTimestamp(),
    });
  } else {
    await updateDoc(gameRef, {
      currentPlayer: nextPosition,
      lastUpdate: serverTimestamp(),
    });
  }
}

// Jouer une carte
export async function playCard(gameId: string, userId: string, cardId: string): Promise<void> {
  const gameRef = doc(db, 'spadesGames', gameId);
  const gameSnap = await getDoc(gameRef);
  
  if (!gameSnap.exists()) throw new Error('Partie introuvable');
  
  const game = gameSnap.data() as GameState;
  const player = Object.values(game.players).find(p => p?.uid === userId);
  
  if (!player) throw new Error('Joueur introuvable');
  if (game.currentPlayer !== player.position) throw new Error('Pas votre tour');
  
  const card = player.hand.find(c => c.id === cardId);
  if (!card) throw new Error('Carte introuvable');
  
  // Retirer la carte de la main
  const newHand = player.hand.filter(c => c.id !== cardId);
  
  // Ajouter au pli en cours
  const newTrick = [...game.currentTrick, { position: player.position, card }];
  
  // Déterminer la couleur demandée
  let leadSuit = game.leadSuit;
  let spadeBroken = game.spadeBroken;
  
  if (newTrick.length === 1) {
    leadSuit = card.suit;
  }
  
  if (card.suit === '♠') {
    spadeBroken = true;
  }
  
  await updateDoc(gameRef, {
    [`players.${player.position}.hand`]: newHand,
    currentTrick: newTrick,
    leadSuit,
    spadeBroken,
    lastUpdate: serverTimestamp(),
  });
  
  // Si pli complet (4 cartes)
  if (newTrick.length === 4) {
    setTimeout(() => resolveTrick(gameId), 2000);
  } else {
    // Passer au joueur suivant
    const positions = ['north', 'east', 'south', 'west'];
    const currentIndex = positions.indexOf(player.position);
    const nextPosition = positions[(currentIndex + 1) % 4];
    
    await updateDoc(gameRef, {
      currentPlayer: nextPosition,
      lastUpdate: serverTimestamp(),
    });
  }
}

// Résoudre un pli
async function resolveTrick(gameId: string) {
  const gameRef = doc(db, 'spadesGames', gameId);
  const gameSnap = await getDoc(gameRef);
  
  if (!gameSnap.exists()) return;
  
  const game = gameSnap.data() as GameState;
  const trick = game.currentTrick;
  
  // Déterminer le gagnant
  let winningCard = trick[0];
  
  for (const play of trick) {
    if (play.card.suit === '♠' && winningCard.card.suit !== '♠') {
      winningCard = play;
    } else if (play.card.suit === winningCard.card.suit && play.card.numValue > winningCard.card.numValue) {
      winningCard = play;
    }
  }
  
  const winnerPosition = winningCard.position as 'north' | 'south' | 'east' | 'west';
  const winner = game.players[winnerPosition];
  
  if (!winner) return;
  
  // Incrémenter les plis gagnés
  await updateDoc(gameRef, {
    [`players.${winnerPosition}.tricksWon`]: (winner.tricksWon || 0) + 1,
    currentTrick: [],
    leadSuit: null,
    currentPlayer: winnerPosition,
    lastUpdate: serverTimestamp(),
  });
  
  // Vérifier si la manche est terminée (13 plis joués)
  const updatedGame = await getDoc(gameRef);
  const state = updatedGame.data() as GameState;
  
  const totalTricks = Object.values(state.players).reduce((sum, p) => sum + (p?.tricksWon || 0), 0);
  
  if (totalTricks === 13) {
    await endRound(gameId);
  }
}

// Fin de manche
async function endRound(gameId: string) {
  const gameRef = doc(db, 'spadesGames', gameId);
  const gameSnap = await getDoc(gameRef);
  
  if (!gameSnap.exists()) return;
  
  const game = gameSnap.data() as GameState;
  
  // Calculer les scores
  let nsScore = game.teams.northSouth.score;
  let nsBags = game.teams.northSouth.bags;
  let ewScore = game.teams.eastWest.score;
  let ewBags = game.teams.eastWest.bags;
  
  // Équipe Nord-Sud
  const nsBid = (game.players.north?.bid || 0) + (game.players.south?.bid || 0);
  const nsTricks = (game.players.north?.tricksWon || 0) + (game.players.south?.tricksWon || 0);
  
  if (nsTricks >= nsBid) {
    nsScore += nsBid * 10 + (nsTricks - nsBid);
    nsBags += (nsTricks - nsBid);
  } else {
    nsScore -= nsBid * 10;
  }
  
  // Équipe Est-Ouest
  const ewBid = (game.players.east?.bid || 0) + (game.players.west?.bid || 0);
  const ewTricks = (game.players.east?.tricksWon || 0) + (game.players.west?.tricksWon || 0);
  
  if (ewTricks >= ewBid) {
    ewScore += ewBid * 10 + (ewTricks - ewBid);
    ewBags += (ewTricks - ewBid);
  } else {
    ewScore -= ewBid * 10;
  }
  
  // Pénalité pour 10 bags
  if (nsBags >= 10) {
    nsScore -= 100;
    nsBags -= 10;
  }
  if (ewBags >= 10) {
    ewScore -= 100;
    ewBags -= 10;
  }
  
  // Vérifier victoire (500 points)
  let winner = null;
  let phase: 'roundEnd' | 'gameOver' = 'roundEnd';
  
  if (nsScore >= 500 || ewScore >= 500) {
    winner = nsScore > ewScore ? 'northSouth' : 'eastWest';
    phase = 'gameOver';
  }
  
  await updateDoc(gameRef, {
    'teams.northSouth.score': nsScore,
    'teams.northSouth.bags': nsBags,
    'teams.eastWest.score': ewScore,
    'teams.eastWest.bags': ewBags,
    phase,
    winner,
    lastUpdate: serverTimestamp(),
  });
}

// Démarrer la manche suivante
export async function startNextRound(gameId: string): Promise<void> {
  const gameRef = doc(db, 'spadesGames', gameId);
  const deck = createDeck();
  
  const hands = {
    north: deck.slice(0, 13),
    south: deck.slice(13, 26),
    east: deck.slice(26, 39),
    west: deck.slice(39, 52),
  };
  
  await updateDoc(gameRef, {
    'players.north.hand': hands.north,
    'players.north.bid': null,
    'players.north.tricksWon': 0,
    'players.south.hand': hands.south,
    'players.south.bid': null,
    'players.south.tricksWon': 0,
    'players.east.hand': hands.east,
    'players.east.bid': null,
    'players.east.tricksWon': 0,
    'players.west.hand': hands.west,
    'players.west.bid': null,
    'players.west.tricksWon': 0,
    phase: 'bidding',
    currentPlayer: 'north',
    currentTrick: [],
    leadSuit: null,
    spadeBroken: false,
    roundNumber: (await getDoc(gameRef)).data()?.roundNumber + 1,
    deck,
    lastUpdate: serverTimestamp(),
  });
}

// Écouter les changements d'une partie
export function listenToGame(gameId: string, callback: (game: GameState) => void) {
  const gameRef = doc(db, 'spadesGames', gameId);
  return onSnapshot(gameRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as GameState);
    }
  });
}
