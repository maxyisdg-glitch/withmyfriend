# 📦 Installation de MongoDB - Guide complet

## Option 1 : MongoDB Atlas (Cloud - Recommandé) ☁️

**Avantages** : Gratuit, pas d'installation, accessible partout

### Étapes :

1. **Créer un compte** sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)

2. **Créer un cluster gratuit** :
   - Choisir le plan "Free" (M0)
   - Sélectionner une région proche (Europe - Paris/Frankfurt)
   - Cliquer sur "Create"

3. **Configurer l'accès** :
   - Créer un utilisateur de base de données (username + password)
   - ⚠️ **NOTER LE MOT DE PASSE** !
   - Whitelist IP : Cliquer "Allow Access from Anywhere" (0.0.0.0/0)

4. **Obtenir l'URI de connexion** :
   - Cliquer sur "Connect"
   - Choisir "Connect your application"
   - Copier l'URI (ressemble à : `mongodb+srv://...`)

5. **Configurer le backend** :
   - Ouvrir `backend/.env`
   - Remplacer la ligne MONGODB_URI par :
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/youconect?retryWrites=true&w=majority
   ```
   - Remplacer `<username>` et `<password>` par vos identifiants

6. **Démarrer le backend** :
   ```bash
   cd backend
   npm run dev
   ```

---

## Option 2 : MongoDB Local (Windows) 💻

### Téléchargement et installation :

1. **Télécharger MongoDB Community Server** :
   - Aller sur : https://www.mongodb.com/try/download/community
   - Version : Latest (7.0 ou supérieur)
   - OS : Windows
   - Package : MSI

2. **Installer** :
   - Double-cliquer sur le fichier .msi téléchargé
   - Choisir "Complete" installation
   - ✅ Cocher "Install MongoDB as a Service"
   - ✅ Cocher "Install MongoDB Compass" (interface graphique)
   - Terminer l'installation

3. **Vérifier l'installation** :
   ```powershell
   # Vérifier que MongoDB est installé
   "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --version
   ```

4. **Ajouter MongoDB au PATH** (optionnel mais recommandé) :
   - Ouvrir "Variables d'environnement"
   - Dans "Variables système", trouver "Path"
   - Ajouter : `C:\Program Files\MongoDB\Server\7.0\bin`
   - Redémarrer PowerShell

5. **Démarrer MongoDB** :
   ```powershell
   # Option A : Si installé comme service (automatique)
   net start MongoDB
   
   # Option B : Manuellement
   "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath="C:\data\db"
   ```

6. **Créer le dossier de données** (si nécessaire) :
   ```powershell
   mkdir C:\data\db
   ```

7. **Démarrer le backend** :
   ```bash
   cd backend
   npm run dev
   ```

---

## Option 3 : Docker (Rapide) 🐳

Si vous avez Docker installé :

```powershell
# Démarrer MongoDB en container
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

Le backend se connectera automatiquement à `mongodb://localhost:27017/youconect`

---

## Vérification de la connexion

Une fois MongoDB configuré, démarrez le backend :

```bash
cd backend
npm run dev
```

Vous devriez voir :
```
✅ MongoDB connecté
🚀 Serveur démarré sur le port 5000
```

## Tester l'API

```powershell
# Test de connexion
curl http://localhost:5000/api/stats

# Inscription d'un utilisateur
curl -X POST http://localhost:5000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{"username":"test","email":"test@example.com","password":"password123","fullName":"Test User"}'
```

---

## 🎯 Quelle option choisir ?

| Option | Avantages | Inconvénients |
|--------|-----------|---------------|
| **Atlas (Cloud)** | ✅ Gratuit<br>✅ Aucune installation<br>✅ Accessible partout<br>✅ Backups automatiques | ❌ Nécessite internet<br>❌ Latence légère |
| **Local** | ✅ Très rapide<br>✅ Hors ligne<br>✅ Contrôle total | ❌ Installation requise<br>❌ Gestion manuelle |
| **Docker** | ✅ Rapide à setup<br>✅ Isolé | ❌ Nécessite Docker |

**Recommandation** : **MongoDB Atlas** pour commencer (0 installation, 5 minutes de setup)

---

## Aide supplémentaire

### MongoDB Compass (Interface graphique)

Installé avec MongoDB local ou téléchargeable séparément : https://www.mongodb.com/products/compass

Permet de :
- Visualiser les données
- Créer des collections
- Exécuter des requêtes
- Gérer les utilisateurs

### Ressources

- [Documentation MongoDB](https://docs.mongodb.com/)
- [MongoDB Atlas Tutorial](https://www.mongodb.com/basics/mongodb-atlas-tutorial)
- [MongoDB Community Forums](https://www.mongodb.com/community/forums/)
