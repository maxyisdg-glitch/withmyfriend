# YouConect Backend API

API REST pour la plateforme sociale YouConect.

## 🚀 Démarrage

### Prérequis
- Node.js (v16 ou supérieur)
- MongoDB installé et en cours d'exécution

### Installation

1. Installer les dépendances :
```bash
npm install
```

2. Créer le dossier uploads :
```bash
mkdir uploads
```

3. Configurer les variables d'environnement dans `.env`

4. Démarrer MongoDB (si ce n'est pas déjà fait) :
```bash
# Windows avec MongoDB installé
mongod
```

5. Démarrer le serveur :
```bash
# Mode production
npm start

# Mode développement (avec auto-reload)
npm run dev
```

Le serveur sera accessible sur `http://localhost:5000`

## 📋 Routes API

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion

### Utilisateurs
- `GET /api/users/me` - Profil utilisateur actuel
- `PUT /api/users/me` - Mettre à jour le profil
- `GET /api/users/:id` - Obtenir un profil utilisateur

### Événements
- `GET /api/events` - Liste des événements
- `POST /api/events` - Créer un événement
- `GET /api/events/:id` - Détails d'un événement
- `POST /api/events/:id/participate` - Participer à un événement

### Posts
- `GET /api/posts` - Fil d'actualité
- `POST /api/posts` - Créer un post
- `POST /api/posts/:id/like` - Aimer/Retirer like
- `POST /api/posts/:id/comment` - Commenter un post

### Groupes
- `GET /api/groups` - Liste des groupes
- `POST /api/groups` - Créer un groupe
- `POST /api/groups/:id/join` - Rejoindre un groupe

### Jeux
- `GET /api/games` - Liste des jeux
- `POST /api/games/:id/score` - Enregistrer un score

### Blog
- `GET /api/blog` - Articles du blog
- `GET /api/blog/:id` - Détails d'un article

### Recherche
- `GET /api/search?q=terme` - Recherche globale

### Statistiques
- `GET /api/stats` - Statistiques de la plateforme

## 🔐 Authentification

Les routes protégées nécessitent un token JWT dans le header :
```
Authorization: Bearer <token>
```
