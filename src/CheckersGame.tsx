import React, { useState, useEffect } from 'react';
import io, { Socket } from 'socket.io-client';
import { Crown, Users, Trophy, ArrowLeft, Copy, UserPlus, Eye, Check, X, Send, MessageSquare } from 'lucide-react';

interface CheckerPiece {
  color: 'red' | 'black';
  isKing: boolean;
}

interface Move {
  row: number;
  col: number;
  isCapture: boolean;
  capturedPiece?: { row: number; col: number };
}

interface Player {
  oderId: string;
  name: string;
}

interface Spectator {
  oderId: string;
  name: string;
  confirmed: boolean;
}

interface GameState {
  gameId: string;
  board: (CheckerPiece | null)[][];
  currentPlayer: 'red' | 'black';
  players: {
    red: Player | null;
    black: Player | null;
  };
  spectators: Spectator[];
  gameStarted: boolean;
  gameOver: boolean;
  winner: 'red' | 'black' | null;
  capturedPieces: { red: number; black: number };
  mustContinueCapture: boolean;
  continueCaptureFrom: { row: number; col: number } | null;
}

interface ChatMessage {
  from: string;
  message: string;
  isSpectator: boolean;
}

interface Invitation {
  gameId: string;
  fromId: string;
  fromName: string;
  asSpectator: boolean;
}

interface CheckersGameProps {
  onBack?: () => void;
}

