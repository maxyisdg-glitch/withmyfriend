# 🎮 Jeu de Dames - Guide de démarrage

## Installation terminée ✅

Le jeu de dames multijoueur a été intégré avec succès à la plateforme "With My Friend" !

## Architecture

### Backend (Port 3001)
- **Serveur:** `backend-checkers/server.js`
- **Technologies:** Node.js, Express, Socket.IO
- **Fonctionnalités:**
  - Système de matchmaking automatique
  - Gestion des parties en temps réel
  - Détection des coups valides et captures obligatoires
  - Promotion en dame
  - Détection de fin de partie

### Frontend (Port 5173)
- **Composant:** `src/CheckersGame.tsx`
- **Technologies:** React, TypeScript, Socket.IO Client
- **Fonctionnalités:**
  - Interface utilisateur interactive
  - Animation des coups possibles
  - Affichage du plateau 8x8
  - Gestion des tours de jeu
  - Bouton retour vers la page Jeux

## Démarrage

### 1. Démarrer le serveur backend

```powershell
cd backend-checkers
node server.js
```

Le serveur démarre sur `http://localhost:3001`

### 2. Le frontend est déjà lancé

Le frontend tourne déjà sur `http://localhost:5173`

### 3. Jouer au jeu de dames

1. Ouvrez votre navigateur sur `http://localhost:5173`
2. Cliquez sur **"Jeux"** dans le menu
3. Cliquez sur **"Jouer maintenant"** sur la carte "Jeu de Dames"
4. Entrez votre nom
5. Cliquez sur **"Trouver une partie"**
6. Ouvrez un autre onglet/navigateur pour jouer contre vous-même

## Règles du jeu

### Objectif
Capturer tous les pions adverses ou bloquer tous leurs mouvements.

### Déplacement des pions
- Les pions se déplacent en diagonale d'une case
- Les pions rouges se déplacent vers le bas
- Les pions noirs se déplacent vers le haut
- Les dames peuvent se déplacer dans les 4 directions diagonales

### Captures
- Les captures sont **obligatoires**
- On capture en sautant par-dessus un pion adverse
- Si plusieurs captures sont possibles après une capture, le joueur continue

### Promotion
- Un pion qui atteint la dernière rangée devient une **dame** (👑)
- Les dames peuvent se déplacer dans toutes les directions diagonales

### Fin de partie
- Le joueur qui n'a plus de pions perd
- Le joueur qui ne peut plus bouger perd

## Fonctionnalités

✅ **Multijoueur en temps réel**
- Matchmaking automatique
- Synchronisation instantanée
- Notification si l'adversaire quitte

✅ **Interface intuitive**
- Sélection visuelle des pions
- Affichage des coups possibles (vert pulsé)
- Indicateur du tour actuel
- Messages d'erreur clairs

✅ **Règles complètes**
- Captures obligatoires
- Captures en chaîne
- Promotion en dame
- Détection automatique de la fin

## Tester le jeu

### Mode solo (2 onglets)
1. Ouvrez 2 onglets sur `http://localhost:5173`
2. Dans les deux onglets, allez dans "Jeux" → "Jeu de Dames"
3. Entrez deux noms différents
4. Jouez alternativement dans chaque onglet

### Mode multijoueur
1. Partagez le lien avec un ami
2. Lancez le jeu en même temps
3. Le système vous associe automatiquement

## Fichiers importants

```
youconect/
├── backend-checkers/
│   ├── server.js          # Serveur Socket.IO
│   ├── package.json       # Dépendances backend
│   └── node_modules/
│
├── src/
│   ├── CheckersGame.tsx   # Composant React du jeu
│   └── MockupGallery.tsx  # Intégration dans la plateforme
│
└── CHECKERS_GUIDE.md      # Ce fichier
```

## Problèmes courants

### Le serveur ne démarre pas
```powershell
cd backend-checkers
npm install
node server.js
```

### Erreur de connexion Socket.IO
- Vérifiez que le serveur backend tourne sur le port 3001
- Vérifiez que l'URL dans `CheckersGame.tsx` est `http://localhost:3001`

### Le jeu ne trouve pas d'adversaire
- Ouvrez un deuxième onglet ou navigateur
- Assurez-vous que le serveur backend est actif

## Personnalisation

### Changer le port du serveur
Dans `backend-checkers/server.js` ligne 291:
```javascript
const PORT = process.env.PORT || 3001; // Changer 3001
```

Dans `src/CheckersGame.tsx` ligne 38:
```typescript
const newSocket = io('http://localhost:3001'); // Changer 3001
```

## Prochaines améliorations possibles

- 🔄 Système de reconnexion après déconnexion
- 💬 Chat en jeu
- 📊 Historique des parties
- 🏆 Système de classement ELO
- ⏱️ Timer pour limiter le temps de réflexion
- 🎨 Choix de thèmes visuels
- 📱 Optimisation mobile

## Support

Le jeu est maintenant **100% fonctionnel** et intégré dans votre plateforme !

Bon jeu ! 🎮
