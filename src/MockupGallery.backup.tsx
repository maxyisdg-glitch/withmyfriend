import { useState } from 'react';
import { Home, Calendar, Users, Gamepad2, BookOpen, User, Bell, Search, Settings, MessageSquare, Trophy, Heart, Image, Plus, MapPin, Clock, Play, Edit, Share2, TrendingUp } from 'lucide-react';
import SpadesGame from './SpadesGame';
import CheckersGame from './CheckersGame';
import UserProfile from './UserProfile';
import { useAuth } from './AuthContext';

const MockupGallery = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { currentUser, userProfile } = useAuth();

  // Dashboard / Accueil
  const Dashboard = () => {
    const displayName = userProfile?.displayName || currentUser?.displayName || 'Utilisateur';
    const firstName = displayName.split(' ')[0];
    
    return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Bonjour, {firstName} 👋</h1>
        <button className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-full font-semibold hover:shadow-lg transition-all flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Créer un événement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-rose-100 to-pink-100 p-6 rounded-2xl border-2 border-rose-200">
          <Calendar className="w-8 h-8 text-rose-600 mb-3" />
          <h3 className="text-2xl font-bold text-rose-900">8</h3>
          <p className="text-rose-700">Événements à venir</p>
        </div>
        <div className="bg-gradient-to-br from-pink-100 to-rose-100 p-6 rounded-2xl border-2 border-pink-200">
          <MessageSquare className="w-8 h-8 text-pink-600 mb-3" />
          <h3 className="text-2xl font-bold text-pink-900">23</h3>
          <p className="text-pink-700">Messages non lus</p>
        </div>
        <div className="bg-gradient-to-br from-rose-100 to-pink-100 p-6 rounded-2xl border-2 border-rose-200">
          <Trophy className="w-8 h-8 text-rose-600 mb-3" />
          <h3 className="text-2xl font-bold text-rose-900">1,247</h3>
          <p className="text-rose-700">Points de jeu</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-rose-500" />
            Fil d'actualité
          </h2>
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border-2 border-rose-100 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-pink-400 rounded-full"></div>
                <div>
                  <h4 className="font-semibold text-gray-800">Lucas Martin</h4>
                  <p className="text-sm text-gray-500">Il y a 2 heures</p>
                </div>
              </div>
              <p className="text-gray-700 mb-4">
                Super soirée poésie hier ! Merci à tous ceux qui sont venus 🎤✨
              </p>
              <div className="flex items-center gap-4 text-gray-500">
                <button className="flex items-center gap-2 hover:text-rose-500">
                  <Heart className="w-5 h-5" />
                  <span>24</span>
                </button>
                <button className="flex items-center gap-2 hover:text-rose-500">
                  <MessageSquare className="w-5 h-5" />
                  <span>8</span>
                </button>
                <button className="flex items-center gap-2 hover:text-rose-500">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800">Événements suggérés</h2>
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-4 rounded-2xl border-2 border-pink-100 hover:shadow-lg transition-all cursor-pointer">
              <div className="w-full h-32 bg-gradient-to-br from-rose-200 to-pink-200 rounded-xl mb-3"></div>
              <h4 className="font-semibold text-gray-800 mb-2">Concert Jazz au Park</h4>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Clock className="w-4 h-4 text-rose-500" />
                <span>Samedi 20h00</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>Parc Central</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    );
  };

  // Page Événements
  const Events = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Découvrir les événements</h1>
        <button className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-full font-semibold hover:shadow-lg transition-all flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Créer un événement
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {['Tous', 'Musique', 'Poésie', 'Humour', 'Gaming', 'Sport'].map((cat) => (
          <button key={cat} className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
            cat === 'Tous' 
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white' 
              : 'bg-white text-gray-700 border-2 border-rose-200 hover:border-rose-400'
          }`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-2xl border-2 border-rose-100 overflow-hidden hover:shadow-xl transition-all cursor-pointer group">
            <div className="w-full h-48 bg-gradient-to-br from-rose-300 to-pink-300 relative overflow-hidden">
              <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-semibold text-rose-600">
                🎵 Musique
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-rose-600 transition-colors">
                Battle de Rap - Édition 2025
              </h3>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span className="text-sm">Vendredi 15 Dec • 19h00</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  <span className="text-sm">Salle Culturelle, Paris</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4 text-rose-500" />
                  <span className="text-sm">142 participants</span>
                </div>
              </div>
              <button className="w-full py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                Participer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Créer un événement
  const CreateEvent = () => (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Créer un événement</h1>
      <div className="bg-white rounded-2xl border-2 border-rose-200 p-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Titre de l'événement *
            </label>
            <input 
              type="text" 
              placeholder="Ex: Concert de Jazz au parc"
              className="w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Image de l'événement *
            </label>
            <div className="border-2 border-dashed border-rose-300 rounded-xl p-8 text-center hover:border-rose-500 transition-colors cursor-pointer">
              <Image className="w-12 h-12 text-rose-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-1">Cliquez pour uploader une image</p>
              <p className="text-sm text-gray-400">JPG, PNG (max 5MB)</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea 
              rows={4}
              placeholder="Décrivez votre événement..."
              className="w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:outline-none transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date et heure *
              </label>
              <input 
                type="datetime-local"
                className="w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Catégorie *
              </label>
              <select className="w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:outline-none transition-colors">
                <option>🎵 Musique</option>
                <option>✍️ Poésie</option>
                <option>😂 Humour</option>
                <option>🎮 Gaming</option>
                <option>🏆 Compétition</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Lieu *
            </label>
            <input 
              type="text" 
              placeholder="Adresse ou 'En ligne'"
              className="w-full px-4 py-3 border-2 border-rose-200 rounded-xl focus:border-rose-500 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button className="flex-1 py-3 border-2 border-rose-300 text-rose-600 rounded-xl font-semibold hover:bg-rose-50 transition-all">
              Prévisualiser
            </button>
            <button className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all">
              Publier l'événement
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Jeux
  const Games = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Jeux en ligne</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-rose-100 to-pink-100 p-8 rounded-2xl border-2 border-rose-200 hover:shadow-xl transition-all cursor-pointer group">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center">
              <span className="text-3xl">🂡</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800 group-hover:text-rose-600 transition-colors">
                Jeu de Cartes - Pique
              </h2>
              <p className="text-gray-600">2-4 joueurs</p>
            </div>
          </div>
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Joueurs en ligne</span>
              <span className="font-semibold text-rose-600">234</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Parties actives</span>
              <span className="font-semibold text-rose-600">58</span>
            </div>
          </div>
          <button 
            onClick={() => setCurrentPage('spades')}
            className="w-full py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Jouer maintenant
          </button>
        </div>

        <div className="bg-gradient-to-br from-pink-100 to-rose-100 p-8 rounded-2xl border-2 border-pink-200 hover:shadow-xl transition-all cursor-pointer group">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center">
              <span className="text-3xl">⛂</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800 group-hover:text-pink-600 transition-colors">
                Jeu de Dames
              </h2>
              <p className="text-gray-600">1v1</p>
            </div>
          </div>
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Joueurs en ligne</span>
              <span className="font-semibold text-pink-600">156</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Parties actives</span>
              <span className="font-semibold text-pink-600">42</span>
            </div>
          </div>
          <button 
            onClick={() => setCurrentPage('checkers')}
            className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Jouer maintenant
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border-2 border-rose-200 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-rose-500" />
          Classement général
        </h3>
        <div className="space-y-3">
          {[
            { name: 'Sophie L.', points: 2847, rank: 1 },
            { name: 'Thomas K.', points: 2654, rank: 2 },
            { name: 'Marie D.', points: 2421, rank: 3 },
            { name: 'Lucas M.', points: 2198, rank: 4 },
            { name: 'Emma R.', points: 2087, rank: 5 }
          ].map((player) => (
            <div key={player.rank} className="flex items-center gap-4 p-3 rounded-xl hover:bg-rose-50 transition-colors">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                player.rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white' :
                player.rank === 2 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white' :
                player.rank === 3 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
                'bg-rose-100 text-rose-600'
              }`}>
                {player.rank}
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-pink-400 rounded-full"></div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">{player.name}</h4>
              </div>
              <div className="text-right">
                <p className="font-bold text-rose-600">{player.points}</p>
                <p className="text-xs text-gray-500">points</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Groupes
  const Groups = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Mes groupes</h1>
        <button className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-full font-semibold hover:shadow-lg transition-all flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Créer un groupe
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { name: 'Passionnés de Jazz', members: 234, icon: '🎵' },
          { name: 'Poètes en herbe', members: 156, icon: '✍️' },
          { name: 'Gamers FR', members: 489, icon: '🎮' },
          { name: 'Stand-up Comedy', members: 198, icon: '😂' },
          { name: 'Artistes visuels', members: 312, icon: '🎨' },
          { name: 'Sportifs motivés', members: 267, icon: '⚽' }
        ].map((group, i) => (
          <div key={i} className="bg-white rounded-2xl border-2 border-rose-100 overflow-hidden hover:shadow-xl transition-all cursor-pointer group">
            <div className="h-32 bg-gradient-to-br from-rose-300 to-pink-300 flex items-center justify-center text-6xl">
              {group.icon}
            </div>
            <div className="p-5">
              <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-rose-600 transition-colors">
                {group.name}
              </h3>
              <div className="flex items-center gap-2 text-gray-600 mb-4">
                <Users className="w-4 h-4 text-rose-500" />
                <span className="text-sm">{group.members} membres</span>
              </div>
              <button className="w-full py-2 bg-rose-100 text-rose-600 rounded-lg font-semibold hover:bg-rose-200 transition-all">
                Ouvrir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Blog
  const Blog = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Blog & Actualités</h1>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {['Tous', 'Bien-être', 'Culture', 'Conseils', 'Témoignages'].map((cat) => (
          <button key={cat} className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
            cat === 'Tous' 
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white' 
              : 'bg-white text-gray-700 border-2 border-rose-200 hover:border-rose-400'
          }`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border-2 border-rose-100 overflow-hidden hover:shadow-xl transition-all cursor-pointer group">
              <div className="h-64 bg-gradient-to-br from-rose-200 to-pink-200"></div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-3 py-1 bg-rose-100 text-rose-600 rounded-full text-sm font-semibold">
                    💪 Bien-être
                  </span>
                  <span className="text-sm text-gray-500">12 Dec 2025</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-rose-600 transition-colors">
                  Comment gérer le stress pendant les examens
                </h2>
                <p className="text-gray-600 mb-4">
                  Les périodes d'examens peuvent être stressantes. Découvrez nos 10 conseils pratiques pour rester zen et performant...
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-rose-400 to-pink-400 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Dr. Sophie Martin</span>
                  </div>
                  <span className="text-sm text-gray-500">5 min de lecture</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-rose-100 to-pink-100 p-6 rounded-2xl border-2 border-rose-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4">📬 Newsletter</h3>
            <p className="text-gray-700 mb-4">Recevez nos meilleurs articles chaque semaine</p>
            <input 
              type="email" 
              placeholder="votre@email.com"
              className="w-full px-4 py-3 rounded-xl border-2 border-rose-300 mb-3 focus:border-rose-500 focus:outline-none"
            />
            <button className="w-full py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all">
              S'abonner
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl border-2 border-rose-200">
            <h3 className="text-xl font-bold text-gray-800 mb-4">📌 Articles populaires</h3>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-3 cursor-pointer group">
                  <div className="w-16 h-16 bg-gradient-to-br from-rose-200 to-pink-200 rounded-lg flex-shrink-0"></div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm text-gray-800 group-hover:text-rose-600 transition-colors line-clamp-2">
                      5 techniques de relaxation efficaces
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">Il y a 2 jours</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Profil
  const Profile = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border-2 border-rose-200 overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-rose-300 to-pink-300"></div>
        <div className="px-8 pb-8">
          <div className="flex items-end gap-6 -mt-16 mb-6">
            <div className="w-32 h-32 bg-gradient-to-br from-rose-500 to-pink-500 rounded-2xl border-4 border-white"></div>
            <div className="flex-1 pb-4">
              <h1 className="text-3xl font-bold text-gray-800">Marie Dubois</h1>
              <p className="text-gray-600">@marie_d • Membre depuis Jan 2025</p>
            </div>
            <button className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all mb-4">
              <Edit className="w-5 h-5 inline mr-2" />
              Modifier
            </button>
          </div>

          <p className="text-gray-700 mb-6">
            Passionnée de musique et de poésie 🎵✍️ | Toujours partante pour de nouvelles aventures | Créatrice de vibes positives ✨
          </p>

          <div className="flex gap-3 mb-6">
            {['🎵 Musique', '✍️ Poésie', '🎮 Gaming', '📚 Lecture'].map((tag) => (
              <span key={tag} className="px-4 py-2 bg-rose-100 text-rose-600 rounded-full text-sm font-semibold">
                {tag}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Événements', value: '23' },
              { label: 'Groupes', value: '8' },
              { label: 'Amis', value: '156' },
              { label: 'Badges', value: '12' }
            ].map((stat) => (
              <div key={stat.label} className="text-center p-4 bg-rose-50 rounded-xl">
                <p className="text-2xl font-bold text-rose-600">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border-2 border-rose-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🏆 Badges et récompenses</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '🎵', name: 'Mélomane', desc: 'Participé à 10 événements musicaux' },
            { icon: '🎮', name: 'Gamer Pro', desc: '100 parties gagnées' },
            { icon: '✨', name: 'Créateur', desc: '5 événements créés' },
            { icon: '💬', name: 'Social', desc: 'Rejoint 5 groupes' }
          ].map((badge) => (
            <div key={badge.name} className="bg-gradient-to-br from-rose-50 to-pink-50 p-4 rounded-xl text-center border-2 border-rose-100 hover:shadow-lg transition-all cursor-pointer">
              <div className="text-4xl mb-2">{badge.icon}</div>
              <h3 className="font-bold text-gray-800 text-sm mb-1">{badge.name}</h3>
              <p className="text-xs text-gray-600">{badge.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const pages = {
    dashboard: { component: Dashboard, icon: Home, label: 'Accueil' },
    events: { component: Events, icon: Calendar, label: 'Événements' },
    createEvent: { component: CreateEvent, icon: Plus, label: 'Créer événement' },
    games: { component: Games, icon: Gamepad2, label: 'Jeux' },
    spades: { component: SpadesGame, icon: Gamepad2, label: 'Jeu de Pique' },
    checkers: { component: () => <CheckersGame onBack={() => setCurrentPage('games')} />, icon: Gamepad2, label: 'Jeu de Dames' },
    groups: { component: Groups, icon: Users, label: 'Groupes' },
    blog: { component: Blog, icon: BookOpen, label: 'Blog' },
    profile: { component: Profile, icon: User, label: 'Profil' },
    userProfile: { component: () => <UserProfile onClose={() => setCurrentPage('dashboard')} />, icon: User, label: 'Mon Compte' }
  };

  const CurrentComponent = pages[currentPage as keyof typeof pages].component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-pink-50 pb-20 md:pb-0">
      {/* Header - Responsive */}
      <header className="bg-white border-b-2 border-rose-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 md:px-6 py-3 md:py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">
              With My Friend
            </h1>
          </div>

          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Rechercher des événements, groupes, personnes..."
                className="w-full pl-12 pr-4 py-3 border-2 border-rose-200 rounded-full focus:border-rose-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-rose-50 rounded-full transition-colors">
              <Bell className="w-6 h-6 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>
            <button className="relative p-2 hover:bg-rose-50 rounded-full transition-colors">
              <MessageSquare className="w-6 h-6 text-gray-600" />
              <span className="absolute top-1 right-1 w-5 h-5 bg-rose-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                3
              </span>
            </button>
            <button
              onClick={() => setCurrentPage('userProfile')}
              className="relative group"
              title={userProfile?.displayName || currentUser?.email || 'Mon Profil'}
            >
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt="Profil"
                  className="w-10 h-10 rounded-full cursor-pointer hover:shadow-lg transition-all object-cover border-2 border-rose-200"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-pink-400 rounded-full cursor-pointer hover:shadow-lg transition-all flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              )}
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            </button>
          </div>
        </div>
      </header>

      <div className="flex max-w-7xl mx-auto">
        {/* Sidebar */}
        <aside className="w-64 min-h-[calc(100vh-80px)] bg-white border-r-2 border-rose-200 p-4 sticky top-20">
          <nav className="space-y-2">
            {Object.entries(pages).map(([key, page]) => {
              const Icon = page.icon;
              return (
                <button
                  key={key}
                  onClick={() => setCurrentPage(key)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${
                    currentPage === key
                      ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-rose-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{page.label}</span>
                </button>
              );
            })}
            
            <div className="pt-4 mt-4 border-t-2 border-rose-100">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-gray-700 hover:bg-rose-50 transition-all">
                <Settings className="w-5 h-5" />
                <span>Paramètres</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <CurrentComponent />
        </main>
      </div>
    </div>
  );
};

export default MockupGallery;