const CheckersGame: React.FC<CheckersGameProps> = ({ onBack }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [myOderId, setMyOderId] = useState<string>('');
  const [myName, setMyName] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>('');
  
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [myColor, setMyColor] = useState<'red' | 'black' | null>(null);
  const [isSpectator, setIsSpectator] = useState(false);
  const [selectedPiece, setSelectedPiece] = useState<{ row: number; col: number } | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<Move[]>([]);
  
  const [screen, setScreen] = useState<'register' | 'menu' | 'lobby' | 'game'>('register');
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string>('');
  
  const [inviteInput, setInviteInput] = useState<string>('');
  const [pendingInvitation, setPendingInvitation] = useState<Invitation | null>(null);
  const [searchResult, setSearchResult] = useState<{ found: boolean; name?: string } | null>(null);
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>('');
  const [showChat, setShowChat] = useState(false);
  const [demoActive, setDemoActive] = useState(false);

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    
    newSocket.on('connect', () => {
      setConnected(true);
      console.log('✅ Connecté au serveur');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      setError('Connexion perdue');
    });

    newSocket.on('gameInvitation', (invitation: Invitation) => {
      setPendingInvitation(invitation);
    });

    newSocket.on('playerJoined', ({ name, color, gameState: state }: any) => {
      setMessage(`${name} a rejoint (${color === 'red' ? 'Rouge' : 'Noir'})`);
      setGameState(state);
      setTimeout(() => setMessage(''), 3000);
    });

    newSocket.on('spectatorJoined', ({ name, spectators }: any) => {
      setMessage(`👁️ ${name} regarde la partie`);
      if (gameState) {
        setGameState(prev => prev ? { ...prev, spectators } : null);
      }
      setTimeout(() => setMessage(''), 3000);
    });

    newSocket.on('gameStarted', (state: GameState) => {
      setGameState(state);
      setScreen('game');
      setMessage('🎮 La partie commence ! Rouge joue en premier.');
      setTimeout(() => setMessage(''), 3000);
    });

    newSocket.on('pieceSelected', ({ row, col, possibleMoves: moves }: any) => {
      setSelectedPiece({ row, col });
      setPossibleMoves(moves);
    });

    newSocket.on('pieceDeselected', () => {
      setSelectedPiece(null);
      setPossibleMoves([]);
    });

    newSocket.on('gameUpdate', ({ gameState: state, continueCapture, possibleCaptures }: any) => {
      setGameState(state);
      
      if (continueCapture && possibleCaptures) {
        setMessage('🔥 Capture multiple ! Continuez à capturer.');
        setPossibleMoves(possibleCaptures);
        if (state.continueCaptureFrom) {
          setSelectedPiece(state.continueCaptureFrom);
        }
      } else {
        setSelectedPiece(null);
        setPossibleMoves([]);
      }
    });

    newSocket.on('gameEnded', ({ winner, winnerName, reason }: any) => {
      if (reason === 'abandon') {
        setMessage(`🏳️ ${winnerName || winner} gagne par abandon !`);
      } else {
        setMessage(`🏆 ${winnerName || winner} a gagné la partie !`);
      }
    });

    newSocket.on('moveError', ({ error: err }: any) => {
      setError(err);
      setTimeout(() => setError(''), 3000);
    });

    newSocket.on('playerLeft', ({ name }: any) => {
      setMessage(`${name} a quitté la partie`);
    });

    newSocket.on('chatMessage', (msg: ChatMessage) => {
      setChatMessages(prev => [...prev, msg]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const register = () => {
    if (!nameInput.trim()) {
      setError('Entrez votre nom');
      return;
    }
    socket?.emit('register', nameInput.trim(), (response: any) => {
      if (response.success) {
        setMyName(response.name);
        setMyOderId(response.oderId);
        setScreen('menu');
        setMessage(`Bienvenue ${response.name} ! Votre ID: ${response.oderId}`);
      }
    });
  };

  const createGame = () => {
    socket?.emit('createGame', (response: any) => {
      if (response.success) {
        setGameState(response.gameState);
        setMyColor(response.playerColor);
        setScreen('lobby');
        setMessage(`Partie créée ! Code: ${response.gameId}`);
      } else {
        setError(response.error);
      }
    });
  };

  const joinGame = (gameId: string, asSpectator: boolean = false) => {
    socket?.emit('joinGame', { gameId, asSpectator }, (response: any) => {
      if (response.success) {
        setGameState(response.gameState);
        if (response.role === 'player') {
          setMyColor(response.playerColor);
          setIsSpectator(false);
        } else {
          setIsSpectator(true);
        }
        if (response.gameState.gameStarted) {
          setScreen('game');
        } else {
          setScreen('lobby');
        }
      } else {
        setError(response.error);
      }
    });
  };

  const searchUser = () => {
    if (!inviteInput.trim()) return;
    socket?.emit('searchUser', inviteInput.trim(), (response: any) => {
      setSearchResult(response);
      if (!response.found) {
        setError('Utilisateur non trouvé');
        setTimeout(() => setError(''), 3000);
      }
    });
  };

  const invitePlayer = (asSpectator: boolean = false) => {
    if (!gameState || !searchResult?.found) return;
    const event = asSpectator ? 'inviteSpectator' : 'invitePlayer';
    socket?.emit(event, { oderId: inviteInput.trim(), gameId: gameState.gameId }, (response: any) => {
      if (response.success) {
        setMessage(`✅ Invitation envoyée !`);
        setInviteInput('');
        setSearchResult(null);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setError(response.error);
      }
    });
  };

  const respondToInvitation = (accept: boolean) => {
    if (!pendingInvitation) return;
    if (accept) {
      joinGame(pendingInvitation.gameId, pendingInvitation.asSpectator);
    }
    setPendingInvitation(null);
  };

  const handleSquareClick = (row: number, col: number) => {
    if (!gameState || gameState.gameOver || isSpectator) return;
    if (gameState.currentPlayer !== myColor) {
      setError("❌ Ce n'est pas votre tour");
      setTimeout(() => setError(''), 2000);
      return;
    }

    const piece = gameState.board[row][col];

    if (selectedPiece) {
      const isValidMove = possibleMoves.some(m => m.row === row && m.col === col);
      if (isValidMove) {
        socket?.emit('movePiece', {
          fromRow: selectedPiece.row,
          fromCol: selectedPiece.col,
          toRow: row,
          toCol: col
        });
      } else if (piece && piece.color === myColor) {
        socket?.emit('selectPiece', { row, col });
      } else {
        socket?.emit('deselectPiece');
      }
    } else if (piece && piece.color === myColor) {
      socket?.emit('selectPiece', { row, col });
    }
  };

  const startDemo = () => {
    socket?.emit('startDemo', (response: any) => {
      if (response.success) {
        setDemoActive(true);
        setMessage('🤖 Mode démo activé !');
        setTimeout(() => setMessage(''), 3000);
      }
    });
  };

  const stopDemo = () => {
    socket?.emit('stopDemo', (response: any) => {
      if (response.success) {
        setDemoActive(false);
        setMessage('Mode démo désactivé');
        setTimeout(() => setMessage(''), 3000);
      }
    });
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    socket?.emit('chatMessage', chatInput.trim());
    setChatInput('');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setMessage('📋 Copié !');
    setTimeout(() => setMessage(''), 2000);
  };

  const isPossibleMove = (row: number, col: number): boolean => {
    return possibleMoves.some(m => m.row === row && m.col === col);
  };

  const isCapture = (row: number, col: number): boolean => {
    const move = possibleMoves.find(m => m.row === row && m.col === col);
    return move?.isCapture || false;
  };

  const Piece: React.FC<{ piece: CheckerPiece | null }> = ({ piece }) => {
    if (!piece) return null;
    return (
      <div className={`w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center shadow-lg transform transition-transform hover:scale-110 ${
        piece.color === 'red' 
          ? 'bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-900' 
          : 'bg-gradient-to-br from-gray-700 to-gray-900 border-2 border-black'
      }`}>
        {piece.isKing && <Crown className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-yellow-400" />}
      </div>
    );
  };

  // Écran d'enregistrement
  if (screen === 'register') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 to-amber-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          {onBack && (
            <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4">
              <ArrowLeft className="w-5 h-5" /> Retour
            </button>
          )}
          
          <div className="text-center mb-6">
            <Trophy className="w-16 h-16 text-amber-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Jeu de Dames</h1>
            <p className="text-gray-600">Multijoueur • Invitation par ID • Spectateurs</p>
          </div>
          
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Entrez votre pseudo"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl mb-4 focus:border-amber-500 focus:outline-none"
            onKeyPress={(e) => e.key === 'Enter' && register()}
          />
          
          <button
            onClick={register}
            disabled={!connected}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50"
          >
            {connected ? 'Commencer' : 'Connexion...'}
          </button>
          
          {error && <p className="text-red-500 text-center mt-4 text-sm">{error}</p>}
        </div>

        {pendingInvitation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
              <h3 className="text-xl font-bold mb-4">📨 Invitation reçue !</h3>
              <p className="mb-4">
                <strong>{pendingInvitation.fromName}</strong> vous invite à 
                {pendingInvitation.asSpectator ? ' regarder' : ' jouer'} une partie.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => respondToInvitation(true)}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" /> Accepter
                </button>
                <button
                  onClick={() => respondToInvitation(false)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" /> Refuser
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Menu principal
  if (screen === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 to-amber-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Bonjour, {myName} ! 👋</h1>
            <div className="flex items-center justify-center gap-2 mt-3 bg-amber-50 p-3 rounded-lg">
              <span className="text-sm text-gray-600">Votre ID:</span>
              <code className="bg-white px-3 py-1 rounded font-mono text-amber-600 font-bold">{myOderId}</code>
              <button onClick={() => copyToClipboard(myOderId)} className="text-amber-600 hover:text-amber-700">
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">Partagez cet ID pour être invité</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={createGame}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-3"
            >
              <Trophy className="w-6 h-6" />
              Créer une nouvelle partie
            </button>

            <div className="border-t pt-3">
              <p className="text-sm text-gray-600 mb-2">Rejoindre une partie existante:</p>
              <input
                type="text"
                value={inviteInput}
                onChange={(e) => setInviteInput(e.target.value.toUpperCase())}
                placeholder="Code partie (ex: GABC123)"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-amber-500 focus:outline-none font-mono text-center text-lg"
              />
            </div>

            <button
              onClick={() => joinGame(inviteInput)}
              disabled={!inviteInput}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Users className="w-5 h-5" />
              Rejoindre comme joueur
            </button>

            <button
              onClick={() => joinGame(inviteInput, true)}
              disabled={!inviteInput}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Eye className="w-5 h-5" />
              Rejoindre comme spectateur
            </button>
          </div>

          {message && <p className="text-green-600 text-center mt-4 text-sm">{message}</p>}
          {error && <p className="text-red-500 text-center mt-4 text-sm">{error}</p>}

          {onBack && (
            <button onClick={onBack} className="w-full mt-6 text-gray-500 hover:text-gray-700 text-sm">
              ← Retour aux jeux
            </button>
          )}
        </div>

        {pendingInvitation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
              <h3 className="text-xl font-bold mb-4">📨 Invitation reçue !</h3>
              <p className="mb-4">
                <strong>{pendingInvitation.fromName}</strong> vous invite à 
                {pendingInvitation.asSpectator ? ' regarder' : ' jouer'} une partie.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => respondToInvitation(true)}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" /> Accepter
                </button>
                <button
                  onClick={() => respondToInvitation(false)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" /> Refuser
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Lobby
  if (screen === 'lobby' && gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 to-amber-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full">
          <h2 className="text-2xl font-bold text-center mb-6">🎮 Salle d'attente</h2>
          
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-4 mb-6 text-center">
            <p className="text-sm text-gray-600 mb-2">Code de la partie</p>
            <div className="flex items-center justify-center gap-2">
              <code className="text-3xl font-bold font-mono text-amber-600">{gameState.gameId}</code>
              <button 
                onClick={() => copyToClipboard(gameState.gameId)}
                className="p-2 hover:bg-amber-100 rounded-lg transition-colors"
              >
                <Copy className="w-5 h-5 text-amber-600" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">Partagez ce code pour inviter</p>
          </div>

          <div className="space-y-3 mb-6">
            <h3 className="font-semibold text-gray-700">Joueurs</h3>
            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border-2 border-red-100">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-full shadow-lg"></div>
              <div className="flex-1">
                <span className="font-medium">{gameState.players.red?.name || '⏳ En attente...'}</span>
                {gameState.players.red?.oderId === myOderId && <span className="ml-2 text-xs bg-amber-200 px-2 py-1 rounded">Vous</span>}
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-100 rounded-xl border-2 border-gray-200">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full shadow-lg"></div>
              <div className="flex-1">
                <span className="font-medium">{gameState.players.black?.name || '⏳ En attente...'}</span>
                {gameState.players.black?.oderId === myOderId && <span className="ml-2 text-xs bg-amber-200 px-2 py-1 rounded">Vous</span>}
              </div>
            </div>
          </div>

          {!isSpectator && !gameState.players.black && (
            <div className="mb-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                Inviter un joueur par ID
              </h3>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={inviteInput}
                  onChange={(e) => {
                    setInviteInput(e.target.value.toUpperCase());
                    setSearchResult(null);
                  }}
                  placeholder="ID (ex: UABC123)"
                  className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg font-mono focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={searchUser}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  🔍
                </button>
              </div>
              
              {searchResult?.found && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 mb-2">✅ Utilisateur: <strong>{searchResult.name}</strong></p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => invitePlayer(false)}
                      className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm flex items-center justify-center gap-1"
                    >
                      <Users className="w-4 h-4" /> Inviter
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {gameState.spectators.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Spectateurs ({gameState.spectators.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {gameState.spectators.map((s, i) => (
                  <span key={i} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bouton Mode Démo */}
          {!isSpectator && (
            <div className="mb-6 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-4">
              <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                🤖 Mode Démonstration
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Activez le bot pour voir une partie démo et apprendre les règles !
              </p>
              {!demoActive ? (
                <button
                  onClick={startDemo}
                  className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 font-bold flex items-center justify-center gap-2"
                >
                  🎮 Lancer la démo
                </button>
              ) : (
                <button
                  onClick={stopDemo}
                  className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-bold flex items-center justify-center gap-2"
                >
                  ⏹️ Arrêter la démo
                </button>
              )}
            </div>
          )}

          {message && <p className="text-green-600 text-center mb-4 text-sm">{message}</p>}
          {error && <p className="text-red-500 text-center mb-4 text-sm">{error}</p>}

          <button
            onClick={() => {
              socket?.emit('leaveGame');
              setGameState(null);
              setScreen('menu');
            }}
            className="w-full text-gray-500 hover:text-gray-700 py-2"
          >
            ← Quitter la salle
          </button>
        </div>
      </div>
    );
  }

  // Jeu en cours
  if (screen === 'game' && gameState) {
    const opponent = myColor === 'red' ? gameState.players.black : gameState.players.red;
    const myPlayer = myColor === 'red' ? gameState.players.red : gameState.players.black;

    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 to-amber-950 p-2 md:p-4 lg:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => {
                socket?.emit('leaveGame');
                setGameState(null);
                setScreen('menu');
                if (onBack) onBack();
              }}
              className="flex items-center gap-2 text-white hover:text-amber-200 text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Quitter
            </button>
            <div className="text-white text-xs md:text-sm">
              <code className="bg-white/20 px-2 py-1 rounded">{gameState.gameId}</code>
            </div>
            <button
              onClick={() => setShowChat(!showChat)}
              className="flex items-center gap-2 text-white hover:text-amber-200 relative"
            >
              <MessageSquare className="w-5 h-5" />
              {chatMessages.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 rounded-full">{chatMessages.length}</span>
              )}
            </button>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-xl p-3 md:p-4 mb-3 flex justify-between items-center text-sm md:text-base">
            <div className="text-white">
              <div className="text-xs opacity-70">{isSpectator ? '👁️ Spectateur' : 'Vous'}</div>
              <div className="font-bold flex items-center gap-2">
                {myPlayer?.name || myName}
                {!isSpectator && <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full ${myColor === 'red' ? 'bg-red-500' : 'bg-gray-800'} ring-2 ring-white`}></div>}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-white/70">Tour de</div>
              <div className={`font-bold text-base md:text-lg ${
                gameState.currentPlayer === myColor && !isSpectator ? 'text-green-400' : 'text-white'
              }`}>
                {gameState.currentPlayer === 'red' ? '🔴' : '⚫'}
              </div>
            </div>
            
            <div className="text-white text-right">
              <div className="text-xs opacity-70">Adversaire</div>
              <div className="font-bold flex items-center gap-2 justify-end">
                <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full ${myColor === 'red' ? 'bg-gray-800' : 'bg-red-500'} ring-2 ring-white`}></div>
                {opponent?.name || '...'}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4 md:gap-8 mb-3 text-white text-xs md:text-sm">
            <div>Capturés: <span className="font-bold">🔴 {gameState.capturedPieces.red}</span></div>
            <div><span className="font-bold">⚫ {gameState.capturedPieces.black}</span></div>
          </div>

          {gameState.spectators.length > 0 && (
            <div className="text-center mb-3">
              <span className="text-white/70 text-xs">
                <Eye className="w-3 h-3 inline mr-1" />
                {gameState.spectators.length} spectateur(s)
              </span>
            </div>
          )}

          <div className="flex justify-center">
            <div className="bg-amber-800 p-1 md:p-2 lg:p-4 rounded-xl md:rounded-2xl shadow-2xl">
              <div className="grid grid-cols-8 gap-0">
                {gameState.board.map((row, rowIndex) => (
                  row.map((piece, colIndex) => {
                    const isDark = (rowIndex + colIndex) % 2 === 1;
                    const isSelected = selectedPiece?.row === rowIndex && selectedPiece?.col === colIndex;
                    const isPossible = isPossibleMove(rowIndex, colIndex);
                    const isCaptureMove = isCapture(rowIndex, colIndex);
                    
                    return (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        onClick={() => handleSquareClick(rowIndex, colIndex)}
                        className={`
                          w-8 h-8 md:w-12 md:h-12 lg:w-14 lg:h-14 flex items-center justify-center cursor-pointer transition-all
                          ${isDark ? 'bg-amber-900' : 'bg-amber-100'}
                          ${isSelected ? 'ring-2 md:ring-4 ring-blue-500 ring-inset' : ''}
                          ${isPossible ? (isCaptureMove ? 'ring-2 md:ring-4 ring-red-500 animate-pulse' : 'ring-2 md:ring-4 ring-green-500 animate-pulse') : ''}
                          hover:brightness-110
                        `}
                      >
                        <Piece piece={piece} />
                      </div>
                    );
                  })
                ))}
              </div>
            </div>
          </div>

          {(message || error) && (
            <div className={`mt-3 text-center p-2 md:p-3 rounded-xl font-bold text-sm md:text-base ${
              error ? 'bg-red-500' : gameState.gameOver ? 'bg-yellow-500' : 'bg-blue-500'
            } text-white`}>
              {error || message}
            </div>
          )}

          {gameState.gameOver && (
            <button
              onClick={() => {
                socket?.emit('leaveGame');
                setGameState(null);
                setMyColor(null);
                setScreen('menu');
              }}
              className="mt-3 w-full bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 rounded-xl"
            >
              Nouvelle partie
            </button>
          )}
        </div>

        {showChat && (
          <div className="fixed bottom-4 right-4 w-72 md:w-80 bg-white rounded-xl shadow-2xl overflow-hidden z-50">
            <div className="bg-amber-600 text-white p-3 flex justify-between items-center">
              <span className="font-bold">💬 Chat</span>
              <button onClick={() => setShowChat(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="h-48 md:h-64 overflow-y-auto p-3 space-y-2 bg-gray-50">
              {chatMessages.length === 0 ? (
                <p className="text-gray-400 text-sm text-center mt-10">Aucun message</p>
              ) : (
                chatMessages.map((msg, i) => (
                  <div key={i} className={`text-sm ${msg.isSpectator ? 'text-blue-600' : 'text-gray-800'}`}>
                    <strong>{msg.from}:</strong> {msg.message}
                  </div>
                ))
              )}
            </div>
            <div className="p-3 border-t bg-white flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Message..."
                className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-amber-500"
                onKeyPress={(e) => e.key === 'Enter' && sendChat()}
              />
              <button onClick={sendChat} className="p-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default CheckersGame;
