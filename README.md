# 🎉 YouConect - Plateforme Sociale

Plateforme sociale complète avec événements, communautés, jeux et formation.

## 📁 Structure du projet

```
youconect/
├── backend/          # API Node.js/Express + MongoDB
│   ├── server.js
│   ├── package.json
│   └── uploads/
├── src/              # Application React + TypeScript
│   ├── App.tsx
│   ├── MockupGallery.tsx
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## 🚀 Démarrage rapide

### Prérequis

1. **Node.js** (v16 ou supérieur)
2. **MongoDB** - [Télécharger ici](https://www.mongodb.com/try/download/community)

### Installation et lancement

#### 1️⃣ Frontend (déjà en cours d'exécution)

Le frontend React est accessible sur **http://localhost:5173/**

Pour le relancer si nécessaire :
```bash
npm run dev
```

#### 2️⃣ Backend API

**Option A : MongoDB local (recommandé pour le développement)**

1. Démarrer MongoDB :
```bash
# Ouvrir un nouveau terminal PowerShell
mongod
```

2. Démarrer le serveur backend (dans un autre terminal) :
```bash
cd backend
npm run dev
```

Le backend sera accessible sur **http://localhost:5000**

**Option B : MongoDB Atlas (cloud - gratuit)**

1. Créer un compte sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Créer un cluster gratuit
3. Obtenir l'URI de connexion
4. Modifier le fichier `backend/.env` :
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/youconect
```
5. Démarrer le serveur :
```bash
cd backend
npm run dev
```

## 📱 Fonctionnalités

### Frontend (Maquette interactive)
- ✅ Dashboard avec statistiques
- ✅ Fil d'actualité
- ✅ Gestion d'événements
- ✅ Communautés/Groupes
- ✅ Système de jeux
- ✅ Formation en ligne
- ✅ Profil utilisateur
- ✅ Messagerie

### Backend API
- ✅ Authentification JWT
- ✅ Gestion des utilisateurs
- ✅ CRUD Événements
- ✅ CRUD Posts
- ✅ CRUD Groupes
- ✅ Système de jeux avec leaderboard
- ✅ Blog
- ✅ Upload de fichiers (images/vidéos)
- ✅ Recherche globale
- ✅ Statistiques

## 🔧 Commandes utiles

### Frontend
```bash
npm run dev      # Démarrer en mode développement
npm run build    # Build pour production
npm run preview  # Prévisualiser le build
```

### Backend
```bash
cd backend
npm start        # Démarrer en mode production
npm run dev      # Démarrer avec auto-reload (nodemon)
```

## 🌐 URLs

- **Frontend** : http://localhost:5173
- **Backend API** : http://localhost:5000
- **API Documentation** : Voir [backend/README.md](backend/README.md)

## 📊 Tester l'API

### Inscription d'un utilisateur
```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"marie\",\"email\":\"marie@example.com\",\"password\":\"password123\",\"fullName\":\"Marie Dupont\"}"
```

### Connexion
```bash
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"marie@example.com\",\"password\":\"password123\"}"
```

## 🛠️ Prochaines étapes

1. **Connecter le frontend au backend** - Intégrer les appels API
2. **Ajouter React Router** - Navigation entre pages
3. **Contexte d'authentification** - Gestion de l'état utilisateur
4. **WebSockets** - Messagerie en temps réel
5. **Tests** - Tests unitaires et d'intégration

## 📝 Notes

- Le frontend est actuellement une **maquette interactive** (données mockées)
- Le backend est **opérationnel** et prêt à être connecté
- MongoDB doit être en cours d'exécution pour le backend

## ⚠️ Dépannage

### MongoDB ne démarre pas
- Vérifier que MongoDB est installé
- Sur Windows : Vérifier le service dans les Services Windows
- Essayer : `net start MongoDB` (en administrateur)

### Port déjà utilisé
- Frontend (5173) ou Backend (5000) : Modifier le port dans les fichiers de configuration

### Erreur de connexion MongoDB
- Vérifier que MongoDB est lancé
- Vérifier l'URI dans `backend/.env`

---

Développé avec ❤️ pour YouConect
