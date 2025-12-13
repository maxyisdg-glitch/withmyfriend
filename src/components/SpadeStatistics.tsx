/**
 * Composant pour afficher les statistiques des joueurs dans le jeu de Pique
 */
import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase.config';

interface PlayerStats {
  uid: string;
  displayName: string;
  gamesPlayed: number;
  gamesWon: number;
  totalBids: number;
  successfulBids: number;
  bags: number;
  totalScore: number;
  highestScore: number;
  averageBidAccuracy: number;
  winRate: number;
  lastPlayed: Date;
}

export const SpadeStatistics: React.FC<{ userId: string; displayName: string }> = ({ userId, displayName }) => {
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState<PlayerStats[]>([]);

  useEffect(() => {
    loadPlayerStats();
    loadLeaderboard();
  }, [userId]);

  const loadPlayerStats = async () => {
    try {
      const statsRef = collection(db, 'spadesStats');
      const q = query(statsRef, where('uid', '==', userId), limit(1));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const data = snapshot.docs[0].data();
        setStats({
          uid: userId,
          displayName,
          gamesPlayed: data.gamesPlayed || 0,
          gamesWon: data.gamesWon || 0,
          totalBids: data.totalBids || 0,
          successfulBids: data.successfulBids || 0,
          bags: data.bags || 0,
          totalScore: data.totalScore || 0,
          highestScore: data.highestScore || 0,
          averageBidAccuracy: data.totalBids > 0 ? (data.successfulBids / data.totalBids) * 100 : 0,
          winRate: data.gamesPlayed > 0 ? (data.gamesWon / data.gamesPlayed) * 100 : 0,
          lastPlayed: data.lastPlayed?.toDate() || new Date(),
        });
      } else {
        // Créer de nouvelles stats pour ce joueur
        const newStats: PlayerStats = {
          uid: userId,
          displayName,
          gamesPlayed: 0,
          gamesWon: 0,
          totalBids: 0,
          successfulBids: 0,
          bags: 0,
          totalScore: 0,
          highestScore: 0,
          averageBidAccuracy: 0,
          winRate: 0,
          lastPlayed: new Date(),
        };
        setStats(newStats);
        await addDoc(statsRef, { ...newStats, lastPlayed: new Date() });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const statsRef = collection(db, 'spadesStats');
      const q = query(statsRef, orderBy('gamesWon', 'desc'), limit(10));
      const snapshot = await getDocs(q);

      const leaders = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          uid: data.uid,
          displayName: data.displayName,
          gamesPlayed: data.gamesPlayed || 0,
          gamesWon: data.gamesWon || 0,
          totalBids: data.totalBids || 0,
          successfulBids: data.successfulBids || 0,
          bags: data.bags || 0,
          totalScore: data.totalScore || 0,
          highestScore: data.highestScore || 0,
          averageBidAccuracy: data.totalBids > 0 ? (data.successfulBids / data.totalBids) * 100 : 0,
          winRate: data.gamesPlayed > 0 ? (data.gamesWon / data.gamesPlayed) * 100 : 0,
          lastPlayed: data.lastPlayed?.toDate() || new Date(),
        };
      });

      setLeaderboard(leaders);
    } catch (error) {
      console.error('Erreur lors du chargement du classement:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="loading-spinner w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-white rounded-lg shadow-lg">
      {/* Stats personnelles */}
      <div className="border-b pb-4">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">Mes Statistiques</h3>
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg fade-in">
              <div className="text-3xl font-bold text-blue-600">{stats.gamesPlayed}</div>
              <div className="text-sm text-gray-600">Parties jouées</div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="text-3xl font-bold text-green-600">{stats.gamesWon}</div>
              <div className="text-sm text-gray-600">Victoires</div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="text-3xl font-bold text-purple-600">{stats.winRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600">Taux de victoire</div>
            </div>
            
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="text-3xl font-bold text-yellow-600">{stats.averageBidAccuracy.toFixed(1)}%</div>
              <div className="text-sm text-gray-600">Précision des enchères</div>
            </div>
            
            <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg fade-in" style={{ animationDelay: '0.4s' }}>
              <div className="text-3xl font-bold text-red-600">{stats.bags}</div>
              <div className="text-sm text-gray-600">Bags totaux</div>
            </div>
            
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-lg fade-in" style={{ animationDelay: '0.5s' }}>
              <div className="text-3xl font-bold text-indigo-600">{stats.highestScore}</div>
              <div className="text-sm text-gray-600">Score le plus élevé</div>
            </div>
            
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg fade-in" style={{ animationDelay: '0.6s' }}>
              <div className="text-3xl font-bold text-pink-600">{stats.totalBids}</div>
              <div className="text-sm text-gray-600">Enchères totales</div>
            </div>
            
            <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-4 rounded-lg fade-in" style={{ animationDelay: '0.7s' }}>
              <div className="text-3xl font-bold text-teal-600">{stats.successfulBids}</div>
              <div className="text-sm text-gray-600">Enchères réussies</div>
            </div>
          </div>
        )}
      </div>

      {/* Classement */}
      <div>
        <h3 className="text-2xl font-bold text-gray-800 mb-4">🏆 Classement Global</h3>
        <div className="space-y-2">
          {leaderboard.map((player, index) => (
            <div
              key={player.uid}
              className={`flex items-center justify-between p-3 rounded-lg fade-in ${
                player.uid === userId
                  ? 'bg-gradient-to-r from-green-100 to-green-200 border-2 border-green-400'
                  : 'bg-gray-50 hover:bg-gray-100'
              }`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center space-x-4">
                <div className={`text-2xl font-bold ${
                  index === 0 ? 'text-yellow-500' :
                  index === 1 ? 'text-gray-400' :
                  index === 2 ? 'text-orange-600' :
                  'text-gray-500'
                }`}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                </div>
                <div>
                  <div className="font-semibold text-gray-800">{player.displayName}</div>
                  <div className="text-sm text-gray-600">
                    {player.gamesPlayed} parties • {player.winRate.toFixed(0)}% victoires
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">{player.gamesWon}</div>
                <div className="text-xs text-gray-500">victoires</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Fonction pour mettre à jour les stats après une partie
export async function updatePlayerStats(
  userId: string,
  displayName: string,
  gameResult: {
    won: boolean;
    score: number;
    bids: number;
    successfulBids: number;
    bags: number;
  }
) {
  try {
    const statsRef = collection(db, 'spadesStats');
    const q = query(statsRef, where('uid', '==', userId), limit(1));
    const snapshot = await getDocs(q);

    const updates = {
      gamesPlayed: 1,
      gamesWon: gameResult.won ? 1 : 0,
      totalBids: gameResult.bids,
      successfulBids: gameResult.successfulBids,
      bags: gameResult.bags,
      totalScore: gameResult.score,
      highestScore: gameResult.score,
      lastPlayed: new Date(),
    };

    if (!snapshot.empty) {
      const docRef = doc(db, 'spadesStats', snapshot.docs[0].id);
      const currentData = snapshot.docs[0].data();
      
      await updateDoc(docRef, {
        gamesPlayed: (currentData.gamesPlayed || 0) + 1,
        gamesWon: (currentData.gamesWon || 0) + (gameResult.won ? 1 : 0),
        totalBids: (currentData.totalBids || 0) + gameResult.bids,
        successfulBids: (currentData.successfulBids || 0) + gameResult.successfulBids,
        bags: (currentData.bags || 0) + gameResult.bags,
        totalScore: (currentData.totalScore || 0) + gameResult.score,
        highestScore: Math.max(currentData.highestScore || 0, gameResult.score),
        lastPlayed: new Date(),
      });
    } else {
      await addDoc(statsRef, {
        uid: userId,
        displayName,
        ...updates,
      });
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour des stats:', error);
  }
}
