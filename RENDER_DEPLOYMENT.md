# 🚀 Déploiement Backend Spades sur Render.com

## Étape 1 : Créer un compte Render (Gratuit)

1. Aller sur https://render.com/
2. Cliquer **"Get Started for Free"**
3. Se connecter avec GitHub (recommandé) ou créer un compte

## Étape 2 : Préparer le Repository GitHub

### Option A : Si vous avez déjà un repo GitHub

1. Commitez vos fichiers :
```bash
git add .
git commit -m "Add MongoDB Atlas connection"
git push
```

### Option B : Si vous n'avez pas de repo GitHub

1. Aller sur https://github.com/new
2. Nom du repo : `youconect` (ou autre)
3. Choisir **Public** ou **Private**
4. NE PAS initialiser avec README (vous avez déjà du code)
5. Créer le repo
6. Dans votre terminal local :
```bash
cd "c:\Users\sandr\OneDrive\Bureau\youconect"
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/VOTRE_USERNAME/youconect.git
git push -u origin main
```

## Étape 3 : Créer le Web Service sur Render

1. Dans Render Dashboard, cliquer **"New +"** → **"Web Service"**
2. Connecter votre repo GitHub
3. Sélectionner le repo `youconect`
4. Configuration :
   - **Name** : `spades-backend` (ou autre nom)
   - **Region** : `Frankfurt` (Europe) ou `Oregon` (US)
   - **Branch** : `main`
   - **Root Directory** : `backend-spades`
   - **Runtime** : `Node`
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
   - **Plan** : **Free**

## Étape 4 : Ajouter les Variables d'Environnement

1. Dans la configuration du service, aller dans **"Environment"**
2. Ajouter ces variables :

```
MONGODB_URI=mongodb+srv://djissomaxy_db_user:Setondji321%40@cluster0.yq4vy1j.mongodb.net/spades?retryWrites=true&w=majority&appName=Cluster0
PORT=3002
NODE_ENV=production
```

⚠️ **Important** : Utilisez votre vraie connexion MongoDB (voir `.env` local)

## Étape 5 : Déployer

1. Cliquer **"Create Web Service"**
2. Render va automatiquement :
   - Cloner votre repo
   - Installer les dépendances (`npm install`)
   - Démarrer le serveur (`npm start`)
3. Attendre 3-5 minutes (première fois)

## Étape 6 : Obtenir l'URL du Backend

1. Une fois déployé, vous verrez l'URL :
   ```
   https://spades-backend-xxxx.onrender.com
   ```
2. **Copier cette URL** (vous en aurez besoin pour le frontend)

## Étape 7 : Tester la Connexion

1. Ouvrir dans le navigateur :
   ```
   https://spades-backend-xxxx.onrender.com
   ```
2. Vous devriez voir : `Server is running` ou une page de confirmation

## Étape 8 : Configurer le Frontend

1. Dans votre projet, créer/éditer `c:\Users\sandr\OneDrive\Bureau\youconect\.env` :
```
VITE_SPADES_BACKEND_URL=https://spades-backend-xxxx.onrender.com
```

2. Modifier `src/SpadesGame.tsx` pour utiliser cette variable :
```typescript
const BACKEND_URL = import.meta.env.VITE_SPADES_BACKEND_URL || 'http://localhost:3002';
const socket = io(BACKEND_URL);
```

3. Rebuild et redéployer le frontend :
```bash
npm run build
firebase deploy
```

## ⚠️ Important : Limitations du Plan Gratuit

### Render Free Tier :
- ✅ 750 heures/mois (suffisant pour 24/7)
- ✅ SSL automatique (HTTPS)
- ⚠️ Le service **s'endort après 15 minutes d'inactivité**
- ⚠️ Première requête après inactivité = **30-60 secondes** de réveil
- ✅ Redémarre automatiquement ensuite

### Solutions pour le "Cold Start" :
1. **Accepter le délai** (gratuit, simple)
2. **Ping automatique** : Service externe ping toutes les 14 minutes
3. **Upgrade Render** : Plan payant ($7/mois) = pas de sleep

## 🔧 Dépannage

### Le service ne démarre pas
```bash
# Vérifier les logs dans Render Dashboard
# Aller dans "Logs" → voir les erreurs
```

Erreurs communes :
- `MONGODB_URI not defined` → Ajouter la variable d'environnement
- `Port already in use` → Render gère automatiquement le port
- `Cannot find module` → Vérifier `package.json` et `npm install`

### MongoDB ne se connecte pas
1. Dans MongoDB Atlas → Network Access
2. Vérifier que `0.0.0.0/0` est autorisé
3. Vérifier username/password dans `MONGODB_URI`

### Socket.IO ne se connecte pas
1. Vérifier CORS dans `server.js` :
```javascript
const io = new Server(server, {
  cors: {
    origin: "https://withmyfriend-9240c.web.app",
    methods: ["GET", "POST"]
  }
});
```

## 📊 Monitoring

### Voir les logs en temps réel :
1. Render Dashboard → Votre service → **"Logs"**
2. Vous verrez tous les `console.log()` du serveur

### Redémarrer manuellement :
1. Render Dashboard → Votre service → **"Manual Deploy"** → **"Clear build cache & deploy"**

## 🎯 Checklist Finale

- [ ] Compte Render créé
- [ ] Repo GitHub créé et pushé
- [ ] Web Service créé sur Render
- [ ] Variables d'environnement ajoutées (MONGODB_URI, PORT, NODE_ENV)
- [ ] Service déployé avec succès
- [ ] URL backend copiée
- [ ] Frontend `.env` mis à jour avec l'URL Render
- [ ] Frontend rebuild et redéployé
- [ ] Jeu testé en production

## 🔄 Mises à Jour Futures

Pour mettre à jour le backend :
```bash
# Faire vos modifications localement
git add .
git commit -m "Update game logic"
git push

# Render redéploie automatiquement !
```

## 💰 Coûts

- **Render Free** : $0/mois (avec limitations)
- **MongoDB Atlas M0** : $0/mois (512 MB)
- **Firebase Hosting** : $0/mois (10 GB/mois)

**Total : 100% GRATUIT** 🎉

---

**Besoin d'aide ?** Consultez :
- Render Docs : https://render.com/docs
- MongoDB Atlas : https://www.mongodb.com/docs/atlas/
