# 🚀 Guide de Déploiement - Backend Spades

## Problème Identifié
Le jeu de Pique ne fonctionne pas en production car le backend tourne seulement en local (`localhost:3002`).

## Solution : Déployer le Backend sur Render (Gratuit)

### Étape 1 : Préparer le Repository Git

```bash
cd backend-spades
git init
git add .
git commit -m "Initial commit - Backend Spades"
```

Ou créer un repo GitHub séparé pour le backend.

### Étape 2 : Créer un compte Render

1. Aller sur https://render.com
2. S'inscrire (gratuit avec GitHub)

### Étape 3 : Déployer le Backend

1. Dans Render Dashboard, cliquer **"New +"** → **"Web Service"**
2. Connecter votre repository GitHub
3. Configurer :
   - **Name** : `backend-spades`
   - **Environment** : `Node`
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
   - **Plan** : `Free`
4. Cliquer **"Create Web Service"**

### Étape 4 : Récupérer l'URL

Une fois déployé, Render vous donne une URL comme :
```
https://backend-spades-xxxx.onrender.com
```

### Étape 5 : Configurer le Frontend

Dans le projet principal, créer/modifier `.env` :

```bash
VITE_SPADES_BACKEND_URL=https://backend-spades-xxxx.onrender.com
```

⚠️ **Remplacer `xxxx` par votre URL Render réelle**

### Étape 6 : Rebuild et Redéployer

```bash
npm run build
firebase deploy
```

## Alternative : Déploiement sur Railway

Railway est aussi gratuit et simple :

1. Aller sur https://railway.app
2. Créer un nouveau projet
3. Déployer depuis GitHub
4. Récupérer l'URL générée
5. Mettre à jour `.env`

## Test Local

Avant de déployer, testez que le backend fonctionne :

```bash
cd backend-spades
npm start
# Le serveur doit afficher : "🃏 Serveur Jeu de Pique sur le port 3002"
```

Puis dans un autre terminal :
```bash
cd ..
npm run dev
# Ouvrir http://localhost:5173 et tester le jeu
```

## Configuration CORS

Le backend est déjà configuré pour accepter toutes les origines :
```javascript
cors: {
  origin: "*",
  methods: ["GET", "POST"]
}
```

Cela permet au frontend Firebase d'accéder au backend Render.

## Monitoring

- Render offre des logs gratuits
- Vérifier les logs si le jeu ne se connecte pas
- Le service gratuit Render peut "dormir" après 15 min d'inactivité
- Premier chargement peut prendre 30-60 secondes

## Résumé

1. ✅ Backend prêt pour le déploiement (PORT configuré)
2. ✅ Frontend configuré pour utiliser une variable d'environnement
3. 🔄 **Action requise** : Déployer le backend sur Render/Railway
4. 🔄 **Action requise** : Mettre à jour `.env` avec l'URL du backend
5. 🔄 **Action requise** : Rebuild et redéployer le frontend

Une fois ces étapes complétées, le jeu fonctionnera en production ! 🎮
