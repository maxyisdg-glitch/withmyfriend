import { useState, useEffect } from 'react';
import { Users, RefreshCw, LogOut, Crown } from 'lucide-react';

const SpadesGame = () => {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [gameState, setGameState] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedId = localStorage.getItem('spadesPlayerId');
    const savedName = localStorage.getItem('spadesPlayerName');
    if (savedId && savedName) {
      setPlayerId(savedId);
      setPlayerName(savedName);
      loadGame();
    }
  }, []);

  useEffect(() => {
    if (playerId) {
      const interval = setInterval(loadGame, 2000);
      return () => clearInterval(interval);
    }
  }, [playerId]);

  const loadGame = async () => {
    try {
      const stored = localStorage.getItem('spades-game-state');
      if (stored) {
        setGameState(JSON.parse(stored));
      }
    } catch (error) {
      console.log('Chargement du jeu...');
    }
  };

  const saveGame = async (newState: any) => {
    try {
      localStorage.setItem('spades-game-state', JSON.stringify(newState));
      setGameState(newState);
      // Trigger storage event for other tabs/windows
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'spades-game-state',
        newValue: JSON.stringify(newState)
      }));
    } catch (error) {
      setMessage('Erreur lors de la sauvegarde');
    }
  };

  const joinGame = async () => {
    if (!nameInput.trim()) {
      setMessage('Entrez votre nom');
      return;
    }

    setLoading(true);
    const newPlayerId = `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      const stored = localStorage.getItem('spades-game-state');
      let currentGame = stored ? JSON.parse(stored) : null;

      if (!currentGame || currentGame.players.length === 4) {
        currentGame = createNewGame();
      }

      const newPlayer = {
        id: newPlayerId,
        name: nameInput.trim(),
        hand: [],
        tricks: 0,
        bid: null,
        position: currentGame.players.length
      };

      currentGame.players.push(newPlayer);
      
      if (currentGame.players.length === 4 && currentGame.phase === 'waiting') {
        dealCards(currentGame);
      }

      await saveGame(currentGame);
      
      setPlayerId(newPlayerId);
      setPlayerName(nameInput.trim());
      localStorage.setItem('spadesPlayerId', newPlayerId);
      localStorage.setItem('spadesPlayerName', nameInput.trim());
      setMessage(`Bienvenue ${nameInput.trim()} !`);
    } catch (error) {
      setMessage('Erreur lors de la connexion');
    }
    setLoading(false);
  };

  const createNewGame = () => {
    return {
      players: [],
      phase: 'waiting',
      currentTrick: [],
      currentPlayer: 0,
      leadSuit: null,
      round: 1,
      dealer: 0,
      spadesBroken: false,
      scores: { team1: 0, team2: 0 }
    };
  };

  const createDeck = () => {
    const suits = ['♠', '♥', '♦', '♣'];
    const suitNames = ['spades', 'hearts', 'diamonds', 'clubs'];
    const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    const deck: any[] = [];

    suits.forEach((suit, suitIndex) => {
      values.forEach((value, valueIndex) => {
        deck.push({
          suit: suitNames[suitIndex],
          suitSymbol: suit,
          value,
          numValue: valueIndex + 2,
          display: `${value}${suit}`,
          id: `${suitNames[suitIndex]}-${value}`
        });
      });
    });

    return shuffleDeck(deck);
  };

  const shuffleDeck = (deck: any[]) => {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const dealCards = (game: any) => {
    const deck = createDeck();
    game.players.forEach((player, index) => {
      player.hand = deck.slice(index * 13, (index + 1) * 13).sort((a, b) => {
        if (a.suit !== b.suit) {
          return ['spades', 'hearts', 'diamonds', 'clubs'].indexOf(a.suit) - 
                 ['spades', 'hearts', 'diamonds', 'clubs'].indexOf(b.suit);
        }
        return b.numValue - a.numValue;
      });
      player.tricks = 0;
      player.bid = null;
    });
    game.phase = 'bidding';
    game.currentPlayer = (game.dealer + 1) % 4;
    game.currentTrick = [];
    game.leadSuit = null;
    game.spadesBroken = false;
  };

  const placeBid = async (bid: number) => {
    if (!gameState || gameState.phase !== 'bidding') return;
    
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex !== gameState.currentPlayer) return;

    const newState = { ...gameState };
    newState.players[playerIndex].bid = bid;
    newState.currentPlayer = (newState.currentPlayer + 1) % 4;

    if (newState.players.every(p => p.bid !== null)) {
      newState.phase = 'playing';
      newState.currentPlayer = (newState.dealer + 1) % 4;
    }

    await saveGame(newState);
    setMessage(`Vous avez misé ${bid} plis`);
  };

  const playCard = async (card: any) => {
    if (!gameState || gameState.phase !== 'playing') return;
    
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex !== gameState.currentPlayer) {
      setMessage('Ce n\'est pas votre tour');
      return;
    }

    const player = gameState.players[playerIndex];
    
    if (!isValidPlay(card, player.hand, gameState)) {
      setMessage('Coup invalide');
      return;
    }

    const newState = { ...gameState };
    newState.players[playerIndex].hand = player.hand.filter(c => c.id !== card.id);
    newState.currentTrick.push({ card, playerId: playerIndex });
    
    if (newState.currentTrick.length === 1) {
      newState.leadSuit = card.suit;
    }

    if (card.suit === 'spades') {
      newState.spadesBroken = true;
    }

    if (newState.currentTrick.length === 4) {
      setTimeout(() => resolveTrick(newState), 2000);
    } else {
      newState.currentPlayer = (newState.currentPlayer + 1) % 4;
    }

    await saveGame(newState);
  };

  const isValidPlay = (card: any, hand: any[], game: any) => {
    if (game.currentTrick.length === 0) {
      if (card.suit !== 'spades' || game.spadesBroken) return true;
      return hand.every(c => c.suit === 'spades');
    }

    const leadSuit = game.leadSuit;
    const hasSuit = hand.some(c => c.suit === leadSuit);
    
    if (hasSuit) return card.suit === leadSuit;
    return true;
  };

  const resolveTrick = async (game: any) => {
    const trick = game.currentTrick;
    const leadSuit = game.leadSuit;
    
    let winningPlay = trick[0];
    trick.forEach(play => {
      const isSpadeTrump = play.card.suit === 'spades' && winningPlay.card.suit !== 'spades';
      const sameHigherCard = play.card.suit === winningPlay.card.suit && 
                            play.card.numValue > winningPlay.card.numValue;
      
      if (isSpadeTrump || sameHigherCard) {
        winningPlay = play;
      }
    });

    game.players[winningPlay.playerId].tricks++;
    game.currentPlayer = winningPlay.playerId;
    game.currentTrick = [];
    game.leadSuit = null;

    if (game.players.every(p => p.hand.length === 0)) {
      calculateScores(game);
      game.round++;
      game.dealer = (game.dealer + 1) % 4;
      dealCards(game);
    }

    await saveGame(game);
  };

  const calculateScores = (game: any) => {
    [0, 2].forEach(teamStart => {
      const team = [game.players[teamStart], game.players[teamStart + 2]];
      const totalBid = team[0].bid + team[1].bid;
      const totalTricks = team[0].tricks + team[1].tricks;
      const teamKey = teamStart === 0 ? 'team1' : 'team2';

      if (totalTricks >= totalBid) {
        game.scores[teamKey] += totalBid * 10 + (totalTricks - totalBid);
      } else {
        game.scores[teamKey] -= totalBid * 10;
      }
    });
  };

  const leaveGame = async () => {
    try {
      const stored = localStorage.getItem('spades-game-state');
      if (stored) {
        const currentGame = JSON.parse(stored);
        currentGame.players = currentGame.players.filter(p => p.id !== playerId);
        
        if (currentGame.players.length === 0) {
          localStorage.removeItem('spades-game-state');
        } else {
          await saveGame(currentGame);
        }
      }
    } catch (error) {
      console.log('Erreur lors de la déconnexion');
    }
    
    localStorage.removeItem('spadesPlayerId');
    localStorage.removeItem('spadesPlayerName');
    setPlayerId(null);
    setPlayerName('');
    setGameState(null);
  };

  const resetGame = async () => {
    const newGame = createNewGame();
    if (gameState && gameState.players) {
      newGame.players = gameState.players.map(p => ({
        ...p,
        hand: [],
        tricks: 0,
        bid: null
      }));
      if (newGame.players.length === 4) {
        dealCards(newGame);
      }
    }
    await saveGame(newGame);
  };

  const Card = ({ card, onClick, small = false }: any) => {
    const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
    const size = small ? 'w-12 h-16 text-xs' : 'w-16 h-24 text-sm';
    
    return (
      <div
        onClick={onClick}
        className={`${size} bg-white rounded border-2 ${
          selectedCard?.id === card.id ? 'border-blue-500 -translate-y-2' : 'border-gray-400'
        } shadow-md flex flex-col justify-between p-1 transition-all duration-200 ${
          onClick ? 'cursor-pointer hover:scale-105 hover:shadow-lg' : ''
        }`}
      >
        <div className={`font-bold ${isRed ? 'text-red-600' : 'text-black'} text-center`}>
          {card.value}
        </div>
        <div className={`text-2xl ${isRed ? 'text-red-600' : 'text-black'} text-center`}>
          {card.suitSymbol}
        </div>
        <div className={`font-bold ${isRed ? 'text-red-600' : 'text-black'} text-center rotate-180`}>
          {card.value}
        </div>
      </div>
    );
  };

  if (!playerId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <Crown className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Jeu de Pique</h1>
            <p className="text-gray-600">Multijoueur en ligne - 4 joueurs</p>
          </div>
          
          <div className="space-y-4">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Entrez votre nom"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
              onKeyPress={(e) => e.key === 'Enter' && joinGame()}
            />
            
            <button
              onClick={joinGame}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Connexion...' : 'Rejoindre la partie'}
            </button>
            
            {message && (
              <div className="text-center text-sm text-red-600">{message}</div>
            )}
          </div>

          <div className="mt-6 text-xs text-gray-500 space-y-1">
            <p>🎯 Jeu en équipe (2 vs 2)</p>
            <p>🃏 Misez et remportez des plis</p>
            <p>♠️ Les Piques sont atouts</p>
            <p>👥 Ouvrez plusieurs onglets pour jouer en local</p>
          </div>
        </div>
      </div>
    );
  }

  if (!gameState || gameState.players.length < 4) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full text-center">
          <Users className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Salle d'attente</h2>
          <p className="text-gray-600 mb-6">
            {gameState ? gameState.players.length : 0} / 4 joueurs
          </p>
          
          <div className="space-y-2 mb-6">
            {gameState?.players.map((player, i) => (
              <div key={player.id} className="bg-green-50 p-3 rounded-lg flex items-center justify-between">
                <span className="font-semibold">{player.name}</span>
                {i % 2 === 0 ? (
                  <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded">Équipe 1</span>
                ) : (
                  <span className="text-xs bg-red-500 text-white px-2 py-1 rounded">Équipe 2</span>
                )}
              </div>
            ))}
          </div>
          
          <button
            onClick={leaveGame}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Quitter
          </button>
        </div>
      </div>
    );
  }

  const currentPlayer = gameState.players.find(p => p.id === playerId);
  const myIndex = gameState.players.findIndex(p => p.id === playerId);
  const isMyTurn = gameState.currentPlayer === myIndex;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-950 p-4">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="bg-white/10 backdrop-blur rounded-lg p-4 mb-4 flex justify-between items-center">
          <div className="text-white">
            <div className="text-xl font-bold">{playerName}</div>
            <div className="text-sm">Manche {gameState.round}</div>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-blue-500 px-4 py-2 rounded-lg text-white text-center">
              <div className="text-xs">Équipe 1</div>
              <div className="text-xl font-bold">{gameState.scores.team1}</div>
            </div>
            <div className="bg-red-500 px-4 py-2 rounded-lg text-white text-center">
              <div className="text-xs">Équipe 2</div>
              <div className="text-xl font-bold">{gameState.scores.team2}</div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={resetGame}
              className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-lg transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              onClick={leaveGame}
              className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Phase de mise */}
        {gameState.phase === 'bidding' && (
          <div className="bg-white/10 backdrop-blur rounded-lg p-6 mb-4">
            <h3 className="text-white text-xl font-bold mb-4 text-center">Phase de mise</h3>
            <div className="flex flex-wrap justify-center gap-4 mb-4">
              {gameState.players.map((p, i) => (
                <div key={p.id} className="bg-white/20 px-4 py-2 rounded-lg text-white">
                  {p.name}: {p.bid !== null ? `${p.bid} plis` : '...'}
                </div>
              ))}
            </div>
            
            {isMyTurn && currentPlayer.bid === null && (
              <div className="flex justify-center gap-2 flex-wrap">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(bid => (
                  <button
                    key={bid}
                    onClick={() => placeBid(bid)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                  >
                    {bid}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Table de jeu */}
        <div className="bg-green-700 rounded-xl p-8 mb-4 min-h-96 relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="grid grid-cols-2 gap-16">
              {gameState.currentTrick.map((play, i) => (
                <div key={i} className="text-center">
                  <div className="text-white text-sm mb-2">{gameState.players[play.playerId].name}</div>
                  <Card card={play.card} />
                </div>
              ))}
            </div>
          </div>
          
          {gameState.leadSuit && (
            <div className="absolute top-4 left-4 bg-white/20 backdrop-blur px-4 py-2 rounded-lg text-white">
              Couleur demandée: {gameState.leadSuit === 'spades' ? '♠' : gameState.leadSuit === 'hearts' ? '♥' : gameState.leadSuit === 'diamonds' ? '♦' : '♣'}
            </div>
          )}
          
          {isMyTurn && (
            <div className="absolute top-4 right-4 bg-yellow-500 px-4 py-2 rounded-lg text-white font-bold animate-pulse">
              Votre tour !
            </div>
          )}
        </div>

        {/* Informations des joueurs */}
        <div className="bg-white/10 backdrop-blur rounded-lg p-4 mb-4">
          <div className="grid grid-cols-4 gap-4">
            {gameState.players.map((p, i) => (
              <div key={p.id} className={`p-3 rounded-lg ${i === myIndex ? 'bg-blue-500' : 'bg-white/20'}`}>
                <div className="text-white font-bold">{p.name}</div>
                <div className="text-white text-sm">Plis: {p.tricks}</div>
                <div className="text-white text-sm">Mise: {p.bid}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Main du joueur */}
        <div className="bg-white/10 backdrop-blur rounded-lg p-6">
          <h3 className="text-white text-lg font-bold mb-4">Votre main ({currentPlayer.hand.length} cartes)</h3>
          <div className="flex justify-center gap-2 flex-wrap">
            {currentPlayer.hand.map(card => (
              <Card
                key={card.id}
                card={card}
                onClick={gameState.phase === 'playing' && isMyTurn ? () => playCard(card) : null}
              />
            ))}
          </div>
        </div>

        {message && (
          <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg animate-pulse">
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default SpadesGame;
