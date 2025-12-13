# 🍃 Configuration MongoDB Atlas pour le Jeu de Pique

## Étape 1 : Créer un compte MongoDB Atlas (Gratuit)

1. Aller sur https://www.mongodb.com/cloud/atlas/register
2. Créer un compte (gratuit)
3. Choisir **M0 Sandbox** (gratuit, 512 MB)

## Étape 2 : Créer un Cluster

1. Dans Atlas Dashboard, cliquer **"Build a Database"**
2. Choisir **FREE** (M0)
3. Sélectionner une région proche (ex: Europe - Paris ou Frankfurt)
4. Nom du cluster : `Spades` (ou laisser par défaut)
5. Cliquer **"Create"**

## Étape 3 : Configurer l'accès

### 3.1 Créer un utilisateur

1. Security → Database Access → **Add New Database User**
2. **Username** : `spadesapp`
3. **Password** : Générer un mot de passe sécurisé (le copier !)
4. **Role** : `Atlas admin` ou `Read and write to any database`
5. Cliquer **"Add User"**

### 3.2 Autoriser les connexions

1. Security → Network Access → **Add IP Address**
2. Cliquer **"Allow Access from Anywhere"** (0.0.0.0/0)
3. Confirmer

## Étape 4 : Récupérer la connexion

1. Databases → Cliquer sur **"Connect"**
2. Choisir **"Connect your application"**
3. Driver : `Node.js` / Version : `4.1 or later`
4. Copier la **Connection String** :
```
mongodb+srv://spadesapp:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

5. **IMPORTANT** : Remplacer `<password>` par votre vrai mot de passe

## Étape 5 : Configurer le Backend

Dans `backend-spades`, créer `.env` :

```env
MONGODB_URI=mongodb+srv://spadesapp:VOTRE_MOT_DE_PASSE@cluster0.xxxxx.mongodb.net/spades?retryWrites=true&w=majority
PORT=3002
```

**Remplacer** :
- `VOTRE_MOT_DE_PASSE` par le mot de passe créé
- `cluster0.xxxxx` par votre vrai nom de cluster

## Étape 6 : Tester localement

```powershell
cd backend-spades
npm start
```

Vous devriez voir :
```
✅ MongoDB connecté
🃏 Serveur Jeu de Pique sur le port 3002
```

## Étape 7 : Déployer sur Render

1. Créer le service sur Render (voir DEPLOY_BACKEND_GUIDE.md)
2. Dans Render, ajouter la variable d'environnement :
   - **Key** : `MONGODB_URI`
   - **Value** : Votre connexion MongoDB (avec le mot de passe)

## Avantages MongoDB Atlas

✅ **Gratuit** jusqu'à 512 MB
✅ **Persistance** : Les parties sont sauvegardées
✅ **Scalable** : Gère des milliers de parties
✅ **Sécurisé** : Chiffrement automatique
✅ **Backup** : Sauvegardes automatiques

## Dépannage

### Erreur de connexion
- Vérifier que l'IP `0.0.0.0/0` est autorisée
- Vérifier le mot de passe (pas de caractères spéciaux)
- Vérifier que le nom de cluster est correct

### Serveur démarre mais MongoDB non connecté
- Le serveur fonctionne en mode mémoire (fallback)
- Les parties ne sont pas persistées
- Vérifier les logs d'erreur

### Tester la connexion
```javascript
// Dans server.js, la connexion affiche :
// ✅ MongoDB connecté   -> OK
// ❌ Erreur MongoDB     -> Problème de connexion
```

## Base de données

Collections créées automatiquement :
- `games` : Stocke toutes les parties
- `users` : Stocke les utilisateurs enregistrés

## Monitoring

Sur MongoDB Atlas :
- **Metrics** : Voir l'utilisation
- **Collections** : Voir les données
- **Performance** : Analyser les requêtes

## Coût

**Gratuit M0** :
- 512 MB de stockage
- Partagé RAM/CPU
- Suffisant pour ~10,000 parties

**Upgrade si besoin** :
- M10 : $0.08/heure (~$57/mois)
- M20 : $0.20/heure (~$144/mois)
